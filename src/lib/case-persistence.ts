import { z } from "zod";
import type { CaseGraph, Source } from "@/lib/case-data";

export const CASE_STORAGE_KEY = "missai-tracegraph:case-aurora:v1";
export const DEMO_STORE_PATH = "browser://missai-tracegraph/case-aurora";
export const RELATE_TARGET_PATH = "data/missai-demo.rl";

const text = z.string().min(1);
const timestamp = z.iso.datetime({ offset: true });
const status = z.enum(["unreviewed", "reviewed", "disputed", "rejected"]);
const ids = z.array(text);
const caseGraphSchema = z.object({
  case: z.object({ id: z.literal("AURORA"), title: text, status: text, createdAt: timestamp, synthetic: z.literal(true) }),
  person: z.object({ id: text, label: text }),
  observations: z.array(z.object({ id: text, observedAt: timestamp, reportedAt: timestamp, description: text, reviewStatus: status, place: text, evidenceId: text })),
  evidence: z.array(z.object({ id: text, observationId: text, mediaType: text, locator: text, sha256: text, capturedAt: timestamp, sourceId: text })),
  sources: z.array(z.object({ id: text, kind: text, locator: text, retrievedAt: timestamp, repostedFrom: text.optional() })
    .transform(({ repostedFrom, ...source }): Source => repostedFrom ? { ...source, repostedFrom } : source)),
  claims: z.array(z.object({ id: text, observationId: text, text, status, proposedAt: timestamp, evidenceIds: ids, agentRunId: text, contradictsIds: ids })),
  agentRuns: z.array(z.object({ id: text, agentName: text, model: text, startedAt: timestamp, finishedAt: timestamp, readEvidenceIds: ids, proposedClaimIds: ids })),
  reviews: z.array(z.object({ id: text, claimId: text, decision: z.enum(["approve", "dispute", "reject"]), reviewer: text, notes: text, createdAt: timestamp })),
});

export function serializeCase(graph: CaseGraph): string {
  return JSON.stringify(graph, null, 2);
}

export function parseCaseGraph(raw: string): CaseGraph {
  const result = caseGraphSchema.safeParse(JSON.parse(raw));
  if (!result.success) throw new Error("Choose a valid synthetic Case Aurora export.");
  const graph = result.data;
  const observations = new Map(graph.observations.map((item) => [item.id, item]));
  const evidence = new Map(graph.evidence.map((item) => [item.id, item]));
  const sources = new Map(graph.sources.map((item) => [item.id, item]));
  const claims = new Map(graph.claims.map((item) => [item.id, item]));
  const runs = new Map(graph.agentRuns.map((item) => [item.id, item]));
  const records = [graph.case, graph.person, ...graph.observations, ...graph.evidence,
    ...graph.sources, ...graph.claims, ...graph.agentRuns, ...graph.reviews];
  if (
    new Set(records.map((item) => item.id)).size !== records.length ||
    graph.observations.some((item) => evidence.get(item.evidenceId)?.observationId !== item.id) ||
    graph.evidence.some((item) => !observations.has(item.observationId) || !sources.has(item.sourceId)) ||
    graph.sources.some((item) => item.repostedFrom && !sources.has(item.repostedFrom)) ||
    graph.claims.some((item) => !observations.has(item.observationId) || !runs.has(item.agentRunId) ||
      item.evidenceIds.some((id) => !evidence.has(id)) || item.contradictsIds.some((id) => !claims.has(id))) ||
    graph.agentRuns.some((item) => item.readEvidenceIds.some((id) => !evidence.has(id)) ||
      item.proposedClaimIds.some((id) => claims.get(id)?.agentRunId !== item.id)) ||
    graph.reviews.some((item) => !claims.has(item.claimId))
  ) throw new Error("The case export contains duplicate IDs or broken graph links.");

  return graph;
}

function canonicalJson(value: unknown): string {
  return JSON.stringify(value, (_, entry) => {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) return entry;
    return Object.fromEntries(Object.entries(entry).sort(([left], [right]) => left.localeCompare(right)));
  });
}

export function verifyPersistedCase(saved: CaseGraph, current: CaseGraph) {
  return {
    passed: canonicalJson(saved) === canonicalJson(current),
    observations: saved.observations.length,
    reviews: saved.reviews.length,
    provenanceLinks: saved.evidence.length,
  };
}
