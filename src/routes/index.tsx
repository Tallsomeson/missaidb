import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check, Database, FileSearch, GitBranch, Network, PackageOpen, ShieldCheck } from "lucide-react";

import { AppShell } from "@/components/app-shell";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MissAI TraceGraph | Evidence you can follow" },
      { name: "description", content: "Connect observations, evidence, sources, AI activity, and human decisions in one portable synthetic case graph." },
      { property: "og:title", content: "MissAI TraceGraph | Evidence you can follow" },
      { property: "og:description", content: "Expose shared origins, contradictions, and review history in Case Aurora." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function GraphPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[620px] animate-rise-in">
      <div className="absolute -inset-5 -z-10 rounded-[2rem] bg-accent/45 blur-2xl" />
      <div className="panel overflow-hidden shadow-float">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <div>
            <span className="data-label">Case Aurora</span>
            <p className="mt-1 text-sm font-semibold">Evidence provenance</p>
          </div>
          <span className="status-badge status-reviewed">Store saved</span>
        </div>
        <div className="graph-canvas relative h-[360px] overflow-hidden sm:h-[400px]">
          <svg className="absolute inset-0 size-full" viewBox="0 0 600 400" fill="none" aria-hidden="true">
            <path d="M300 75V115" className="stroke-primary" strokeWidth="2" />
            <path d="M300 170C300 200 150 190 150 230M300 170C300 200 450 190 450 230" className="stroke-border" strokeWidth="1.5" />
            <path d="M150 280V315M450 280V315" className="stroke-border" strokeWidth="1.5" />
            <path d="M420 350C330 390 240 390 180 350" className="stroke-primary animate-draw-line" strokeWidth="2" strokeDasharray="5 5" />
            <circle cx="300" cy="75" r="4" className="fill-primary" />
            <circle cx="150" cy="230" r="4" className="fill-graph-observation" />
            <circle cx="450" cy="230" r="4" className="fill-graph-observation" />
          </svg>
          <div className="absolute top-[6%] left-1/2 w-44 -translate-x-1/2 rounded-xl border bg-card p-3 shadow-sm">
            <div className="flex items-center gap-2"><span className="size-2 rounded-full bg-graph-case" /><span className="mono text-[10px] font-semibold">CASE AURORA</span></div>
            <p className="mt-1.5 text-[10px] text-muted-foreground">Synthetic demonstration</p>
          </div>
          <div className="absolute top-[34%] left-1/2 w-48 -translate-x-1/2 rounded-xl border-2 border-primary bg-accent p-3 shadow-sm">
            <span className="mono text-[11px] font-semibold">SHARED ORIGIN</span>
            <p className="mt-1.5 text-[10px] leading-4 text-muted-foreground">Two reports resolve to one original source.</p>
          </div>
          <div className="absolute top-[56%] left-[7%] w-40 rounded-xl border bg-card p-3 shadow-sm sm:left-[12%]">
            <div className="flex items-center gap-2"><span className="size-2 rounded-full bg-graph-observation" /><span className="mono text-[10px] font-semibold">O-001</span></div>
            <p className="mt-1.5 text-[10px] text-muted-foreground">Terminal observation</p>
          </div>
          <div className="absolute top-[56%] right-[7%] w-40 rounded-xl border bg-card p-3 shadow-sm sm:right-[12%]">
            <div className="flex items-center gap-2"><span className="size-2 rounded-full bg-graph-observation" /><span className="mono text-[10px] font-semibold">O-004</span></div>
            <p className="mt-1.5 text-[10px] text-muted-foreground">Later repost</p>
          </div>
          <div className="absolute bottom-[3%] left-[7%] rounded-lg bg-success px-3 py-2 mono text-[9px] font-medium text-success-foreground sm:left-[12%]">E-001 · S-001</div>
          <div className="absolute right-[7%] bottom-[3%] rounded-lg bg-warning px-3 py-2 mono text-[9px] font-medium text-warning-foreground sm:right-[12%]">E-004 · S-004</div>
        </div>
        <div className="flex items-start gap-3 border-t bg-muted/40 p-4">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground"><GitBranch className="size-4" /></span>
          <div>
            <p className="text-xs font-semibold">Not independent corroboration</p>
            <p className="mt-1 text-[11px] leading-5 text-muted-foreground">S-004 is connected to S-001 through REPOSTED_FROM.</p>
          </div>
          <span className="ml-auto mono text-[10px] text-primary">02 → 01</span>
        </div>
      </div>
      <div className="panel-flat absolute -right-3 -bottom-6 hidden items-center gap-3 px-4 py-3 shadow-float sm:flex">
        <Database className="size-4 text-primary" />
        <div><p className="data-label">Persistent case</p><p className="mt-1 mono text-[10px]">missai-demo.rl</p></div>
      </div>
    </div>
  );
}

