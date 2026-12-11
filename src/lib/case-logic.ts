import type {
  CaseGraph,
  Observation,
  Review,
  ReviewStatus,
  Source,
} from "@/lib/case-data";

export type QueryId = "timeline" | "provenance" | "shared-sources" | "contradictions" | "agent-audit";
export type QueryRow = Record<string, string | number | null>;

export interface QueryResult {
  id: QueryId;
  title: string;
  summary: string;
  cypher: string;
  columns: string[];
  rows: QueryRow[];
}

export const QUERIES: Record<QueryId, { title: string; cypher: string }> = {
  timeline: {
    title: "Chronological case timeline",
    cypher: `MATCH (c:Case {id: $caseId})-[:HAS_OBSERVATION]->(o:Observation)
MATCH (o)-[:AT]->(p:Place)
OPTIONAL MATCH (o)-[:SUPPORTED_BY]->(e:Evidence)
RETURN o.id AS observation, o.observedAt AS observedAt,
       p.label AS place, o.description AS description,
       e.id AS evidence, o.reviewStatus AS reviewStatus
ORDER BY o.observedAt
LIMIT 100`,
  },
  provenance: {
    title: "Evidence provenance",
    cypher: `MATCH (c:Case {id: $caseId})-[:HAS_OBSERVATION]->(o:Observation)
MATCH (o)-[:SUPPORTED_BY]->(e:Evidence)-[:RETRIEVED_FROM]->(s:Source)
RETURN o.id AS observation, o.observedAt AS observedAt,
       e.id AS evidence, e.sha256 AS evidenceHash,
       s.id AS source, s.locator AS locator
ORDER BY o.observedAt
LIMIT 100`,
  },
  "shared-sources": {
    title: "Shared-source detection",
    cypher: `MATCH (c:Case {id: $caseId})-[:HAS_OBSERVATION]->(o:Observation)
MATCH (o)-[:SUPPORTED_BY]->(e:Evidence)-[:RETRIEVED_FROM]->(s:Source)
MATCH path=(s)-[:REPOSTED_FROM*0..]->(origin:Source)
WHERE NOT (origin)-[:REPOSTED_FROM]->(:Source)
RETURN origin.id AS originatingSource, origin.locator AS originLocator,
       collect(DISTINCT o.id) AS reports, count(DISTINCT o) AS reportCount
ORDER BY reportCount DESC, originatingSource
LIMIT 100`,
  },
  contradictions: {
    title: "Contradiction and review queue",
    cypher: `MATCH (c:Case {id: $caseId})-[:HAS_OBSERVATION]->(o:Observation)
MATCH (claim:Claim)-[:ABOUT]->(o)
OPTIONAL MATCH (claim)-[:CONTRADICTS]->(other:Claim)
WITH claim, o, other
WHERE claim.status IN ['unreviewed', 'disputed'] OR other IS NOT NULL
RETURN claim.id AS claim, claim.text AS text, claim.status AS status,
       o.id AS observation, collect(DISTINCT other.id) AS contradicts
ORDER BY claim.id
LIMIT 100`,
  },
  "agent-audit": {
    title: "Agent audit trail",
    cypher: `MATCH (run:AgentRun)-[:PROPOSED]->(claim:Claim)
MATCH (run)-[:READ]->(e:Evidence)
OPTIONAL MATCH (review:Review)-[:DECIDES]->(claim)
RETURN run.id AS agentRun, run.model AS model, claim.id AS claim,
       collect(DISTINCT e.id) AS evidenceRead,
       collect(DISTINCT review.id) AS reviews, claim.status AS currentStatus
ORDER BY claim.id
LIMIT 100`,
  },
};

function requireById<T extends { id: string }>(items: T[], id: string, label: string): T {
  const item = items.find((candidate) => candidate.id === id);
  if (!item) throw new Error(`${label} ${id} was not found`);
  return item;
}

export function getOriginSource(graph: CaseGraph, sourceId: string): Source {
  let current = requireById(graph.sources, sourceId, "Source");
  const visited = new Set<string>([current.id]);
  while (current.repostedFrom) {
    if (visited.has(current.repostedFrom)) throw new Error("Source repost cycle detected");
    visited.add(current.repostedFrom);
    current = requireById(graph.sources, current.repostedFrom, "Source");
  }
  return current;
}

