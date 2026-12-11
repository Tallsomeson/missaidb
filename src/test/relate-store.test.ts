// @vitest-environment node
import { existsSync, mkdtempSync, rmdirSync, unlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Database } from "@relate/relate";
import { expect, it } from "vitest";

import { addSyntheticObservation, applyHumanReview, getGraphCounts, QUERIES, type QueryId } from "@/lib/case-logic";
import { parseCaseGraph, serializeCase, verifyPersistedCase } from "@/lib/case-persistence";
import { createRelateStore } from "@/lib/relate-store";

it("reopens a reviewed case in Relate, supports all five queries, and rejects stale writes", () => {
  const directory = mkdtempSync(join(tmpdir(), "missai-relate-test-"));
  const path = join(directory, "test.rl");
  try {
    const store = createRelateStore(path);
    const baseline = store.read();
    const intake = addSyntheticObservation(baseline.graph, {
      description: "Synthetic observation near a ferry gate.",
      observedAt: "2026-11-18T20:00:00Z",
      place: "Ferry Gate",
      sourceLocator: "synthetic://source/ferry-gate",
    });
    const reviewed = applyHumanReview(intake.graph, intake.claimId, "approve", "Checked the linked ferry-gate evidence.");
    const imported = parseCaseGraph(serializeCase(reviewed.graph));
    expect(store.save(imported, baseline.revision)?.revision).toBe(1);
    expect(store.save(baseline.graph, baseline.revision)).toBeNull();

    const reopened = createRelateStore(path);
    expect(verifyPersistedCase(reopened.read().graph, reviewed.graph).passed).toBe(true);
    for (const id of Object.keys(QUERIES) as QueryId[]) {
      expect(reopened.query(id).rows.length).toBeGreaterThan(0);
    }
    expect(reopened.query("agent-audit").rows).toContainEqual(expect.objectContaining({
      claim: intake.claimId, reviews: reviewed.review.id, currentStatus: "reviewed",
    }));
    expect(reopened.query("contradictions").rows).not.toContainEqual(expect.objectContaining({ claim: intake.claimId }));

    const reader = Database.open(path, { readOnly: true });
    const conn = reader.connect();
    try {
      const counts = getGraphCounts(imported);
      expect(Number(conn.query("MATCH (n) RETURN count(n) AS total").single()["total"])).toBe(counts.nodes);
      expect(Number(conn.query("MATCH ()-[r]->() RETURN count(r) AS total").single()["total"])).toBe(counts.relationships);
      const row = conn.query(
        "MATCH (r:Review)-[:DECIDES]->(:Claim {id: $id})-[:SUPPORTED_BY]->(:Evidence)-[:RETRIEVED_FROM]->(s:Source) RETURN r.notes AS notes, s.locator AS locator",
        { id: intake.claimId },
      ).single();
      expect(row).toMatchObject({ notes: reviewed.review.notes, locator: "synthetic://source/ferry-gate" });
    } finally {
      conn.close();
      reader.close();
    }
  } finally {
    try {
      if (existsSync(path)) unlinkSync(path);
    } finally {
      rmdirSync(directory);
    }
  }
});
