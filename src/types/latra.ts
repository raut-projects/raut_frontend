export type LatraSubmissionType = "driver" | "vehicle" | "trip" | string;

export interface LatraSubmission {
  id: string | number | null;
  submissionType: LatraSubmissionType;
  entityId: string | number | null;
  status: string | null;
  submittedAt: string | null;
  completedAt: string | null;
  referenceNumber: string | null;
  errorMessage: string | null;
  message: string | null;
  [key: string]: unknown;
}

export interface LatraSubmissionStatsOverall {
  total: number | null;
  successful: number | null;
  failed: number | null;
  [key: string]: unknown;
}

export interface LatraSubmissionStatsByType {
  type: string;
  total: number | null;
  successful: number | null;
  failed: number | null;
  [key: string]: unknown;
}

export interface LatraSubmissionStats {
  periodDays: number | null;
  overall: LatraSubmissionStatsOverall;
  byType: LatraSubmissionStatsByType[];
  [key: string]: unknown;
}
