import { useCallback, useEffect, useRef, useState } from "react";

import { createInitialCase, type CaseGraph, type Review } from "@/lib/case-data";
import { addSyntheticObservation, applyHumanReview, runCaseQuery, type IntakeInput, type QueryId, type QueryRow } from "@/lib/case-logic";
import { CASE_STORAGE_KEY, parseCaseGraph } from "@/lib/case-persistence";

export type SaveState = "loading" | "saved" | "unavailable";
export const usesRelate = import.meta.env.MODE === "relate";

export async function relateRequest<T>(path = "", options?: RequestInit): Promise<T> {
  const response = await fetch("/__missai/relate" + path, options);
  const result = await response.json();
  if (!response.ok) throw new Error(result.error ?? "Could not reach the local Relate store.");
  return result as T;
}

type Snapshot = { graph: CaseGraph; revision: number };

export function useCaseQuery(graph: CaseGraph, id: QueryId | null, ready: boolean) {
  const [live, setLive] = useState<{ graph: CaseGraph; id: QueryId; rows?: QueryRow[]; error?: string } | null>(null);
  useEffect(() => {
    if (!usesRelate || !id || !ready) return;
    const controller = new AbortController();
    void relateRequest<{ rows: QueryRow[] }>(`?query=${id}`, { signal: controller.signal })
      .then(({ rows }) => setLive({ graph, id, rows }))
      .catch(() => {
        if (!controller.signal.aborted) setLive({ graph, id, error: "Relate could not run this query." });
      });
    return () => controller.abort();
  }, [graph, id, ready]);

  if (!id) return { result: null, message: "" };
  if (!usesRelate) return { result: runCaseQuery(graph, id), message: "" };
  if (live?.graph !== graph || live.id !== id) return { result: null, message: "Running query in Relate…" };
  if (!live.rows) return { result: null, message: live.error ?? "" };
  return { result: { ...runCaseQuery(graph, id), rows: live.rows }, message: "" };
}

export function useCaseStore() {
  const [graph, setGraph] = useState(createInitialCase);
  const [storageReady, setStorageReady] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>("loading");
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const revision = useRef<number | null>(null);
  const saving = useRef(false);

  const markSaved = useCallback(() => {
    setSaveState("saved");
    setSavedAt(new Date().toISOString());
  }, []);

  const reopenCase = useCallback(async () => {
    if (saving.current) throw new Error("Wait for the current save to finish.");
    if (usesRelate) {
      const snapshot = await relateRequest<Snapshot>();
      revision.current = snapshot.revision;
      setGraph(snapshot.graph);
      markSaved();
      return snapshot.graph;
    }

    const raw = window.localStorage.getItem(CASE_STORAGE_KEY);
    if (!raw) return null;
    const reopened = parseCaseGraph(raw);
    setGraph(reopened);
    markSaved();
    return reopened;
  }, [markSaved]);

  useEffect(() => {
    void reopenCase().then((reopened) => {
      if (reopened) return;
      window.localStorage.setItem(CASE_STORAGE_KEY, JSON.stringify(createInitialCase()));
      markSaved();
    }).catch(() => setSaveState("unavailable")).finally(() => setStorageReady(true));
  }, [markSaved, reopenCase]);

  async function saveGraph(next: CaseGraph) {
    if (!storageReady) throw new Error("Wait for the case to open before making changes.");
    if (saving.current) throw new Error("A case change is already being saved.");
    if (usesRelate) {
      if (revision.current === null) throw new Error("Reopen the Relate store before making changes.");
      saving.current = true;
      try {
        const saved = await relateRequest<Snapshot>("", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ graph: next, revision: revision.current }),
        });
        revision.current = saved.revision;
      } catch (error) {
        setSaveState("unavailable");
        throw error;
      } finally {
        saving.current = false;
      }
    } else {
      try {
        window.localStorage.setItem(CASE_STORAGE_KEY, JSON.stringify(next));
      } catch {
        setGraph(next);
        setSaveState("unavailable");
        return;
      }
    }
    setGraph(next);
    markSaved();
  }

  return {
    graph,
    storageReady,
    saveState,
    savedAt,
    async addObservation(input: IntakeInput) {
      const result = addSyntheticObservation(graph, input);
      await saveGraph(result.graph);
      return result.observationId;
    },
    async reviewClaim(claimId: string, decision: Review["decision"], notes: string, reviewer = "Demo reviewer") {
      await saveGraph(applyHumanReview(graph, claimId, decision, notes, reviewer).graph);
    },
    resetCase: () => saveGraph(createInitialCase()),
    reopenCase,
    async importCase(raw: string) {
      const imported = parseCaseGraph(raw);
      await saveGraph(imported);
      return imported;
    },
  };
}
