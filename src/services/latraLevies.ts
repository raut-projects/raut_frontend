import { API_ROUTES } from "../lib/config";
import type {
  LatraLevyByPeriod,
  LatraLevyOutstanding,
  LatraLevyPeriod,
  LatraLevyQuarterlyHistory,
  LatraLevyQuarterlySummary,
  LatraRemittance,
  LatraRemittanceDetail,
  LatraRemittanceList,
} from "../types/latra";
import { apiGet, apiPost, apiPut, buildQuery } from "./api";
import {
  mapLatraLevyOutstanding,
  mapLatraLevyPeriodPoint,
  mapLatraLevyQuarterlyHistory,
  mapLatraLevyQuarterlySummary,
  mapLatraRemittance,
  mapLatraRemittanceDetail,
} from "./mappers";

const clampLimit = (value: number | undefined, fallback: number) => {
  const limit = Number(value);

  if (!Number.isFinite(limit)) return fallback;

  return Math.min(100, Math.max(1, Math.trunc(limit)));
};

const clampQuarterLimit = (value: number | undefined, fallback: number) => {
  const limit = Number(value);

  if (!Number.isFinite(limit)) return fallback;

  return Math.min(20, Math.max(1, Math.trunc(limit)));
};

const safePeriod = (value: LatraLevyPeriod | undefined): LatraLevyPeriod => {
  if (value === "day" || value === "week" || value === "month") return value;

  return "month";
};

export async function getLatraLevyOutstanding({
  signal,
}: {
  signal?: AbortSignal;
} = {}): Promise<LatraLevyOutstanding> {
  const data = await apiGet(API_ROUTES.latraLevyOutstanding, { signal });

  return mapLatraLevyOutstanding(data);
}

export async function getLatraLevyByPeriod({
  period = "month",
  limit = 12,
  signal,
}: {
  period?: LatraLevyPeriod;
  limit?: number;
  signal?: AbortSignal;
} = {}): Promise<LatraLevyByPeriod> {
  const data = await apiGet(API_ROUTES.latraLevyByPeriod, {
    params: { period: safePeriod(period), limit: clampLimit(limit, 12) },
    signal,
  });
  const rawPeriods = (data?.periods ??
    data?.items ??
    data?.results ??
    []) as unknown[];

  return {
    ...data,
    periods: rawPeriods.map(mapLatraLevyPeriodPoint),
  };
}

export async function getLatraLevyQuarterlyCurrent({
  signal,
}: {
  signal?: AbortSignal;
} = {}): Promise<LatraLevyQuarterlySummary> {
  const data = await apiGet(API_ROUTES.latraLevyQuarterlyCurrent, { signal });
  const candidate =
    data?.summary ?? data?.current ?? data?.quarter ?? data?.data ?? data;

  return mapLatraLevyQuarterlySummary(candidate);
}

export async function getLatraLevyQuarterlyHistory({
  limit = 8,
  signal,
}: {
  limit?: number;
  signal?: AbortSignal;
} = {}): Promise<LatraLevyQuarterlyHistory> {
  const data = await apiGet(API_ROUTES.latraLevyQuarterlyHistory, {
    params: { limit: clampQuarterLimit(limit, 8) },
    signal,
  });

  return mapLatraLevyQuarterlyHistory(data);
}

export async function listLatraRemittances({
  status = "",
  limit = 50,
  signal,
}: {
  status?: string;
  limit?: number;
  signal?: AbortSignal;
} = {}): Promise<LatraRemittanceList> {
  const data = await apiGet(API_ROUTES.latraLevyRemittances, {
    params: {
      status: status && status !== "all" ? status : "",
      limit: clampLimit(limit, 50),
    },
    signal,
  });
  const rawRemittances = (data?.remittances ??
    data?.items ??
    data?.results ??
    []) as unknown[];

  return {
    ...data,
    remittances: rawRemittances.map(mapLatraRemittance),
    total: Number(data?.total ?? rawRemittances.length),
  };
}

export async function getLatraRemittanceDetail(
  remittanceId: string,
  { signal }: { signal?: AbortSignal } = {},
): Promise<LatraRemittanceDetail> {
  const data = await apiGet(
    API_ROUTES.latraLevyRemittanceDetail(remittanceId),
    {
      signal,
    },
  );

  return mapLatraRemittanceDetail(data);
}

export async function createLatraRemittance(
  {
    startDate,
    endDate,
    notes,
  }: {
    startDate: string;
    endDate: string;
    notes?: string;
  },
  { signal }: { signal?: AbortSignal } = {},
): Promise<LatraRemittance | null> {
  const path = `${API_ROUTES.latraLevyRemittance}${buildQuery({
    start_date: startDate,
    end_date: endDate,
    notes,
  })}`;
  const data = await apiPost(path, undefined, { signal });
  const candidate = data?.remittance ?? data?.batch ?? data;
  const remittance = mapLatraRemittance(candidate);

  return remittance.remittanceId ? remittance : null;
}

export async function markLatraRemittancePaid(
  {
    remittanceId,
    paymentReference,
    paymentMethod,
    receiptUrl,
  }: {
    remittanceId: string;
    paymentReference: string;
    paymentMethod: string;
    receiptUrl?: string;
  },
  { signal }: { signal?: AbortSignal } = {},
) {
  const path = `${API_ROUTES.latraLevyRemittancePay(remittanceId)}${buildQuery({
    payment_reference: paymentReference,
    payment_method: paymentMethod,
    receipt_url: receiptUrl,
  })}`;

  return apiPut(path, undefined, { signal });
}

export async function verifyLatraRemittance(
  remittanceId: string,
  { signal }: { signal?: AbortSignal } = {},
) {
  return apiPut(API_ROUTES.latraLevyRemittanceVerify(remittanceId), undefined, {
    signal,
  });
}
