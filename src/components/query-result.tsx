import { X } from "lucide-react";

import type { QueryResult } from "@/lib/case-logic";

function formatCell(value: string | number | null | undefined, column: string) {
  if (value === null || value === undefined || value === "") return "—";
  const text = String(value);
  if (column.toLowerCase().includes("hash") && text.length > 20) return `${text.slice(0, 14)}…`;
  return text;
}

export function QueryResultPanel({ result, onClose }: { result: QueryResult; onClose?: () => void }) {
  return (
    <section className="panel animate-rise-in overflow-hidden" aria-label={`${result.title} results`}>
      <div className="flex flex-col gap-4 border-b p-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <span className="eyebrow">Live graph result</span>
          <h2 className="mt-2 text-lg font-semibold tracking-[-0.025em]">{result.title}</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">{result.summary}</p>
        </div>
        {onClose ? (
          <button type="button" className="icon-button shrink-0" onClick={onClose} aria-label="Close query results">
            <X className="size-4" />
          </button>
        ) : null}
      </div>
      <div className="grid xl:grid-cols-[1.05fr_0.95fr]">
        <div className="scroll-slim overflow-auto p-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="data-label">Raw rows · {result.rows.length}</span>
            <span className="mono text-[10px] text-muted-foreground">$caseId = AURORA</span>
          </div>
          <table className="w-full min-w-[620px] border-collapse text-left">
            <thead>
              <tr className="border-y bg-muted/70">
                {result.columns.map((column) => (
                  <th key={column} className="px-3 py-2.5 font-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {result.rows.map((row, rowIndex) => (
                <tr key={rowIndex} className="border-b last:border-0">
                  {result.columns.map((column) => {
                    const value = row[column];
                    return (
                      <td key={column} className="max-w-[260px] px-3 py-3 font-mono text-[10px] leading-5 text-foreground" title={String(value ?? "")}>
                        <span className="line-clamp-2">{formatCell(value, column)}</span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="border-t p-5 xl:border-l xl:border-t-0">
          <div className="mb-3 flex items-center justify-between">
            <span className="data-label">Cypher · parameterized</span>
            <span className="status-badge status-system">Bounded to 100</span>
          </div>
          <pre className="query-code scroll-slim max-h-[340px] overflow-auto p-4 whitespace-pre-wrap">{result.cypher}</pre>
          <p className="mt-3 text-[11px] leading-5 text-muted-foreground">
            Extraction creates proposed claims. Only the validated review workflow changes their status.
          </p>
        </div>
      </div>
    </section>
  );
}
