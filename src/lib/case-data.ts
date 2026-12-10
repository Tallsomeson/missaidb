export type ReviewStatus = "unreviewed" | "reviewed" | "disputed" | "rejected";

export interface CaseRecord {
  id: string;
  title: string;
  status: string;
  createdAt: string;
  synthetic: true;
}

export interface Observation {
  id: string;
  observedAt: string;
  reportedAt: string;
  description: string;
  reviewStatus: ReviewStatus;
  place: string;
  evidenceId: string;
}

export interface Evidence {
  id: string;
  observationId: string;
  mediaType: string;
  locator: string;
  sha256: string;
  capturedAt: string;
  sourceId: string;
}

export interface Source {
  id: string;
  kind: string;
  locator: string;
  retrievedAt: string;
  repostedFrom?: string;
}

export interface Claim {
  id: string;
  observationId: string;
  text: string;
  status: ReviewStatus;
  proposedAt: string;
  evidenceIds: string[];
  agentRunId: string;
  contradictsIds: string[];
}

export interface AgentRun {
  id: string;
  agentName: string;
  model: string;
  startedAt: string;
  finishedAt: string;
  readEvidenceIds: string[];
  proposedClaimIds: string[];
}

export interface Review {
  id: string;
  claimId: string;
  decision: "approve" | "dispute" | "reject";
  reviewer: string;
  notes: string;
  createdAt: string;
}

export interface CaseGraph {
  case: CaseRecord;
  person: { id: string; label: string };
  observations: Observation[];
  evidence: Evidence[];
  sources: Source[];
  claims: Claim[];
  agentRuns: AgentRun[];
  reviews: Review[];
}

