import { Link } from "@tanstack/react-router";
import { ArrowUpRight, GitFork, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";

const NAVIGATION = [
  { to: "/", label: "Overview" },
  { to: "/demo/cases/aurora", label: "Case workspace" },
  { to: "/demo/inspector", label: "Graph inspector" },
  { to: "/demo/handoff", label: "Handoff" },
] as const;

export function Brand() {
  return (
    <Link to="/" className="group inline-flex items-center gap-2.5" aria-label="MissAI TraceGraph home">
      <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-transform group-hover:rotate-3">
        <GitFork className="size-4.5" strokeWidth={1.8} />
      </span>
      <span className="leading-none">
        <span className="block text-[15px] font-bold tracking-[-0.03em]">MissAI</span>
        <span className="mt-1 block font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">TraceGraph</span>
      </span>
    </Link>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b bg-card/95 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-[1600px] items-center justify-between gap-5 px-4 sm:px-6 lg:px-8">
          <Brand />
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            {NAVIGATION.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.to === "/" }}
                className="rounded-lg px-3.5 py-2 text-[13px] font-medium transition-colors"
                activeProps={{ className: "bg-accent text-primary" }}
                inactiveProps={{ className: "text-muted-foreground hover:bg-muted hover:text-foreground" }}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-1.5 text-[11px] font-medium text-muted-foreground xl:inline-flex">
              <ShieldCheck className="size-3.5 text-primary" />
              Synthetic data only
            </span>
            <Link to="/demo/cases/aurora" className="button-primary !min-h-9 !px-3.5 !text-xs">
              Open case
              <ArrowUpRight className="size-3.5" />
            </Link>
          </div>
        </div>
        <nav className="scroll-slim flex gap-1 overflow-x-auto border-t px-4 py-2 lg:hidden" aria-label="Mobile navigation">
          {NAVIGATION.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.to === "/" }}
              className="whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium"
              activeProps={{ className: "bg-accent text-primary" }}
              inactiveProps={{ className: "text-muted-foreground" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>
      {children}
      <footer className="border-t bg-card">
        <div className="mx-auto flex max-w-[1600px] flex-col gap-5 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <div>
            <Brand />
            <p className="mt-3 max-w-md text-xs leading-5 text-muted-foreground">
              Evidence you can follow. Context you can carry. A focused graph-native case workspace for authorized review.
            </p>
          </div>
          <div className="max-w-md border-l-2 border-warning-foreground/40 pl-4 text-xs leading-5 text-muted-foreground">
            <strong className="font-semibold text-foreground">Hackathon prototype.</strong> Synthetic data only. Not an operational missing-person locator or emergency-response service.
          </div>
        </div>
      </footer>
    </div>
  );
}
