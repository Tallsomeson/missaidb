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

  it("detects changed review notes and rejects broken evidence links", () => {
    const original = createInitialCase();
    const edited = createInitialCase();
    edited.reviews[0]!.notes = "Changed reason";
    expect(verifyPersistedCase(edited, original).passed).toBe(false);
    edited.evidence[0]!.sourceId = "missing";
    expect(() => parseCaseGraph(serializeCase(edited))).toThrow("broken graph links");
  });
});