export const SYNTHETIC_CASE: CaseGraph = {
  case: {
    id: "AURORA",
    title: "Case Aurora",
    status: "Open · demonstration",
    createdAt: "2026-11-18T17:45:00Z",
    synthetic: true,
  },
  person: { id: "P-001", label: "Synthetic person A" },
  observations: [
    {
      id: "O-001",
      observedAt: "2026-11-18T18:10:00Z",
      reportedAt: "2026-11-18T18:24:00Z",
      description: "A witness note places the synthetic person near the north terminal entrance.",
      reviewStatus: "reviewed",
      place: "North Terminal",
      evidenceId: "E-001",
    },
    {
      id: "O-002",
      observedAt: "2026-11-18T18:15:00Z",
      reportedAt: "2026-11-18T18:31:00Z",
      description: "A separate report places the same synthetic person at Meridian Market.",
      reviewStatus: "disputed",
      place: "Meridian Market",
      evidenceId: "E-002",
    },
    {
      id: "O-003",
      observedAt: "2026-11-18T19:05:00Z",
      reportedAt: "2026-11-18T19:22:00Z",
      description: "A clinic intake note records a possible later observation.",
      reviewStatus: "unreviewed",
      place: "Harbor Clinic",
      evidenceId: "E-003",
    },
    {
      id: "O-004",
      observedAt: "2026-11-18T19:18:00Z",
      reportedAt: "2026-11-18T19:36:00Z",
      description: "A later repost repeats the terminal account as though it were a new report.",
      reviewStatus: "reviewed",
      place: "North Terminal",
      evidenceId: "E-004",
    },
  ],
  evidence: [
    {
      id: "E-001",
      observationId: "O-001",
      mediaType: "Witness note",
      locator: "synthetic://aurora/terminal-note.txt",
      sha256: "4b75e57e963f50bbee0ae41d72a6efaf4b75e57e963f50bbee0ae41d72a6efaf",
      capturedAt: "2026-11-18T18:24:00Z",
      sourceId: "S-001",
    },
    {
      id: "E-002",
      observationId: "O-002",
      mediaType: "Field report",
      locator: "synthetic://aurora/market-report.txt",
      sha256: "91c0b8d7708bb62df6d1944be78f3da391c0b8d7708bb62df6d1944be78f3da3",
      capturedAt: "2026-11-18T18:31:00Z",
      sourceId: "S-002",
    },
    {
      id: "E-003",
      observationId: "O-003",
      mediaType: "Intake excerpt",
      locator: "synthetic://aurora/clinic-intake.txt",
      sha256: "bc5a1f9e5d804245fb40cb4fa32f91fbbc5a1f9e5d804245fb40cb4fa32f91fb",
      capturedAt: "2026-11-18T19:22:00Z",
      sourceId: "S-003",
    },
    {
      id: "E-004",
      observationId: "O-004",
      mediaType: "Social repost",
      locator: "synthetic://aurora/terminal-repost.txt",
      sha256: "f2db1a0cb7e448c9ba85e612c31dc92ff2db1a0cb7e448c9ba85e612c31dc92f",
      capturedAt: "2026-11-18T19:36:00Z",
      sourceId: "S-004",
    },
  ],
  sources: [
    {
      id: "S-001",
      kind: "Original witness post",
      locator: "synthetic://source/north-terminal-original",
      retrievedAt: "2026-11-18T18:25:00Z",
    },
    {
      id: "S-002",
      kind: "Field team submission",
      locator: "synthetic://source/meridian-market",
      retrievedAt: "2026-11-18T18:32:00Z",
    },
    {
      id: "S-003",
      kind: "Clinic intake record",
      locator: "synthetic://source/harbor-clinic",
      retrievedAt: "2026-11-18T19:23:00Z",
    },
    {
      id: "S-004",
      kind: "Public repost",
      locator: "synthetic://source/reposted-terminal-account",
      retrievedAt: "2026-11-18T19:37:00Z",
      repostedFrom: "S-001",
    },
  ],
  claims: [
    {
      id: "C-001",
      observationId: "O-001",
      text: "O-001 is supported by the terminal witness artifact.",
      status: "reviewed",
      proposedAt: "2026-11-18T19:40:00Z",
      evidenceIds: ["E-001"],
      agentRunId: "AR-001",
      contradictsIds: ["C-002"],
    },
    {
      id: "C-002",
      observationId: "O-002",
      text: "O-002 conflicts with the terminal timeline and needs reviewer attention.",
      status: "disputed",
      proposedAt: "2026-11-18T19:40:02Z",
      evidenceIds: ["E-002"],
      agentRunId: "AR-001",
      contradictsIds: ["C-001"],
    },
    {
      id: "C-003",
      observationId: "O-003",
      text: "O-003 may extend the timeline to Harbor Clinic.",
      status: "unreviewed",
      proposedAt: "2026-11-18T19:40:04Z",
      evidenceIds: ["E-003"],
      agentRunId: "AR-001",
      contradictsIds: [],
    },
    {
      id: "C-004",
      observationId: "O-004",
      text: "O-004 independently corroborates the terminal observation.",
      status: "rejected",
      proposedAt: "2026-11-18T19:40:06Z",
      evidenceIds: ["E-004"],
      agentRunId: "AR-001",
      contradictsIds: [],
    },
  ],
  agentRuns: [
    {
      id: "AR-001",
      agentName: "Intake extractor",
      model: "deterministic-fixtures-v1",
      startedAt: "2026-11-18T19:40:00Z",
      finishedAt: "2026-11-18T19:40:07Z",
      readEvidenceIds: ["E-001", "E-002", "E-003", "E-004"],
      proposedClaimIds: ["C-001", "C-002", "C-003", "C-004"],
    },
  ],
  reviews: [
    {
      id: "R-001",
      claimId: "C-001",
      decision: "approve",
      reviewer: "A. Reviewer",
      notes: "Evidence path matches the synthetic terminal account.",
      createdAt: "2026-11-18T19:45:00Z",
    },
    {
      id: "R-002",
      claimId: "C-002",
      decision: "dispute",
      reviewer: "A. Reviewer",
      notes: "The five-minute interval makes the two locations difficult to reconcile.",
      createdAt: "2026-11-18T19:46:00Z",
    },
    {
      id: "R-003",
      claimId: "C-004",
      decision: "reject",
      reviewer: "A. Reviewer",
      notes: "Rejected as independent corroboration: S-004 reposts S-001.",
      createdAt: "2026-11-18T19:47:00Z",
    },
  ],
};

export function createInitialCase(): CaseGraph {
  return structuredClone(SYNTHETIC_CASE);
}
