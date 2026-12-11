import * as Dialog from "@radix-ui/react-dialog";
import { FilePlus2, Sparkles, X } from "lucide-react";
import { useState, type FormEvent } from "react";

import type { IntakeInput } from "@/lib/case-logic";

export function IntakeDialog({ open, onOpenChange, onAdd }: { open: boolean; onOpenChange: (open: boolean) => void; onAdd: (input: IntakeInput) => Promise<void> }) {
  const [description, setDescription] = useState("A synthetic harbor report describes a later observation near the south pier.");
  const [observedAt, setObservedAt] = useState("2026-11-18T20:00");
  const [place, setPlace] = useState("South Pier");
  const [sourceLocator, setSourceLocator] = useState("synthetic://source/south-pier");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!description.trim() || !place.trim() || !sourceLocator.trim() || !observedAt) {
      setError("Complete every field to create a fully connected observation.");
      return;
    }
    setError("");
    setPending(true);
    try {
      await onAdd({ description, observedAt, place, sourceLocator });
      onOpenChange(false);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not add the observation.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="drawer-backdrop fixed inset-0 z-50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out data-[state=open]:fade-in" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 max-h-[90vh] w-[calc(100%-2rem)] max-w-[560px] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border bg-card shadow-float data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out data-[state=open]:fade-in data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95">
          <div className="flex items-start justify-between border-b p-6">
            <div>
              <span className="eyebrow"><FilePlus2 className="size-3.5" />Synthetic intake</span>
              <Dialog.Title className="mt-3 text-xl font-semibold tracking-[-0.03em]">Add an observation</Dialog.Title>
              <Dialog.Description className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                Deterministic intake creates an observation, artifact, source, agent run, and proposed claim—never an established fact.
              </Dialog.Description>
            </div>
            <Dialog.Close className="icon-button" aria-label="Close intake"><X className="size-4" /></Dialog.Close>
          </div>
          <form onSubmit={submit}>
            <div className="space-y-5 p-6">
              <div className="flex items-start gap-3 rounded-xl bg-info p-3.5 text-xs leading-5 text-info-foreground">
                <Sparkles className="mt-0.5 size-4 shrink-0" />
                No API key or live AI model is used. The demo extractor preserves every proposed relationship for review.
              </div>
              <div>
                <label htmlFor="intake-description" className="data-label mb-2 block">Observation text</label>
                <textarea id="intake-description" value={description} onChange={(event) => setDescription(event.target.value)} rows={3} className="w-full resize-none rounded-lg border bg-card p-3 text-sm leading-6 outline-none focus:border-primary" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="intake-time" className="data-label mb-2 block">Observed at</label>
                  <input id="intake-time" type="datetime-local" value={observedAt} onChange={(event) => setObservedAt(event.target.value)} className="h-11 w-full rounded-lg border bg-card px-3 text-sm outline-none focus:border-primary" />
                </div>
                <div>
                  <label htmlFor="intake-place" className="data-label mb-2 block">Place</label>
                  <input id="intake-place" value={place} onChange={(event) => setPlace(event.target.value)} className="h-11 w-full rounded-lg border bg-card px-3 text-sm outline-none focus:border-primary" />
                </div>
              </div>
              <div>
                <label htmlFor="intake-source" className="data-label mb-2 block">Source locator</label>
                <input id="intake-source" value={sourceLocator} onChange={(event) => setSourceLocator(event.target.value)} className="h-11 w-full rounded-lg border bg-card px-3 font-mono text-xs outline-none focus:border-primary" />
              </div>
              {error ? <p className="text-xs text-destructive">{error}</p> : null}
            </div>
            <div className="flex justify-end gap-3 border-t bg-muted/40 p-5">
              <Dialog.Close type="button" className="button-secondary">Cancel</Dialog.Close>
              <button type="submit" disabled={pending} className="button-primary"><Sparkles className="size-4" />{pending ? "Saving…" : "Add synthetic observation"}</button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
