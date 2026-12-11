import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check, Clipboard, Code2, Database, FileKey2, HardDrive, Network, TerminalSquare } from "lucide-react";
import { useState } from "react";

import { AppShell } from "@/components/app-shell";
import { CaseGraphView } from "@/components/case-graph";
import { QueryResultPanel } from "@/components/query-result";
import { useCaseQuery, useCaseStore, usesRelate } from "@/hooks/use-case-store";
import { getGraphCounts, QUERIES, type QueryId } from "@/lib/case-logic";
import { DEMO_STORE_PATH, RELATE_TARGET_PATH } from "@/lib/case-persistence";

export const Route = createFileRoute("/demo/inspector")({
  head: () => ({
    meta: [
      { title: "Graph Inspector | MissAI TraceGraph" },
      { name: "description", content: "Inspect synthetic graph counts, five parameterized Cypher queries, raw result rows, and persistence details." },
      { property: "og:title", content: "Graph Inspector | MissAI TraceGraph" },
      { property: "og:description", content: "Five graph queries power visible, inspectable Case Aurora results." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GraphInspector,
});

const QUERY_ORDER: QueryId[] = ["timeline", "provenance", "shared-sources", "contradictions", "agent-audit"];
const INSPECTION_COMMAND = 'relate --database ./data/missai-demo.rl --read-only "MATCH (n) RETURN labels(n) AS labels, count(*) AS total"';

function GraphInspector() {
  const { graph, storageReady, saveState, reopenCase } = useCaseStore();
  const [selectedQuery, setSelectedQuery] = useState<QueryId>("shared-sources");
  const [selectedNodeId, setSelectedNodeId] = useState("O-004");
  const [copied, setCopied] = useState(false);
  const [reopened, setReopened] = useState(false);
  const counts = getGraphCounts(graph);
  const [reopenError, setReopenError] = useState("");
  const { result, message } = useCaseQuery(graph, selectedQuery, storageReady);

  async function copyCommand() {
    await navigator.clipboard.writeText(INSPECTION_COMMAND);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <AppShell>
      <main className="mx-auto max-w-[1600px] px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="eyebrow"><TerminalSquare className="size-3.5" />Independent inspection</span>
            <h1 className="mt-4 text-4xl font-semibold tracking-[-0.05em] sm:text-5xl">Graph inspector</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">See the store, graph shape, parameterized queries, and exact rows behind every product response.</p>
          </div>
          <Link to="/demo/handoff" className="button-primary w-fit">Run persistence check<ArrowRight className="size-4" /></Link>
        </div>

        <section className="mt-9 grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Store summary">
          <div className="panel p-5 sm:col-span-2">
            <div className="flex items-start justify-between gap-4">
              <div><span className="data-label">{usesRelate ? "Local Relate store" : "Current browser store"}</span><p className="mt-3 break-all mono text-xs font-medium">{usesRelate ? RELATE_TARGET_PATH : DEMO_STORE_PATH}</p></div>
              <span className="status-badge status-reviewed">{saveState === "saved" ? "Persistent" : saveState === "loading" ? "Opening" : "Unavailable"}</span>
            </div>
            <div className="mt-5 flex items-center gap-2 border-t pt-4 text-[11px] text-muted-foreground"><HardDrive className="size-3.5" />{usesRelate ? "Embedded Relate engine" : "Browser preview engine"}</div>
          </div>
          <div className="panel p-5">
            <span className="data-label">Graph nodes</span>
            <div className="mt-3 flex items-end justify-between"><p className="mono text-3xl font-medium tracking-[-0.05em]">{counts.nodes}</p><Network className="mb-1 size-5 text-primary" /></div>
            <p className="mt-2 text-[11px] text-muted-foreground">Case through human review</p>
          </div>
          <div className="panel p-5">
            <span className="data-label">Relationships</span>
            <div className="mt-3 flex items-end justify-between"><p className="mono text-3xl font-medium tracking-[-0.05em]">{counts.relationships}</p><GitBranchIcon /></div>
            <p className="mt-2 text-[11px] text-muted-foreground">Typed, inspectable connections</p>
          </div>
        </section>

        <div className="mt-6 flex items-start gap-3 rounded-xl border border-info-foreground/20 bg-info p-4 text-xs leading-5 text-info-foreground">
          <FileKey2 className="mt-0.5 size-4 shrink-0" />
          <p>{usesRelate ? "The rows below come from Cypher executed by the local Relate engine." : "The preview computes equivalent query rows from the browser snapshot."}</p>
        </div>

        <section className="mt-6 grid items-start gap-6 xl:grid-cols-[330px_minmax(0,1fr)]">
          <div className="space-y-6">
            <div className="panel overflow-hidden">
              <div className="border-b p-5"><span className="eyebrow"><Code2 className="size-3.5" />Query library</span><h2 className="mt-2 text-sm font-semibold">Five product-driving queries</h2></div>
              <div className="p-2">
                {QUERY_ORDER.map((id, index) => (
                  <button type="button" key={id} onClick={() => setSelectedQuery(id)} className={`flex w-full items-start gap-3 rounded-lg p-3 text-left transition-colors ${selectedQuery === id ? "bg-accent text-primary" : "hover:bg-muted"}`}>
                    <span className="mt-0.5 mono text-[10px] text-muted-foreground">Q{index + 1}</span>
                    <span className="flex-1 text-xs font-medium leading-5">{QUERIES[id].title}</span>
                    <ArrowRight className="mt-1 size-3.5" />
                  </button>
                ))}
              </div>
            </div>

            <div className="panel overflow-hidden">
              <div className="border-b p-5"><span className="eyebrow"><TerminalSquare className="size-3.5" />Read-only access</span><h2 className="mt-2 text-sm font-semibold">Independent CLI inspection</h2></div>
              <div className="p-5">
                <p className="text-xs leading-5 text-muted-foreground">For a locally connected Relate store, inspect only after releasing its writer lock.</p>
                <div className="query-code mt-4 flex items-start gap-3 p-3">
                  <code className="min-w-0 flex-1 break-all text-[10px]">{INSPECTION_COMMAND}</code>
                  <button type="button" onClick={copyCommand} className="shrink-0 rounded-md p-1.5 hover:bg-background/10" aria-label="Copy inspection command">{copied ? <Check className="size-3.5" /> : <Clipboard className="size-3.5" />}</button>
                </div>
                <button
                  type="button"
                  className="button-secondary mt-4 w-full"
                  onClick={async () => {
                    setReopenError("");
                    try {
                      setReopened(Boolean(await reopenCase()));
                    } catch {
                      setReopened(false);
                      setReopenError("Could not reopen the case store.");
                    }
                  }}
                >
                  <Database className="size-4" />{reopened ? "Snapshot reopened" : "Reopen saved case"}
                </button>
                {reopened ? <p className="mt-3 text-center text-[11px] text-success-foreground">{graph.observations.length} observations and {graph.reviews.length} reviews restored.</p> : null}
                {reopenError ? <p role="alert" className="mt-3 text-sm text-destructive">{reopenError}</p> : null}
              </div>
            </div>
          </div>
          <div className="min-w-0">{result ? <QueryResultPanel result={result} /> : <p role="status">{message}</p>}</div>
        </section>

        <div className="mt-6">
          <CaseGraphView graph={graph} selectedId={selectedNodeId} onSelect={setSelectedNodeId} />
        </div>

        <section className="panel mt-6 overflow-hidden">
          <div className="border-b p-5"><span className="eyebrow">Graph model</span><h2 className="mt-2 text-sm font-semibold">What connects to what</h2></div>
          <div className="scroll-slim overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead><tr className="border-b bg-muted/50"><th className="px-5 py-3 data-label">Relationship</th><th className="px-5 py-3 data-label">Meaning</th><th className="px-5 py-3 data-label">Demo example</th></tr></thead>
              <tbody className="divide-y">
                {[
                  ["Observation → Evidence → Source", "An artifact supports a report and retains its origin.", "O-004 → E-004 → S-004"],
                  ["Source → REPOSTED_FROM → Source", "A later report may not be independent corroboration.", "S-004 → S-001"],
                  ["AgentRun → READ / PROPOSED", "AI activity retains its inputs and suggested claims.", "AR-001 → E-001…E-004 / C-001…C-004"],
                  ["Review → DECIDES → Claim", "Human oversight is appended as inspectable case context.", "R-003 → C-004"],
                ].map(([relationship, meaning, example]) => (
                  <tr key={relationship}><td className="px-5 py-4 font-mono text-[11px] font-medium text-primary">{relationship}</td><td className="px-5 py-4 text-xs leading-5 text-muted-foreground">{meaning}</td><td className="px-5 py-4 mono text-[10px]">{example}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </AppShell>
  );
}

function GitBranchIcon() {
  return <Network className="mb-1 size-5 text-primary" />;
}
