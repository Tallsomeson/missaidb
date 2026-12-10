import { describe, expect, it } from "vitest";

import { createInitialCase } from "@/lib/case-data";
import {
  addSyntheticObservation,
  applyHumanReview,
  getEvidencePath,
  getGraphCounts,
  runCaseQuery,
} from "@/lib/case-logic";

describe("Case Aurora graph", () => {
  it("shows that O-001 and O-004 share the originating source S-001", () => {
    const result = runCaseQuery(createInitialCase(), "shared-sources");

    expect(result.rows[0]).toMatchObject({
      originatingSource: "S-001",
      reports: "O-001, O-004",
      reportCount: 2,
    });
    expect(result.summary).toContain("4 reports trace to 3 originating sources");
  });

  it("keeps the repost evidence path attached to its original source", () => {
    const path = getEvidencePath(createInitialCase(), "O-004");

    expect(path.source.id).toBe("S-004");
    expect(path.origin.id).toBe("S-001");
  });

  it("records approval as a separate human review and updates the claim", () => {
    const result = applyHumanReview(createInitialCase(), "C-003", "approve", "Clinic artifact checked.");

    expect(result.graph.claims.find((claim) => claim.id === "C-003")?.status).toBe("reviewed");
    expect(result.review).toMatchObject({ decision: "approve", notes: "Clinic artifact checked." });
    expect(result.graph.reviews).toHaveLength(4);
  });

  it("requires a reason for every human review decision", () => {
    expect(() => applyHumanReview(createInitialCase(), "C-003", "dispute", "   ")).toThrow(
      "A review reason is required.",
    );
  });

  it("adds a deterministic proposed claim without treating it as established fact", () => {
    const result = addSyntheticObservation(createInitialCase(), {
      description: "A new synthetic harbor report.",
      observedAt: "2026-11-18T20:00:00Z",
      place: "Harbor Gate",
      sourceLocator: "synthetic://source/harbor-gate",
    });

    expect(result.observationId).toBe("O-005");
    expect(result.graph.claims.find((claim) => claim.id === result.claimId)?.status).toBe("unreviewed");
    expect(result.graph.agentRuns.find((run) => run.proposedClaimIds.includes(result.claimId))?.readEvidenceIds).toEqual(["E-005"]);
    expect(getGraphCounts(result.graph).nodes).toBeGreaterThan(getGraphCounts(createInitialCase()).nodes);
  });
});
