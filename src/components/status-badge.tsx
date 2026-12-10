import type { ReviewStatus } from "@/lib/case-data";

const LABELS: Record<ReviewStatus, string> = {
  reviewed: "Reviewed",
  unreviewed: "Needs review",
  disputed: "Disputed",
  rejected: "Rejected",
};

export function StatusBadge({ status, label }: { status: ReviewStatus | "system"; label?: string }) {
  return <span className={`status-badge status-${status}`}>{label ?? (status === "system" ? "System" : LABELS[status])}</span>;
}
