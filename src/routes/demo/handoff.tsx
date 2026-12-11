import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Check, CheckCircle2, Download, FileJson, FolderOpen, RefreshCcw, RotateCcw, ShieldCheck, XCircle } from "lucide-react";
import { useRef, useState, type ChangeEvent } from "react";

import { AppShell } from "@/components/app-shell";
import { useCaseStore, usesRelate } from "@/hooks/use-case-store";
import { serializeCase, verifyPersistedCase } from "@/lib/case-persistence";

export const Route = createFileRoute("/demo/handoff")({
  head: () => ({
    meta: [
      { title: "Handoff & Verification | MissAI TraceGraph" },
      { name: "description", content: "Save, reopen, export, and verify the complete synthetic Case Aurora context, including evidence provenance and human reviews." },
      { property: "og:title", content: "Handoff & Verification | MissAI TraceGraph" },
      { property: "og:description", content: "Carry the complete synthetic case context forward and verify what survived." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Handoff,
});

type Verification = ReturnType<typeof verifyPersistedCase>;

function Handoff() {
  const { graph, storageReady, saveState, savedAt, reopenCase, importCase, resetCase } = useCaseStore();
  const [verification, setVerification] = useState<Verification | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [resetArmed, setResetArmed] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  function exportCase() {
    const blob = new Blob([serializeCase(graph)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "missai-aurora-case.json";
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage("Portable Case Aurora JSON exported with observations, provenance, agent runs, and reviews.");
    setError("");
  }

  async function importFromFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const imported = await importCase(await file.text());
      setVerification(null);
      setMessage(`${file.name} opened successfully: ${imported.observations.length} observations and ${imported.reviews.length} reviews.`);
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The selected case file could not be opened.");
      setMessage("");
    } finally {
      event.target.value = "";
    }
  }

  return (
    <AppShell>
      <main className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <Link to="/demo/cases/aurora" className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-primary"><ArrowLeft className="size-3.5" />Back to Case Aurora</Link>
        <div className="mt-7 max-w-3xl">
          <span className="eyebrow"><FolderOpen className="size-3.5" />Portable case context</span>
          <h1 className="mt-4 text-4xl font-semibold tracking-[-0.05em] sm:text-5xl">Save. Reopen. Verify.</h1>
          <p className="mt-4 text-sm leading-6 text-muted-foreground sm:text-base">A handoff is only useful when the complete context arrives—not just the last answer.</p>
        </div>

        {(message || error) ? (
          <div className={`mt-8 flex items-start gap-3 rounded-xl border p-4 text-sm ${error ? "border-destructive/20 bg-destructive/5 text-destructive" : "border-success-foreground/20 bg-success text-success-foreground"}`} role="status">
            {error ? <XCircle className="mt-0.5 size-4 shrink-0" /> : <CheckCircle2 className="mt-0.5 size-4 shrink-0" />}
            <p>{error || message}</p>
          </div>
        ) : null}

        <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-6">
            <section className="panel overflow-hidden">
              <div className="border-b p-5 sm:p-6"><span className="eyebrow">Persistence check</span><h2 className="mt-3 text-xl font-semibold tracking-[-0.03em]">Reopen the saved {usesRelate ? "Relate case" : "browser snapshot"}</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Compare the complete saved graph with the current case, including evidence links, claims, and review notes.</p></div>
              <div className="grid sm:grid-cols-3">
                {[
                  { step: "01", title: "Save current state", detail: `${graph.observations.length} observations · ${graph.reviews.length} reviews`, complete: saveState === "saved" },
                  { step: "02", title: "Reopen the store", detail: "Read the last local snapshot back into the case.", complete: verification !== null },
                  { step: "03", title: "Verify the context", detail: "Compare records, evidence links, and review decisions.", complete: verification?.passed ?? false },
                ].map((item) => (
                  <div key={item.step} className="border-b p-5 last:border-b-0 sm:border-r sm:border-b-0 sm:last:border-r-0">
                    <div className="flex items-center justify-between"><span className="mono text-xs text-primary">{item.step}</span><span className={`flex size-6 items-center justify-center rounded-full ${item.complete ? "bg-success text-success-foreground" : "bg-muted text-muted-foreground"}`}>{item.complete ? <Check className="size-3.5" /> : <span className="size-1.5 rounded-full bg-current" />}</span></div>
                    <h3 className="mt-4 text-sm font-semibold">{item.title}</h3>
                    <p className="mt-2 text-xs leading-5 text-muted-foreground">{item.detail}</p>
                  </div>
                ))}
              </div>
              <div className="flex flex-col gap-3 border-t bg-muted/35 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="text-[11px] text-muted-foreground">Last local save: <span className="mono">{savedAt ? new Date(savedAt).toLocaleTimeString() : "opening…"}</span></div>
                <button
                  type="button"
                  className="button-primary"
                  disabled={!storageReady}
                  onClick={async () => {
                    try {
                      const reopened = await reopenCase();
                      if (!reopened) throw new Error("No saved case snapshot was found yet.");
                      const result = verifyPersistedCase(reopened, graph);
                      setVerification(result);
                      setMessage(result.passed ? "Reopen check passed. The complete case matches." : "The saved snapshot differs from the current case. Export or review it before continuing.");
                      setError("");
                    } catch (cause) {
                      setError(cause instanceof Error ? cause.message : "The case could not be reopened.");
                      setMessage("");
                    }
                  }}
                >
                  <RefreshCcw className="size-4" />Reopen & verify
                </button>
              </div>
            </section>

            {verification ? (
              <section className="panel animate-rise-in overflow-hidden" aria-label="Verification results">
                <div className="flex items-center gap-3 border-b bg-success/60 p-5 text-success-foreground"><CheckCircle2 className="size-5" /><div><h2 className="text-sm font-semibold">Context verification passed</h2><p className="mt-1 text-xs">The saved case still contains the expected connected records.</p></div></div>
                <div className="grid grid-cols-3 divide-x">
                  {[["Observations", verification.observations], ["Evidence paths", verification.provenanceLinks], ["Human reviews", verification.reviews]].map(([label, value]) => (
                    <div key={label} className="p-5 text-center"><p className="mono text-2xl font-medium text-primary">{value}</p><p className="mt-2 text-[11px] text-muted-foreground">{label}</p></div>
                  ))}
                </div>
              </section>
            ) : null}

            <section className="panel overflow-hidden">
              <div className="border-b p-5"><span className="eyebrow">Case manifest</span><h2 className="mt-2 text-sm font-semibold">Everything included in the handoff</h2></div>
              <div className="scroll-slim overflow-x-auto">
                <table className="w-full min-w-[600px] text-left">
                  <thead><tr className="border-b bg-muted/50"><th className="px-5 py-3 data-label">Record family</th><th className="px-5 py-3 data-label">Count</th><th className="px-5 py-3 data-label">Included context</th></tr></thead>
                  <tbody className="divide-y">
                    {[
                      ["Observations", graph.observations.length, "Time, place, description, and review status"],
                      ["Evidence + sources", graph.evidence.length + graph.sources.length, "Locator, synthetic hash, source, and repost origin"],
                      ["Claims", graph.claims.length, "Proposed interpretation and contradiction links"],
                      ["Agent runs", graph.agentRuns.length, "Evidence read and claims proposed"],
                      ["Human reviews", graph.reviews.length, "Decision, reviewer, reason, and timestamp"],
                    ].map(([label, count, detail]) => (
                      <tr key={label}><td className="px-5 py-4 text-xs font-semibold">{label}</td><td className="px-5 py-4 mono text-xs text-primary">{count}</td><td className="px-5 py-4 text-xs text-muted-foreground">{detail}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          <aside className="space-y-6">
            <section className="panel p-5">
              <span className="flex size-10 items-center justify-center rounded-xl bg-accent text-primary"><FileJson className="size-5" /></span>
              <h2 className="mt-5 text-lg font-semibold tracking-[-0.025em]">Portable case capsule</h2>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">Export the complete case as readable JSON. A reviewer can import it into their workspace.</p>
              <button type="button" disabled={!storageReady || saveState !== "saved"} className="button-primary mt-5 w-full" onClick={exportCase}><Download className="size-4" />Export case JSON</button>
              <button type="button" disabled={!storageReady} className="button-secondary mt-3 w-full" onClick={() => fileInput.current?.click()}><FolderOpen className="size-4" />Import a case export</button>
              <input ref={fileInput} type="file" accept="application/json,.json" className="sr-only" onChange={importFromFile} aria-label="Import a Case Aurora JSON file" />
            </section>

            <section className="panel p-5">
              <span className="eyebrow"><ShieldCheck className="size-3.5" />Verification boundary</span>
              <h2 className="mt-3 text-sm font-semibold">What this demonstrates</h2>
              <ul className="mt-4 space-y-3 text-xs leading-5 text-muted-foreground">
                <li className="flex gap-2"><Check className="mt-1 size-3.5 shrink-0 text-success-foreground" />{usesRelate ? "Persistent local Relate file" : "Browser persistence across reloads"}</li>
                <li className="flex gap-2"><Check className="mt-1 size-3.5 shrink-0 text-success-foreground" />Portable, human-readable case exports</li>
                <li className="flex gap-2"><Check className="mt-1 size-3.5 shrink-0 text-success-foreground" />Review and provenance ID integrity</li>
              </ul>
              <p className="mt-5 border-t pt-4 text-[11px] leading-5 text-muted-foreground">{usesRelate ? "The inspector can query the same Relate file with Cypher." : "The hosted preview stores this case in your browser. Run the local Relate mode for a portable database file."}</p>
            </section>

            <section className="rounded-xl border border-destructive/20 bg-destructive/5 p-5">
              <h2 className="text-sm font-semibold">Reset the demonstration</h2>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">Restore the original four synthetic observations and remove locally added records.</p>
              <button
                type="button"
                className="mt-4 inline-flex items-center gap-2 rounded-lg border border-destructive/25 bg-card px-3 py-2 text-xs font-semibold text-destructive hover:bg-destructive hover:text-destructive-foreground"
                disabled={!storageReady}
                onClick={async () => {
                  if (!resetArmed) {
                    setResetArmed(true);
                    return;
                  }
                  try {
                    await resetCase();
                    setResetArmed(false);
                    setVerification(null);
                    setMessage("Case Aurora was restored to its original synthetic fixture.");
                    setError("");
                  } catch (error) {
                    setMessage("");
                    setError(error instanceof Error ? error.message : "Could not reset the case.");
                  }
                }}
              >
                <RotateCcw className="size-3.5" />{resetArmed ? "Click again to confirm reset" : "Reset synthetic case"}
              </button>
            </section>
          </aside>
        </div>
      </main>
    </AppShell>
  );
}
