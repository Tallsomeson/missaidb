import { describe, expect, it } from "vitest";

import { createInitialCase } from "@/lib/case-data";
import { applyHumanReview } from "@/lib/case-logic";
import { parseCaseGraph, serializeCase, verifyPersistedCase } from "@/lib/case-persistence";

describe("portable case persistence", () => {
  it("keeps observations, provenance links, and reviews through a save/reopen cycle", () => {
    const current = applyHumanReview(createInitialCase(), "C-003", "approve", "Checked against E-003.").graph;
    const reopened = parseCaseGraph(serializeCase(current));

    expect(verifyPersistedCase(reopened, current)).toEqual({
      passed: true,
      observations: 4,
      reviews: 4,
      provenanceLinks: 4,
    });
  });

  it("rejects an export that is not a synthetic Aurora case", () => {
    expect(() => parseCaseGraph(JSON.stringify({ case: { id: "OTHER" } }))).toThrow(
      "Choose a valid synthetic Case Aurora export.",
    );
  });
});
