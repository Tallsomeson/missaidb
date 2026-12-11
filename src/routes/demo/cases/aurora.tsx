import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Database,
  FilePlus2,
  FileText,
  GitBranch,
  Inbox,
  MapPin,
  Play,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { useState } from "react";

import { AppShell } from "@/components/app-shell";
import { CaseGraphView } from "@/components/case-graph";
import { IntakeDialog } from "@/components/intake-dialog";
import { QueryResultPanel } from "@/components/query-result";
import { ReviewDrawer } from "@/components/review-drawer";
import { StatusBadge } from "@/components/status-badge";
import { useCaseQuery, useCaseStore, usesRelate } from "@/hooks/use-case-store";
import type { QueryId } from "@/lib/case-logic";

export const Route = createFileRoute("/demo/cases/aurora")({
  head: () => ({
    meta: [
      { title: "Case Aurora Workspace | MissAI TraceGraph" },
      { name: "description", content: "Inspect the synthetic Aurora timeline, evidence paths, shared origins, proposed claims, and human review history." },
      { property: "og:title", content: "Case Aurora Workspace | MissAI TraceGraph" },
      { property: "og:description", content: "Four synthetic reports, three originating sources, and every decision left inspectable." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CaseWorkspace,
});

const CONTEXT_QUESTIONS: Array<{ id: QueryId; label: string; description: string }> = [
  { id: "timeline", label: "Build the evidence-linked timeline", description: "Order observations and retain their artifact IDs." },
  { id: "shared-sources", label: "Find reports with shared origins", description: "Follow REPOSTED_FROM to distinguish corroboration." },
  { id: "contradictions", label: "Show unresolved contradictions", description: "Open disputed and unreviewed claims." },
];

function timeLabel(value: string) {
  return `${new Intl.DateTimeFormat("en", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "UTC" }).format(new Date(value))} UTC`;
}

function CaseWorkspace() {
  const { graph, storageReady, saveState, savedAt, addObservation, reviewClaim } = useCaseStore();
  const [selectedNodeId, setSelectedNodeId] = useState("O-001");
  const [activeQuery, setActiveQuery] = useState<QueryId | null>(null);
  const [reviewClaimId, setReviewClaimId] = useState<string | null>(null);
  const [intakeOpen, setIntakeOpen] = useState(false);
  const [confirmation, setConfirmation] = useState("");
  const [search, setSearch] = useState("");

  const searchTerms = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches = searchTerms.length ? graph.observations.flatMap((observation) => {
    const evidence = graph.evidence.find((item) => item.id === observation.evidenceId);
    const source = graph.sources.find((item) => item.id === evidence?.sourceId);
    const searchableText = [observation.id, observation.description, observation.place,
      observation.observedAt, evidence?.id, evidence?.mediaType, evidence?.locator,
      source?.id, source?.kind, source?.locator, source?.repostedFrom].join(" ").toLowerCase();

    return searchTerms.every((term) => searchableText.includes(term)) ? [{ observation, source }] : [];
  }) : [];

  const unreviewed = graph.claims.filter((claim) => claim.status === "unreviewed").length;
  const selectedClaim = graph.claims.find((claim) => claim.id === selectedNodeId);
  const selectedReview = graph.reviews.find((review) => review.id === selectedNodeId);
  const reviewedClaim = selectedReview ? graph.claims.find((claim) => claim.id === selectedReview.claimId) : undefined;
  const selectedObservation = graph.observations.find((observation) => {
    if (observation.id === selectedNodeId || observation.evidenceId === selectedNodeId) return true;
    if (selectedClaim?.observationId === observation.id || reviewedClaim?.observationId === observation.id) return true;
    const evidence = graph.evidence.find((item) => item.id === observation.evidenceId);
    return evidence?.sourceId === selectedNodeId;
  });
  const selectedEvidence = selectedObservation ? graph.evidence.find((evidence) => evidence.id === selectedObservation.evidenceId) : undefined;
  const selectedSource = selectedEvidence ? graph.sources.find((source) => source.id === selectedEvidence.sourceId) : undefined;
  const selectedOrigin = selectedSource?.repostedFrom ? graph.sources.find((source) => source.id === selectedSource.repostedFrom) : selectedSource;
  const selectedObservationClaim = selectedObservation ? graph.claims.find((claim) => claim.observationId === selectedObservation.id) : undefined;
  const { result: queryResult, message: queryMessage } = useCaseQuery(graph, activeQuery, storageReady);

  function selectNode(id: string) {
    setSelectedNodeId(id);
    setConfirmation("");
  }

  return (
    <AppShell>
      <main className="mx-auto max-w-[1600px] px-4 py-7 sm:px-6 lg:px-8 lg:py-9">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span>Case workspace</span><ChevronRight className="size-3" /><span className="mono text-foreground">AURORA</span>
              <span className="status-badge status-system">Synthetic case</span>
            </div>
            <h1 className="mt-4 text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">Case Aurora</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">Trace observations to evidence, expose shared origins, and keep every agent proposal open to human review.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="button" className="button-secondary" onClick={() => setIntakeOpen(true)}><FilePlus2 className="size-4" />Add observation</button>
            <Link to="/demo/handoff" className="button-primary">Verify & hand off<ArrowRight className="size-4" /></Link>
          </div>
        </div>

        {confirmation ? (
          <div className="mt-6 flex items-center gap-3 rounded-xl border border-success-foreground/20 bg-success px-4 py-3 text-sm text-success-foreground" role="status">
            <CheckCircle2 className="size-4 shrink-0" />
            <span className="flex-1">{confirmation}</span>
            <button type="button" onClick={() => setConfirmation("")} aria-label="Dismiss confirmation" className="rounded-md p-1 hover:bg-card/40"><X className="size-4" /></button>
          </div>
        ) : null}

        <section className="panel mt-6 p-5" aria-labelledby="case-search-title">
          <h2 id="case-search-title" className="text-lg font-semibold">Search this case</h2>
          <p id="case-search-help" className="mt-2 text-sm text-muted-foreground">Search the reports already in Case Aurora, or add a synthetic observation to make it searchable here.</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <label className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border bg-background px-3 focus-within:ring-2 focus-within:ring-ring" htmlFor="case-search">
              <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span className="sr-only">Search reports by keyword, place, or ID</span>
              <input id="case-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} aria-describedby="case-search-help" placeholder="Try North Terminal, E-003, or S-001" className="min-w-0 flex-1 bg-transparent py-2.5 text-sm outline-none" />
            </label>
            <a href="#guided-questions" className="button-secondary">Try a guided question</a>
          </div>
          {searchTerms.length > 0 && (
            <div className="mt-4">
              <p role="status" className="text-sm text-muted-foreground">{matches.length === 0 ? "No matching reports. Try a shorter keyword or a different place or ID." : `${matches.length} ${matches.length === 1 ? "matching report" : "matching reports"}. Open a report to inspect its evidence and source.`}</p>
              {matches.length > 0 && <ul className="mt-2 divide-y rounded-lg border">
                {matches.map(({ observation, source }) => (
                  <li key={observation.id}>
                    <a href="#selected-evidence" onClick={() => selectNode(observation.id)} className="block px-3 py-2.5 text-sm hover:bg-muted">
                      <span className="font-semibold">{observation.id} · {observation.place}</span>
                      <span className="ml-2 text-xs text-muted-foreground">{observation.evidenceId}{source ? ` · ${source.id}` : ""}</span>
                      <span className="mt-1 block text-xs text-muted-foreground">{observation.description}</span>
                    </a>
                  </li>
                ))}
              </ul>}
            </div>
          )}
        </section>

        <section className="mt-7 grid grid-cols-2 overflow-hidden rounded-xl border bg-card shadow-panel sm:grid-cols-3 xl:grid-cols-6" aria-label="Case summary">
          {[
            ["Observations", graph.observations.length.toString().padStart(2, "0")],
            ["Evidence", graph.evidence.length.toString().padStart(2, "0")],
            ["Sources", graph.sources.length.toString().padStart(2, "0")],
            ["Claims", graph.claims.length.toString().padStart(2, "0")],
            ["Needs review", unreviewed.toString().padStart(2, "0")],
          ].map(([label, value]) => (
            <div key={label} className="border-r border-b px-4 py-4 xl:border-b-0">
              <p className="data-label">{label}</p>
              <p className="mt-2 mono text-xl font-medium tracking-[-0.04em]">{value}</p>
            </div>
          ))}
          <div className="col-span-2 flex items-center gap-3 px-4 py-4 sm:col-span-1">
            <span className={`flex size-8 items-center justify-center rounded-lg ${saveState === "unavailable" ? "bg-warning text-warning-foreground" : "bg-success text-success-foreground"}`}><Database className="size-4" /></span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold">{saveState === "unavailable" ? "Store unavailable" : saveState === "loading" ? "Opening store…" : usesRelate ? "Saved to Relate" : "Saved to browser store"}</p>
              <p className="mt-1 truncate mono text-[9px] text-muted-foreground" title={savedAt ?? undefined}>{saveState === "saved" ? "Persistent local snapshot" : "Demo persistence"}</p>
            </div>
          </div>
        </section>

        <div className="mt-6 grid items-start gap-6 xl:grid-cols-[minmax(0,1.75fr)_minmax(320px,0.75fr)]">
          <div className="min-w-0 space-y-4">
            <CaseGraphView graph={graph} selectedId={selectedNodeId} onSelect={selectNode} />
            <section id="selected-evidence" tabIndex={-1} className="panel-flat scroll-mt-24 p-4" aria-label="Selected evidence path">
              {selectedObservation && selectedEvidence && selectedSource ? (
                <div>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2">
                      <span className="data-label">Selected path</span>
                      {selectedSource.repostedFrom ? <span className="status-badge status-unreviewed">Shared origin</span> : <StatusBadge status={selectedObservation.reviewStatus} />}
                    </div>
                    {selectedObservationClaim ? (
                      <button type="button" onClick={() => setReviewClaimId(selectedObservationClaim.id)} className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline">
                        Review {selectedObservationClaim.id}<ArrowRight className="size-3.5" />
                      </button>
                    ) : null}
                  </div>
                  <div className="mt-4 grid gap-2 sm:grid-cols-4">
                    {[
                      [selectedObservation.id, selectedObservation.place],
                      [selectedEvidence.id, selectedEvidence.mediaType],
                      [selectedSource.id, selectedSource.kind],
                      [selectedOrigin?.id ?? "—", selectedOrigin?.id === selectedSource.id ? "Originating source" : "Repost origin"],
                    ].map(([id, label], index) => (
                      <div key={`${id}-${index}`} className="relative rounded-lg border bg-muted/45 p-3">
                        <p className="mono text-[11px] font-semibold text-primary">{id}</p>
                        <p className="mt-1.5 truncate text-[10px] text-muted-foreground" title={label}>{label}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 flex flex-col gap-2 text-[11px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
                    <span className="truncate font-mono" title={selectedEvidence.locator}>{selectedEvidence.locator}</span>
                    <span className="mono text-[9px]">SHA-256 {selectedEvidence.sha256.slice(0, 16)}…</span>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3 text-sm text-muted-foreground"><GitBranch className="size-4" />Select an observation, evidence artifact, source, claim, or review in the graph.</div>
              )}
            </section>
          </div>

          <section id="guided-questions" tabIndex={-1} className="panel scroll-mt-24 overflow-hidden">
            <div className="border-b p-5">
              <h2 className="text-lg font-semibold tracking-[-0.025em]">Guided questions</h2>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">Choose a question to see an answer, the evidence IDs behind it, and the underlying query and rows.</p>
            </div>
            <div className="space-y-2 p-3">
              {CONTEXT_QUESTIONS.map((question, index) => (
                <button
                  type="button"
                  key={question.id}
                  onClick={() => setActiveQuery(question.id)}
                  aria-pressed={activeQuery === question.id}
                  className={`group w-full rounded-xl border p-4 text-left transition-colors ${activeQuery === question.id ? "border-primary bg-accent" : "bg-card hover:bg-muted"}`}
                >
                  <div className="flex items-start gap-3">
                    <span className={`flex size-7 shrink-0 items-center justify-center rounded-lg mono text-[10px] ${activeQuery === question.id ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>0{index + 1}</span>
                    <span className="flex-1">
                      <span className="block text-[13px] font-semibold leading-5">{question.label}</span>
                      <span className="mt-1 block text-[11px] leading-5 text-muted-foreground">{question.description}</span>
                    </span>
                    <Play className={`mt-1 size-3.5 ${activeQuery === question.id ? "text-primary" : "text-muted-foreground"}`} />
                  </div>
                </button>
              ))}
            </div>
            {queryResult ? <div className="min-w-0 border-t p-3" aria-live="polite"><QueryResultPanel result={queryResult} onClose={() => setActiveQuery(null)} /></div> : null}
            {queryMessage ? <p className="border-t p-4 text-sm" role="status">{queryMessage}</p> : null}
            <div className="border-t bg-muted/40 p-4">
              <div className="flex items-start gap-2.5 text-[11px] leading-5 text-muted-foreground"><ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-primary" />Every generated statement includes IDs you can open. No open-ended agent has write access.</div>
            </div>
          </section>
        </div>

        <div className="mt-6 grid items-start gap-6 xl:grid-cols-3">
          <section className="panel overflow-hidden">
            <div className="flex items-center justify-between border-b p-5">
              <div><span className="eyebrow"><Inbox className="size-3.5" />Evidence inbox</span><h2 className="mt-2 text-sm font-semibold">Fragmented reports</h2></div>
              <span className="mono text-xs text-muted-foreground">{graph.evidence.length} items</span>
            </div>
            <div className="divide-y">
              {[...graph.evidence].reverse().map((evidence) => {
                const observation = graph.observations.find((item) => item.id === evidence.observationId);
                const source = graph.sources.find((item) => item.id === evidence.sourceId);
                return (
                  <button type="button" key={evidence.id} onClick={() => selectNode(evidence.id)} className={`w-full p-4 text-left transition-colors ${selectedNodeId === evidence.id ? "bg-accent" : "hover:bg-muted/60"}`}>
                    <div className="flex items-start gap-3">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground"><FileText className="size-4" /></span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2"><span className="mono text-[11px] font-semibold">{evidence.id} · {evidence.observationId}</span><span className="mono text-[9px] text-muted-foreground">{source?.id}</span></div>
                        <p className="mt-1.5 truncate text-xs font-medium">{evidence.mediaType}</p>
                        <p className="mt-1 truncate text-[10px] text-muted-foreground">{evidence.locator}</p>
                      </div>
                      <ChevronRight className="mt-2 size-3.5 text-muted-foreground" />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="panel overflow-hidden">
            <div className="flex items-center justify-between border-b p-5">
              <div><span className="eyebrow"><Clock3 className="size-3.5" />Timeline</span><h2 className="mt-2 text-sm font-semibold">Chronological observations</h2></div>
              <button type="button" className="text-[11px] font-medium text-primary hover:underline" onClick={() => setActiveQuery("timeline")}>Raw rows</button>
            </div>
            <div className="p-5">
              {[...graph.observations].sort((a, b) => a.observedAt.localeCompare(b.observedAt)).map((observation) => (
                <button type="button" key={observation.id} onClick={() => selectNode(observation.id)} className={`timeline-rail relative block w-full pb-5 pl-7 text-left last:pb-0 ${selectedNodeId === observation.id ? "text-primary" : ""}`}>
                  <span className={`absolute top-1.5 left-0 size-[17px] rounded-full border-4 border-card ${observation.reviewStatus === "disputed" ? "bg-destructive" : observation.reviewStatus === "unreviewed" ? "bg-warning-foreground" : "bg-primary"}`} />
                  <div className="flex flex-wrap items-center justify-between gap-2"><span className="mono text-[10px] font-semibold">{observation.id} · {timeLabel(observation.observedAt)}</span><StatusBadge status={observation.reviewStatus} /></div>
                  <p className="mt-2 text-xs leading-5 text-foreground">{observation.description}</p>
                  <p className="mt-2 flex items-center gap-1.5 text-[10px] text-muted-foreground"><MapPin className="size-3" />{observation.place}<span className="mx-1">·</span>{observation.evidenceId}</p>
                </button>
              ))}
            </div>
          </section>

          <section className="panel overflow-hidden">
            <div className="flex items-center justify-between border-b p-5">
              <div><span className="eyebrow"><AlertTriangle className="size-3.5" />Review queue</span><h2 className="mt-2 text-sm font-semibold">Claims & decisions</h2></div>
              <span className="rounded-full bg-warning px-2 py-1 mono text-[9px] text-warning-foreground">{unreviewed} open</span>
            </div>
            <div className="divide-y">
              {[...graph.claims].sort((a, b) => (a.status === "unreviewed" ? -1 : b.status === "unreviewed" ? 1 : a.id.localeCompare(b.id))).map((claim) => (
                <div key={claim.id} className="p-4">
                  <div className="flex items-center justify-between gap-3"><button type="button" onClick={() => selectNode(claim.id)} className="mono text-[11px] font-semibold text-primary hover:underline">{claim.id} · {claim.observationId}</button><StatusBadge status={claim.status} /></div>
                  <p className="mt-2 line-clamp-2 text-xs leading-5">{claim.text}</p>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <span className="mono text-[9px] text-muted-foreground">{claim.agentRunId} → {claim.evidenceIds.join(", ")}</span>
                    <button type="button" onClick={() => setReviewClaimId(claim.id)} className="rounded-md border px-2.5 py-1.5 text-[10px] font-semibold hover:border-primary hover:bg-accent hover:text-primary">Review</button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="mt-6 flex items-start gap-3 rounded-xl border border-warning-foreground/20 bg-warning/45 p-4 text-xs leading-5 text-warning-foreground">
          <ShieldCheck className="mt-0.5 size-4 shrink-0" />
          <p>{usesRelate ? "The local Relate engine stores this synthetic case and executes the guided Cypher queries." : "This preview saves the synthetic case in your browser and simulates the guided queries."}</p>
        </div>
      </main>

      <IntakeDialog
        open={intakeOpen}
        onOpenChange={setIntakeOpen}
        onAdd={async (input) => {
          const id = await addObservation(input);
          setSelectedNodeId(id);
          setActiveQuery("timeline");
          setConfirmation(`${id} was added with linked evidence, source, agent run, and proposed claim.`);
        }}
      />
      <ReviewDrawer
        graph={graph}
        claimId={reviewClaimId}
        onClose={() => setReviewClaimId(null)}
        onReview={async (claimId, decision, notes, reviewer) => {
          await reviewClaim(claimId, decision, notes, reviewer);
          setSelectedNodeId(claimId);
          setActiveQuery("contradictions");
          setConfirmation(`${claimId} was ${decision === "approve" ? "approved" : decision === "dispute" ? "marked disputed" : "rejected"}; a new human review was appended.`);
        }}
      />
    </AppShell>
  );
}
