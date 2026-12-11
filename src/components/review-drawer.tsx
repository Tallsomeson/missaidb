import * as Dialog from "@radix-ui/react-dialog";
import { AlertTriangle, Check, FileCheck2, X } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { StatusBadge } from "@/components/status-badge";
import type { CaseGraph, Review } from "@/lib/case-data";

const DECISIONS: Array<{ value: Review["decision"]; label: string; description: string; icon: typeof Check }> = [
  { value: "approve", label: "Approve", description: "Evidence supports this claim.", icon: Check },
  { value: "dispute", label: "Dispute", description: "A conflict remains unresolved.", icon: AlertTriangle },
  { value: "reject", label: "Reject", description: "The extraction is unsupported.", icon: X },
];

export function ReviewDrawer({
  graph,
  claimId,
  onClose,
  onReview,
}: {
  graph: CaseGraph;
  claimId: string | null;
  onClose: () => void;
  onReview: (claimId: string, decision: Review["decision"], notes: string, reviewer: string) => Promise<void>;
}) {
  const [decision, setDecision] = useState<Review["decision"]>("approve");
  const [notes, setNotes] = useState("");
  const [reviewer, setReviewer] = useState("Demo reviewer");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const claim = graph.claims.find((item) => item.id === claimId);

  useEffect(() => {
    setDecision("approve");
    setNotes("");
    setError("");
  }, [claimId]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!claimId) return;
    if (!notes.trim()) {
      setError("Add a short reason so another reviewer can follow your decision.");
      return;
    }
    setError("");
    setPending(true);
    try {
      await onReview(claimId, decision, notes, reviewer);
      onClose();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not save the review.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog.Root open={claimId !== null} onOpenChange={(open) => { if (!open) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="drawer-backdrop fixed inset-0 z-50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out data-[state=open]:fade-in" />
        <Dialog.Content className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[480px] flex-col border-l bg-card shadow-float duration-300 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right">
          <div className="flex items-start justify-between border-b p-6">
            <div>
              <span className="eyebrow"><FileCheck2 className="size-3.5" />Human review</span>
              <Dialog.Title className="mt-3 text-xl font-semibold tracking-[-0.03em]">Record a decision</Dialog.Title>
              <Dialog.Description className="mt-2 text-sm leading-6 text-muted-foreground">
                Your decision is appended to the graph. It never overwrites the original agent proposal.
              </Dialog.Description>
            </div>
            <Dialog.Close className="icon-button shrink-0" aria-label="Close review drawer"><X className="size-4" /></Dialog.Close>
          </div>

          {claim ? (
            <form onSubmit={submit} className="scroll-slim flex min-h-0 flex-1 flex-col overflow-y-auto">
              <div className="space-y-6 p-6">
                <div className="rounded-xl border bg-muted/50 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="mono text-xs font-semibold">{claim.id} · {claim.observationId}</span>
                    <StatusBadge status={claim.status} />
                  </div>
                  <p className="mt-3 text-sm leading-6">{claim.text}</p>
                  <p className="mt-3 mono text-[10px] text-muted-foreground">Proposed by {claim.agentRunId} · reads {claim.evidenceIds.join(", ")}</p>
                </div>

                <fieldset>
                  <legend className="data-label mb-3">Decision</legend>
                  <div className="space-y-2">
                    {DECISIONS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <label key={item.value} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition-colors ${decision === item.value ? "border-primary bg-accent" : "bg-card hover:bg-muted"}`}>
                          <input type="radio" name="decision" value={item.value} checked={decision === item.value} onChange={() => setDecision(item.value)} className="sr-only" />
                          <span className={`flex size-8 items-center justify-center rounded-lg ${decision === item.value ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}><Icon className="size-4" /></span>
                          <span>
                            <span className="block text-sm font-semibold">{item.label}</span>
                            <span className="mt-0.5 block text-xs text-muted-foreground">{item.description}</span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <div>
                  <label htmlFor="reviewer" className="data-label mb-2 block">Reviewer</label>
                  <input id="reviewer" value={reviewer} onChange={(event) => setReviewer(event.target.value)} className="h-11 w-full rounded-lg border bg-card px-3 text-sm outline-none focus:border-primary" />
                </div>

                <div>
                  <label htmlFor="review-notes" className="data-label mb-2 block">Reason · required</label>
                  <textarea
                    id="review-notes"
                    value={notes}
                    onChange={(event) => { setNotes(event.target.value); setError(""); }}
                    placeholder="Explain what you checked, disputed, or rejected…"
                    rows={4}
                    className="w-full resize-none rounded-lg border bg-card p-3 text-sm leading-6 outline-none placeholder:text-muted-foreground/70 focus:border-primary"
                  />
                  {error ? <p className="mt-2 text-xs text-destructive">{error}</p> : null}
                </div>

                <div>
                  <span className="data-label">Review history</span>
                  <div className="mt-3 space-y-2">
                    {graph.reviews.filter((review) => review.claimId === claim.id).map((review) => (
                      <div key={review.id} className="rounded-lg border p-3">
                        <div className="flex items-center justify-between gap-3">
                          <span className="mono text-[10px] font-semibold">{review.id} · {review.decision}</span>
                          <span className="text-[10px] text-muted-foreground">{review.reviewer}</span>
                        </div>
                        <p className="mt-2 text-xs leading-5 text-muted-foreground">{review.notes}</p>
                      </div>
                    ))}
                    {graph.reviews.filter((review) => review.claimId === claim.id).length === 0 ? (
                      <p className="text-xs text-muted-foreground">No human review has been recorded for this claim yet.</p>
                    ) : null}
                  </div>
                </div>
              </div>
              <div className="sticky bottom-0 mt-auto flex gap-3 border-t bg-card p-5">
                <Dialog.Close type="button" className="button-secondary flex-1">Cancel</Dialog.Close>
                <button type="submit" disabled={pending} className="button-primary flex-[1.4]">{pending ? "Saving…" : "Save review to case"}</button>
              </div>
            </form>
          ) : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