export function runCaseQuery(graph: CaseGraph, id: QueryId): QueryResult {
  const definition = QUERIES[id];
  if (id === "timeline") {
    const rows = [...graph.observations]
      .sort((a, b) => a.observedAt.localeCompare(b.observedAt))
      .map((observation) => ({
        observation: observation.id,
        observedAt: observation.observedAt,
        place: observation.place,
        description: observation.description,
        evidence: observation.evidenceId,
        reviewStatus: observation.reviewStatus,
      }));
    return {
      id,
      ...definition,
      summary: `${rows.length} observations in chronological order, each linked to its supporting artifact.`,
      columns: ["observation", "observedAt", "place", "description", "evidence", "reviewStatus"],
      rows,
    };
  }

  if (id === "provenance") {
    const rows = graph.observations.map((observation) => {
      const evidence = requireById(graph.evidence, observation.evidenceId, "Evidence");
      const source = requireById(graph.sources, evidence.sourceId, "Source");
      return {
        observation: observation.id,
        observedAt: observation.observedAt,
        evidence: evidence.id,
        evidenceHash: evidence.sha256,
        source: source.id,
        locator: source.locator,
      };
    });
    return {
      id,
      ...definition,
      summary: "Every observation resolves to a concrete artifact and its retrieved source.",
      columns: ["observation", "observedAt", "evidence", "evidenceHash", "source", "locator"],
      rows,
    };
  }

  if (id === "shared-sources") {
    const grouped = new Map<string, string[]>();
    for (const observation of graph.observations) {
      const evidence = requireById(graph.evidence, observation.evidenceId, "Evidence");
      const origin = getOriginSource(graph, evidence.sourceId);
      grouped.set(origin.id, [...(grouped.get(origin.id) ?? []), observation.id]);
    }
    const rows = [...grouped.entries()]
      .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
      .map(([originId, reports]) => ({
        originatingSource: originId,
        originLocator: requireById(graph.sources, originId, "Source").locator,
        reports: reports.join(", "),
        reportCount: reports.length,
      }));
    const duplicated = rows.filter((row) => Number(row.reportCount) > 1);
    return {
      id,
      ...definition,
      summary: duplicated.length
        ? `${graph.observations.length} reports trace to ${rows.length} originating sources. ${duplicated[0]?.reports} share ${duplicated[0]?.originatingSource}; they are not independent corroboration.`
        : `${graph.observations.length} reports trace to ${rows.length} independent originating sources.`,
      columns: ["originatingSource", "originLocator", "reports", "reportCount"],
      rows,
    };
  }

  if (id === "contradictions") {
    const rows = graph.claims
      .filter((claim) => claim.status === "unreviewed" || claim.status === "disputed" || claim.contradictsIds.length > 0)
      .map((claim) => ({
        claim: claim.id,
        text: claim.text,
        status: claim.status,
        observation: claim.observationId,
        contradicts: claim.contradictsIds.join(", "),
      }));
    return {
      id,
      ...definition,
      summary: `${graph.claims.filter((claim) => claim.status === "unreviewed").length} unreviewed and ${graph.claims.filter((claim) => claim.status === "disputed").length} disputed claims require attention.`,
      columns: ["claim", "text", "status", "observation", "contradicts"],
      rows,
    };
  }

  const rows = graph.agentRuns.flatMap((run) =>
    run.proposedClaimIds.map((claimId) => {
      const claim = requireById(graph.claims, claimId, "Claim");
      return {
        agentRun: run.id,
        model: run.model,
        claim: claim.id,
        evidenceRead: run.readEvidenceIds.join(", "),
        reviews: graph.reviews.filter((review) => review.claimId === claim.id).map((review) => review.id).join(", "),
        currentStatus: claim.status,
      };
    }),
  );
  return {
    id,
    ...definition,
    summary: "Each proposed claim remains linked to the evidence read and every subsequent human review.",
    columns: ["agentRun", "model", "claim", "evidenceRead", "reviews", "currentStatus"],
    rows,
  };
}

export function nextNumericId(items: Array<{ id: string }>, prefix: string): string {
  const maximum = items.reduce((max, item) => {
    if (!item.id.startsWith(prefix)) return max;
    return Math.max(max, Number(item.id.slice(prefix.length)) || 0);
  }, 0);
  return `${prefix}${String(maximum + 1).padStart(3, "0")}`;
}

function syntheticHash(seed: string): string {
  let value = 2166136261;
  let output = "";
  for (let block = 0; block < 8; block += 1) {
    for (const character of `${seed}:${block}`) {
      value ^= character.charCodeAt(0);
      value = Math.imul(value, 16777619);
    }
    output += (value >>> 0).toString(16).padStart(8, "0");
  }
  return output;
}

