import { useCallback, useEffect, useState } from "react";

import { createInitialCase } from "@/lib/case-data";
import type { IntakeInput } from "@/lib/case-logic";
import { addSyntheticObservation, applyHumanReview } from "@/lib/case-logic";
import { CASE_STORAGE_KEY, parseCaseGraph } from "@/lib/case-persistence";
import type { Review } from "@/lib/case-data";

export type SaveState = "loading" | "saved" | "unavailable";

export function useCaseStore() {
  const [graph, setGraph] = useState(createInitialCase);
  const [storageReady, setStorageReady] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>("loading");
  const [savedAt, setSavedAt] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CASE_STORAGE_KEY);
      if (saved) setGraph(parseCaseGraph(saved));
      setSaveState("saved");
      setSavedAt(new Date().toISOString());
    } catch {
      setSaveState("unavailable");
    } finally {
      setStorageReady(true);
    }
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    try {
      window.localStorage.setItem(CASE_STORAGE_KEY, JSON.stringify(graph));
      setSaveState("saved");
      setSavedAt(new Date().toISOString());
    } catch {
      setSaveState("unavailable");
    }
  }, [graph, storageReady]);

  const addObservation = useCallback((input: IntakeInput) => {
    const result = addSyntheticObservation(graph, input);
    setGraph(result.graph);
    return result.observationId;
  }, [graph]);

  const reviewClaim = useCallback((claimId: string, decision: Review["decision"], notes: string, reviewer = "Demo reviewer") => {
    setGraph((current) => applyHumanReview(current, claimId, decision, notes, reviewer).graph);
  }, []);

  const resetCase = useCallback(() => setGraph(createInitialCase()), []);

  const reopenCase = useCallback(() => {
    const saved = window.localStorage.getItem(CASE_STORAGE_KEY);
    if (!saved) return null;
    const reopened = parseCaseGraph(saved);
    setGraph(reopened);
    return reopened;
  }, []);

  const importCase = useCallback((raw: string) => {
    const imported = parseCaseGraph(raw);
    setGraph(imported);
    return imported;
  }, []);

  return {
    graph,
    storageReady,
    saveState,
    savedAt,
    addObservation,
    reviewClaim,
    resetCase,
    reopenCase,
    importCase,
  };
}
