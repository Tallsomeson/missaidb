import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { Database, type Connection } from "@relate/relate";
import { createInitialCase, type CaseGraph } from "./case-data";
import { QUERIES, type QueryId } from "./case-logic";
import { parseCaseGraph, serializeCase } from "./case-persistence";

function materialize(conn: Connection, graph: CaseGraph, revision: number) {
  conn.begin();
  try {
    conn.query("MATCH (n) DETACH DELETE n");
    const nodes = {
      Case: [{ ...graph.case, snapshot: serializeCase(graph), revision }],
      Person: [graph.person],
      Place: [...new Set(graph.observations.map(({ place }) => place))].map((label) => ({ id: label, label })),
      Observation: graph.observations,
      Evidence: graph.evidence,
      Source: graph.sources,
      Claim: graph.claims,
      AgentRun: graph.agentRuns,
      Review: graph.reviews,
    };
    for (const [label, items] of Object.entries(nodes)) {
      conn.query(`UNWIND $items AS item CREATE (n:${label}) SET n = item`, {
        items: items.map((item) => ({ ...item })),
      });
    }
    const links: Array<[keyof typeof nodes, string, keyof typeof nodes, Array<{ from: string; to: string }>]> = [
      ["Case", "CONCERNS", "Person", [{ from: graph.case.id, to: graph.person.id }]],
      ["Case", "HAS_OBSERVATION", "Observation", graph.observations.map((o) => ({ from: graph.case.id, to: o.id }))],
      ["Observation", "ABOUT", "Person", graph.observations.map((o) => ({ from: o.id, to: graph.person.id }))],
      ["Observation", "AT", "Place", graph.observations.map((o) => ({ from: o.id, to: o.place }))],
      ["Observation", "SUPPORTED_BY", "Evidence", graph.observations.map((o) => ({ from: o.id, to: o.evidenceId }))],
      ["Evidence", "RETRIEVED_FROM", "Source", graph.evidence.map((e) => ({ from: e.id, to: e.sourceId }))],
      ["Source", "REPOSTED_FROM", "Source", graph.sources.flatMap((s) => s.repostedFrom ? [{ from: s.id, to: s.repostedFrom }] : [])],
      ["Claim", "ABOUT", "Observation", graph.claims.map((c) => ({ from: c.id, to: c.observationId }))],
      ["Claim", "SUPPORTED_BY", "Evidence", graph.claims.flatMap((c) => c.evidenceIds.map((to) => ({ from: c.id, to })))],
      ["Claim", "CONTRADICTS", "Claim", graph.claims.flatMap((c) => c.contradictsIds.map((to) => ({ from: c.id, to })))],
      ["AgentRun", "READ", "Evidence", graph.agentRuns.flatMap((r) => r.readEvidenceIds.map((to) => ({ from: r.id, to })))],
      ["AgentRun", "PROPOSED", "Claim", graph.agentRuns.flatMap((r) => r.proposedClaimIds.map((to) => ({ from: r.id, to })))],
      ["Review", "DECIDES", "Claim", graph.reviews.map((r) => ({ from: r.id, to: r.claimId }))],
    ];
    for (const [from, type, to, rows] of links) {
      const result = conn.query(`UNWIND $rows AS row
        MATCH (a:${from} {id: row.from}), (b:${to} {id: row.to})
        CREATE (a)-[:${type}]->(b) RETURN count(*) AS linked`, { rows });
      if (Number(result.single()["linked"]) !== rows.length) throw new Error(`Invalid ${type} links in case snapshot.`);
    }
    conn.commit();
  } catch (error) {
    conn.rollback();
    throw error;
  }
}

export function createRelateStore(path: string) {
  function open<T>(action: (conn: Connection) => T) {
    mkdirSync(dirname(path), { recursive: true });
    const db = Database.open(path);
    try {
      const conn = db.connect();
      try {
        return action(conn);
      } finally {
        conn.close();
      }
    } finally {
      db.close();
    }
  }

  function read(conn: Connection) {
    const row = conn.query("MATCH (c:Case {id: 'AURORA'}) RETURN c.snapshot AS snapshot, c.revision AS revision").rows[0];
    if (row) return { graph: parseCaseGraph(String(row["snapshot"])), revision: Number(row["revision"]) };
    if (Number(conn.query("MATCH (n) RETURN count(n) AS total").single()["total"]) > 0) {
      throw new Error("The Relate file already contains a graph without a MissAI case snapshot.");
    }
    const graph = createInitialCase();
    materialize(conn, graph, 0);
    return { graph, revision: 0 };
  }

  return {
    read: () => open(read),
    save: (graph: CaseGraph, expectedRevision: number) => open((conn) => {
      const { revision } = read(conn);
      if (revision !== expectedRevision) return null;
      materialize(conn, graph, revision + 1);
      return { graph, revision: revision + 1 };
    }),
    query: (id: QueryId) => open((conn) => {
      const { revision } = read(conn);
      const result = conn.query(QUERIES[id].cypher, id === "agent-audit" ? undefined : { caseId: "AURORA" });
      return {
        revision,
        rows: result.rows.map((row) => Object.fromEntries(Object.entries(row).map(([key, value]) => [
          key, Array.isArray(value) ? value.join(", ") : typeof value === "bigint" ? Number(value) : value,
        ]))),
      };
    }),
  };
}