export interface IntakeInput {
  description: string;
  observedAt: string;
  place: string;
  sourceLocator: string;
}

export function addSyntheticObservation(graph: CaseGraph, input: IntakeInput) {
  const description = input.description.trim();
  const place = input.place.trim();
  const sourceLocator = input.sourceLocator.trim();
  if (!description || !place || !sourceLocator || !input.observedAt) {
    throw new Error("Description, time, place, and source locator are required.");
  }

  const next = structuredClone(graph);
  const observationId = nextNumericId(next.observations, "O-");
  const evidenceId = nextNumericId(next.evidence, "E-");
  const sourceId = nextNumericId(next.sources, "S-");
  const claimId = nextNumericId(next.claims, "C-");
  const runId = nextNumericId(next.agentRuns, "AR-");
  const observedAt = new Date(input.observedAt).toISOString();
  const reportedAt = new Date(new Date(observedAt).getTime() + 15 * 60_000).toISOString();

  next.observations.push({
    id: observationId,
    observedAt,
    reportedAt,
    description,
    reviewStatus: "unreviewed",
    place,
    evidenceId,
  });
  next.evidence.push({
    id: evidenceId,
    observationId,
    mediaType: "Synthetic intake note",
    locator: `synthetic://aurora/intake-${observationId.toLowerCase()}.txt`,
    sha256: syntheticHash(`${observationId}:${description}:${sourceLocator}`),
    capturedAt: reportedAt,
    sourceId,
  });
  next.sources.push({
    id: sourceId,
    kind: "Manual synthetic intake",
    locator: sourceLocator,
    retrievedAt: reportedAt,
  });
  next.claims.push({
    id: claimId,
    observationId,
    text: `${observationId} proposes a timeline extension at ${place}.`,
    status: "unreviewed",
    proposedAt: reportedAt,
    evidenceIds: [evidenceId],
    agentRunId: runId,
    contradictsIds: [],
  });
  next.agentRuns.push({
    id: runId,
    agentName: "Intake extractor",
    model: "deterministic-fixtures-v1",
    startedAt: reportedAt,
    finishedAt: reportedAt,
    readEvidenceIds: [evidenceId],
    proposedClaimIds: [claimId],
  });
  return { graph: next, observationId, claimId };
}

const STATUS_BY_DECISION: Record<Review["decision"], ReviewStatus> = {
  approve: "reviewed",
  dispute: "disputed",
  reject: "rejected",
};

export function applyHumanReview(
  graph: CaseGraph,
  claimId: string,
  decision: Review["decision"],
  notes: string,
  reviewer = "Demo reviewer",
  createdAt = new Date().toISOString(),
) {
  const trimmedNotes = notes.trim();
  if (!trimmedNotes) throw new Error("A review reason is required.");
  const next = structuredClone(graph);
  const claim = requireById(next.claims, claimId, "Claim");
  const review: Review = {
    id: nextNumericId(next.reviews, "R-"),
    claimId,
    decision,
    reviewer: reviewer.trim() || "Demo reviewer",
    notes: trimmedNotes,
    createdAt,
  };
  claim.status = STATUS_BY_DECISION[decision];
  const observation = requireById(next.observations, claim.observationId, "Observation");
  observation.reviewStatus = claim.status;
  next.reviews.push(review);
  return { graph: next, review };
}

export function getEvidencePath(graph: CaseGraph, observationId: string) {
  const observation = requireById(graph.observations, observationId, "Observation");
  const evidence = requireById(graph.evidence, observation.evidenceId, "Evidence");
  const source = requireById(graph.sources, evidence.sourceId, "Source");
  const origin = getOriginSource(graph, source.id);
  return { observation, evidence, source, origin };
}

export function getGraphCounts(graph: CaseGraph) {
  const places = new Set(graph.observations.map(({ place }) => place)).size;
  const nodes = 2 + places + graph.observations.length + graph.evidence.length + graph.sources.length + graph.claims.length + graph.agentRuns.length + graph.reviews.length;
  const relationships = 1 + graph.observations.length * 4 + graph.evidence.length + graph.sources.filter((source) => source.repostedFrom).length + graph.claims.reduce((sum, claim) => sum + 1 + claim.evidenceIds.length + claim.contradictsIds.length, 0) + graph.agentRuns.reduce((sum, run) => sum + run.readEvidenceIds.length + run.proposedClaimIds.length, 0) + graph.reviews.length;
  return { nodes, relationships };
}

export function getObservation(graph: CaseGraph, id: string): Observation {
  return requireById(graph.observations, id, "Observation");
}
