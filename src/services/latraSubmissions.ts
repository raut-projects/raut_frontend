import { API_ROUTES } from "../lib/config";
import { apiGet } from "./api";
import { mapLatraSubmission } from "./mappers";
import type {
  LatraSubmission,
  LatraSubmissionStats,
  LatraSubmissionType,
} from "../types";

export type LatraSubmissionListParams = {
  submissionType?: LatraSubmissionType | "";
  vehicleType?: string;
  signal?: AbortSignal;
};

export type LatraSubmissionStatsParams = {
  days?: number;
  vehicleType?: string;
  signal?: AbortSignal;
};

export async function listLatraSubmissions({
  submissionType = "",
  vehicleType = "",
  signal,
}: LatraSubmissionListParams = {}) {
  const params: Record<string, string | number> = {};
  if (submissionType && submissionType !== "all") {
    params.submission_type = submissionType;
  }
  if (vehicleType && vehicleType !== "all") params.vehicle_type = vehicleType;

  const data = await apiGet(API_ROUTES.latraSubmissions, { params, signal });
  const rawSubmissions = (data?.submissions ?? data?.items ?? []) as unknown[];

  return {
    submissions: rawSubmissions.map(mapLatraSubmission),
    total: Number(data?.total ?? rawSubmissions.length),
  };
}

export async function getLatraSubmissionStats({
  days = 30,
  vehicleType = "",
  signal,
}: LatraSubmissionStatsParams = {}) {
  const safeDays = Math.min(365, Math.max(1, Number(days) || 30));
  const data = await apiGet(API_ROUTES.latraSubmissionStats, {
    params: {
      days: safeDays,
      ...(vehicleType && vehicleType !== "all"
        ? { vehicle_type: vehicleType }
        : {}),
    },
    signal,
  });

  const overallSource = (data?.overall ?? {}) as Record<string, unknown>;
  const byTypeSource = (data?.by_type ?? data?.byType ?? []) as unknown[];

  return {
    periodDays: Number(data?.period_days ?? data?.periodDays ?? safeDays),
    overall: {
      ...overallSource,
      total: (overallSource.total ?? null) as number | null,
      successful: (overallSource.successful ?? null) as number | null,
      failed: (overallSource.failed ?? null) as number | null,
    },
    byType: byTypeSource.map((item) => {
      const source = (item ?? {}) as Record<string, unknown>;
      return {
        ...source,
        type: String(source.type ?? source.submission_type ?? "unknown"),
        total: (source.total ?? null) as number | null,
        successful: (source.successful ?? null) as number | null,
        failed: (source.failed ?? null) as number | null,
      };
    }),
  } satisfies LatraSubmissionStats;
}
