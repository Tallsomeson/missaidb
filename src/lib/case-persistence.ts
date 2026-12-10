import type { CaseGraph } from "@/lib/case-data";

export const CASE_STORAGE_KEY = "missai-tracegraph:case-aurora:v1";
export const DEMO_STORE_PATH = "browser://missai-tracegraph/case-aurora";
export const RELATE_TARGET_PATH = "data/missai-demo.rl";

export function serializeCase(graph: CaseGraph): string {
  return JSON.stringify(graph, null, 2);
}

export function parseCaseGraph(raw: string): CaseGraph {
  const value: unknown = JSON.parse(raw);
  if (!value || typeof value !== "object") throw new Error("The selected file is not a case graph.");
  const candidate = value as Partial<CaseGraph>;
  const requiredArrays = ["observations", "evidence", "sources", "claims", "agentRuns", "reviews"] as const;
  if (
    !candidate.case ||
    candidate.case.id !== "AURORA" ||
    candidate.case.synthetic !== true ||
    !candidate.person ||
    requiredArrays.some((key) => !Array.isArray(candidate[key]))
  ) {
    throw new Error("Choose a valid synthetic Case Aurora export.");
  }
  return value as CaseGraph;
}

export function verifyPersistedCase(saved: CaseGraph, current: CaseGraph) {
  const reviewIdsMatch = saved.reviews.map((review) => review.id).sort().join(",") === current.reviews.map((review) => review.id).sort().join(",");
  const observationIdsMatch = saved.observations.map((observation) => observation.id).sort().join(",") === current.observations.map((observation) => observation.id).sort().join(",");
  return {
    passed: reviewIdsMatch && observationIdsMatch,
    observations: saved.observations.length,
    reviews: saved.reviews.length,
    provenanceLinks: saved.evidence.length,
  };
}
