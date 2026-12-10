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

export type LatraLevyPeriod = "day" | "week" | "month";

export type LatraRemittanceStatus =
  | "pending"
  | "paid"
  | "verified"
  | "unknown"
  | string;

export interface LatraLevyOutstanding {
  ridesCount: number;
  totalLevyTzs: number | null;
  mobileMoneyLevyTzs: number | null;
  cashLevyTzs: number | null;
  totalRemittedTzs: number | null;
  outstandingLiabilityTzs: number | null;
  asOfTimestamp: string | null;
  [key: string]: unknown;
}

export interface LatraLevyPeriodPoint {
  period: string;
  label: string;
  startDate: string | null;
  endDate: string | null;
  ridesCount: number;
  totalLevyTzs: number | null;
  mobileMoneyLevyTzs: number | null;
  cashLevyTzs: number | null;
  [key: string]: unknown;
}

export interface LatraLevyByPeriod {
  periods: LatraLevyPeriodPoint[];
  [key: string]: unknown;
}

export interface LatraRemittanceRide {
  rideId: string | number | null;
  completedAt: string | null;
  fareTzs: number | null;
  levyTzs: number | null;
  paymentMethod: string | null;
  [key: string]: unknown;
}

export interface LatraRemittance {
  remittanceId: string | null;
  reference: string | null;
  status: LatraRemittanceStatus;
  periodStart: string | null;
  periodEnd: string | null;
  ridesCount: number;
  totalLevyTzs: number | null;
  mobileMoneyLevyTzs: number | null;
  cashLevyTzs: number | null;
  notes: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  paidAt: string | null;
  paymentReference: string | null;
  paymentMethod: string | null;
  receiptUrl: string | null;
  verifiedAt: string | null;
  [key: string]: unknown;
}

export interface LatraRemittanceDetail extends LatraRemittance {
  rides: LatraRemittanceRide[];
  [key: string]: unknown;
}

export interface LatraRemittanceList {
  remittances: LatraRemittance[];
  total: number;
  [key: string]: unknown;
}

export interface LatraQuarterlyBreakdown {
  key: string | null;
  label: string;
  ridesCount: number;
  totalLevyTzs: number | null;
  mobileMoneyLevyTzs: number | null;
  cashLevyTzs: number | null;
  [key: string]: unknown;
}

export interface LatraLevyQuarterlySummary {
  quarter: number | null;
  quarterLabel: string | null;
  fiscalYear: string | null;
  label: string | null;
  startDate: string | null;
  endDate: string | null;
  ridesCount: number;
  totalLevyTzs: number | null;
  mobileMoneyLevyTzs: number | null;
  cashLevyTzs: number | null;
  byMonth: LatraQuarterlyBreakdown[];
  byMode: LatraQuarterlyBreakdown[];
  [key: string]: unknown;
}

export interface LatraLevyQuarterlyHistory {
  quarters: LatraLevyQuarterlySummary[];
  total: number;
  [key: string]: unknown;
}
