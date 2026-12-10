import { useMemo, useState } from "react";
import { GitBranch, ScanSearch } from "lucide-react";

import type { CaseGraph } from "@/lib/case-data";

interface GraphNodeData {
  id: string;
  label: string;
  sublabel: string;
  x: number;
  y: number;
  kind: "case" | "observation" | "evidence" | "source" | "claim" | "review" | "agent";
}

interface GraphEdge {
  from: string;
  to: string;
  dashed?: boolean;
}

const NODE_WIDTH = 142;
const NODE_HEIGHT = 62;

function shortText(value: string, length = 20) {
  return value.length > length ? `${value.slice(0, length - 1)}…` : value;
}

const NODE_COLOR_CLASSES: Record<GraphNodeData["kind"], string> = {
  case: "fill-graph-case",
  observation: "fill-graph-observation",
  evidence: "fill-graph-evidence",
  source: "fill-graph-source",
  claim: "fill-graph-claim",
  review: "fill-graph-review",
  agent: "fill-graph-case",
};

function Node({ node, selected, onSelect }: { node: GraphNodeData; selected: boolean; onSelect: (id: string) => void }) {
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={`${node.kind} ${node.label}: ${node.sublabel}`}
      className="cursor-pointer outline-none"
      onClick={() => onSelect(node.id)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect(node.id);
        }
      }}
    >
      <title>{`${node.kind} · ${node.label} · ${node.sublabel}`}</title>
      <rect
        x={node.x - NODE_WIDTH / 2}
        y={node.y - NODE_HEIGHT / 2}
        width={NODE_WIDTH}
        height={NODE_HEIGHT}
        rx="12"
        className={selected ? "fill-accent stroke-primary" : "fill-card stroke-border"}
        strokeWidth={selected ? 2 : 1}
      />
      <circle cx={node.x - NODE_WIDTH / 2 + 15} cy={node.y - 10} r="4" className={NODE_COLOR_CLASSES[node.kind]} />
      <text x={node.x - NODE_WIDTH / 2 + 26} y={node.y - 6} className="fill-foreground font-mono text-[11px] font-semibold">
        {node.label}
      </text>
      <text x={node.x - NODE_WIDTH / 2 + 14} y={node.y + 15} className="fill-muted-foreground font-sans text-[9px]">
        {shortText(node.sublabel)}
      </text>
    </g>
  );
}

function edgePath(nodes: GraphNodeData[], fromId: string, toId: string) {
  const from = nodes.find((node) => node.id === fromId);
  const to = nodes.find((node) => node.id === toId);
  if (!from || !to) return "";
  if (from.y === to.y) {
    return `M ${from.x} ${from.y + NODE_HEIGHT / 2} C ${from.x} ${from.y + 105}, ${to.x} ${to.y + 105}, ${to.x} ${to.y + NODE_HEIGHT / 2}`;
  }
  const startY = from.y + NODE_HEIGHT / 2;
  const endY = to.y - NODE_HEIGHT / 2;
  const midpoint = (startY + endY) / 2;
  return `M ${from.x} ${startY} C ${from.x} ${midpoint}, ${to.x} ${midpoint}, ${to.x} ${endY}`;
}

function isEdgeActive(edge: GraphEdge, selectedId: string | undefined) {
  return Boolean(selectedId && (edge.from === selectedId || edge.to === selectedId));
}