const STEPS = [
  { number: "01", title: "Connect the fragments", description: "Import observations and supporting artifacts without losing their original sources.", icon: FileSearch },
  { number: "02", title: "Expose the relationships", description: "Inspect timelines, shared origins, contradictions, and human review status.", icon: Network },
  { number: "03", title: "Carry the context forward", description: "Save, reopen, export, and inspect the same complete case context.", icon: PackageOpen },
];

function Index() {
  return (
    <AppShell>
      <main>
        <section className="relative overflow-hidden border-b">
          <div className="hero-grid pointer-events-none absolute inset-0" />
          <div className="relative mx-auto grid max-w-[1600px] items-center gap-16 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1fr_0.95fr] lg:px-8 lg:py-28 xl:gap-24">
            <div className="animate-rise-in">
              <span className="eyebrow"><span className="size-1.5 rounded-full bg-primary" />Relate by Neo4j · Hackathon prototype</span>
              <h1 className="mt-7 max-w-3xl text-[clamp(2.9rem,5.2vw,5.6rem)] leading-[0.98] font-semibold tracking-[-0.065em]">
                When every detail matters, <span className="text-primary">context</span> should not get lost.
              </h1>
              <p className="mt-7 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                MissAI TraceGraph connects observations, evidence, sources, AI proposals, and human decisions—so reviewers can see not just what was suggested, but why.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link to="/demo/cases/aurora" className="button-primary">Open the synthetic case<ArrowRight className="size-4" /></Link>
                <Link to="/demo/inspector" className="button-secondary">Inspect the graph<GitBranch className="size-4" /></Link>
              </div>
              <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-[11px] text-muted-foreground">
                <span className="inline-flex items-center gap-1.5"><Check className="size-3.5 text-success-foreground" />No API key</span>
                <span className="inline-flex items-center gap-1.5"><Check className="size-3.5 text-success-foreground" />Deterministic demo</span>
                <span className="inline-flex items-center gap-1.5"><Check className="size-3.5 text-success-foreground" />Human-reviewed claims</span>
              </div>
            </div>
            <GraphPreview />
          </div>
        </section>

        <section className="border-b bg-card">
          <div className="mx-auto grid max-w-[1600px] grid-cols-2 divide-x divide-y px-4 sm:px-6 md:grid-cols-4 md:divide-y-0 lg:px-8">
            {[
              ["04", "Connected observations"],
              ["03", "Originating sources"],
              ["01", "Shared-origin insight"],
              ["100%", "Synthetic data"],
            ].map(([value, label]) => (
              <div key={label} className="px-4 py-6 first:pl-0 md:px-8">
                <p className="mono text-2xl font-medium tracking-[-0.04em] text-primary">{value}</p>
                <p className="mt-2 text-xs text-muted-foreground">{label}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-[1600px] px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="max-w-2xl">
            <span className="eyebrow">One inspectable workflow</span>
            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">From disconnected reports to defensible context.</h2>
            <p className="mt-4 text-sm leading-6 text-muted-foreground sm:text-base">Every answer remains attached to the graph rows that produced it.</p>
          </div>
          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            {STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <article key={step.number} className="panel group p-6 transition-transform duration-300 hover:-translate-y-1 sm:p-8">
                  <div className="flex items-center justify-between">
                    <span className="flex size-11 items-center justify-center rounded-xl bg-accent text-primary"><Icon className="size-5" strokeWidth={1.7} /></span>
                    <span className="mono text-xs text-muted-foreground">/{step.number}</span>
                  </div>
                  <h3 className="mt-8 text-lg font-semibold tracking-[-0.025em]">{step.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">{step.description}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="px-4 pb-20 sm:px-6 lg:px-8">
          <div className="relative mx-auto max-w-[1536px] overflow-hidden rounded-2xl bg-foreground px-6 py-12 text-background sm:px-10 lg:px-16 lg:py-16">
            <div className="hero-grid pointer-events-none absolute inset-0 opacity-10" />
            <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-3xl">
                <span className="eyebrow !text-accent">The graph insight</span>
                <h2 className="mt-4 text-3xl leading-tight font-semibold tracking-[-0.04em] sm:text-4xl">A flat system sees four reports.<br />MissAI shows how they connect.</h2>
                <p className="mt-4 max-w-2xl text-sm leading-6 text-background/70">Follow the evidence path, dispute a claim, and reopen the same context. Nothing depends on a fragile chatbot response.</p>
              </div>
              <Link to="/demo/cases/aurora" className="button-secondary shrink-0 !border-background/20 !bg-background !text-foreground">Explore Case Aurora<ArrowRight className="size-4" /></Link>
            </div>
          </div>
        </section>

        <section className="border-t bg-warning/45">
          <div className="mx-auto flex max-w-[1600px] items-start gap-3 px-4 py-5 text-xs leading-5 text-warning-foreground sm:px-6 lg:px-8">
            <ShieldCheck className="mt-0.5 size-4 shrink-0" />
            <p><strong className="font-semibold">Safety boundary:</strong> Synthetic data only. No facial recognition, public person-tracking, live crawling, movement prediction, or autonomous investigative decisions.</p>
          </div>
        </section>
      </main>
    </AppShell>
  );
}