export function CaseGraphView({ graph, selectedId, onSelect }: { graph: CaseGraph; selectedId?: string; onSelect: (id: string) => void }) {
  const [mode, setMode] = useState<"evidence" | "review">("evidence");

  const { nodes, edges } = useMemo(() => {
    if (mode === "evidence") {
      const observations = [...graph.observations].sort((a, b) => a.observedAt.localeCompare(b.observedAt));
      const spacing = observations.length > 1 ? 820 / (observations.length - 1) : 0;
      const nextNodes: GraphNodeData[] = [{ id: "AURORA", label: "CASE AURORA", sublabel: "Synthetic case", x: 500, y: 58, kind: "case" }];
      const nextEdges: GraphEdge[] = [];
      observations.forEach((observation, index) => {
        const x = observations.length === 1 ? 500 : 90 + index * spacing;
        const evidence = graph.evidence.find((item) => item.id === observation.evidenceId);
        const source = graph.sources.find((item) => item.id === evidence?.sourceId);
        nextNodes.push(
          { id: observation.id, label: observation.id, sublabel: observation.place, x, y: 190, kind: "observation" },
          { id: observation.evidenceId, label: observation.evidenceId, sublabel: evidence?.mediaType ?? "Evidence", x, y: 335, kind: "evidence" },
        );
        nextEdges.push({ from: "AURORA", to: observation.id }, { from: observation.id, to: observation.evidenceId });
        if (source && evidence) {
          nextNodes.push({ id: source.id, label: source.id, sublabel: source.kind, x, y: 480, kind: "source" });
          nextEdges.push({ from: evidence.id, to: source.id });
          if (source.repostedFrom) nextEdges.push({ from: source.id, to: source.repostedFrom, dashed: true });
        }
      });
      return { nodes: nextNodes, edges: nextEdges };
    }

    const spacing = graph.claims.length > 1 ? 760 / (graph.claims.length - 1) : 0;
    const nextNodes: GraphNodeData[] = graph.agentRuns.map((run, index) => ({
      id: run.id,
      label: run.id,
      sublabel: run.model,
      x: 180 + index * 220,
      y: 80,
      kind: "agent" as const,
    }));
    const nextEdges: GraphEdge[] = [];
    graph.claims.forEach((claim, index) => {
      const x = graph.claims.length === 1 ? 500 : 120 + index * spacing;
      nextNodes.push({ id: claim.id, label: claim.id, sublabel: `${claim.observationId} · ${claim.status}`, x, y: 270, kind: "claim" });
      nextEdges.push({ from: claim.agentRunId, to: claim.id });
      claim.contradictsIds.forEach((target) => nextEdges.push({ from: claim.id, to: target, dashed: true }));
    });
    graph.reviews.forEach((review) => {
      const claimIndex = graph.claims.findIndex((claim) => claim.id === review.claimId);
      const x = graph.claims.length === 1 ? 500 : 120 + Math.max(0, claimIndex) * spacing;
      const duplicateCount = graph.reviews.filter((item) => item.claimId === review.claimId).findIndex((item) => item.id === review.id);
      nextNodes.push({ id: review.id, label: review.id, sublabel: `${review.decision} · ${review.reviewer}`, x: x + duplicateCount * 26, y: 475, kind: "review" });
      nextEdges.push({ from: review.id, to: review.claimId });
    });
    return { nodes: nextNodes, edges: nextEdges };
  }, [graph, mode]);

  return (
    <section className="panel overflow-hidden">
      <div className="flex flex-col gap-4 border-b p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <GitBranch className="size-4 text-primary" />
            <h2 className="text-sm font-semibold">Relationship graph</h2>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">Select any node to inspect its connected context.</p>
        </div>
        <div className="flex w-fit rounded-lg bg-muted p-1" role="group" aria-label="Graph layer">
          {(["evidence", "review"] as const).map((item) => (
            <button
              type="button"
              key={item}
              onClick={() => setMode(item)}
              className={`rounded-md px-3 py-1.5 text-[11px] font-medium capitalize transition-colors ${mode === item ? "bg-card text-primary shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
              aria-pressed={mode === item}
            >
              {item === "evidence" ? "Evidence paths" : "Review trail"}
            </button>
          ))}
        </div>
      </div>
      <div className="graph-canvas scroll-slim overflow-x-auto p-3 sm:p-5">
        <svg viewBox="0 0 1000 560" className="h-auto min-w-[760px]" role="img" aria-label={`Interactive ${mode} relationship graph`}>
          {edges.map((edge, index) => {
            const active = isEdgeActive(edge, selectedId);
            return (
              <path
                key={`${edge.from}-${edge.to}-${index}`}
                d={edgePath(nodes, edge.from, edge.to)}
                fill="none"
                className={active ? "stroke-primary" : "stroke-border"}
                strokeWidth={active ? 2.5 : 1.25}
                strokeDasharray={edge.dashed ? "6 5" : undefined}
                opacity={active ? 1 : 0.8}
              />
            );
          })}
          {nodes.map((node) => (
            <Node key={node.id} node={node} selected={selectedId === node.id} onSelect={onSelect} />
          ))}
        </svg>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-3">
        <div className="flex flex-wrap gap-x-4 gap-y-2">
          {mode === "evidence" ? (
            <>
              <span className="inline-flex items-center gap-1.5 text-[10px] text-muted-foreground"><i className="size-2 rounded-full bg-graph-observation" />Observation</span>
              <span className="inline-flex items-center gap-1.5 text-[10px] text-muted-foreground"><i className="size-2 rounded-full bg-graph-evidence" />Evidence</span>
              <span className="inline-flex items-center gap-1.5 text-[10px] text-muted-foreground"><i className="size-2 rounded-full bg-graph-source" />Source</span>
            </>
          ) : (
            <>
              <span className="inline-flex items-center gap-1.5 text-[10px] text-muted-foreground"><i className="size-2 rounded-full bg-graph-case" />AgentRun</span>
              <span className="inline-flex items-center gap-1.5 text-[10px] text-muted-foreground"><i className="size-2 rounded-full bg-graph-claim" />Claim</span>
              <span className="inline-flex items-center gap-1.5 text-[10px] text-muted-foreground"><i className="size-2 rounded-full bg-graph-review" />Review</span>
            </>
          )}
        </div>
        <span className="inline-flex items-center gap-1.5 mono text-[9px] uppercase tracking-wider text-muted-foreground"><ScanSearch className="size-3" />Click to trace</span>
      </div>
    </section>
  );
}
