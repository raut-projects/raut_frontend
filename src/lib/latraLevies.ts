import type {
  LatraLevyPeriod,
  LatraLevyPeriodPoint,
  LatraLevyQuarterlyHistory,
  LatraLevyQuarterlySummary,
  LatraQuarterlyBreakdown,
  LatraRemittance,
  LatraRemittanceStatus,
} from "../types/latra";

const tzsFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 0,
});

const compactFormatter = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "Africa/Dar_es_Salaam",
});

const dateTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Africa/Dar_es_Salaam",
});

export const PERIOD_OPTIONS: { value: LatraLevyPeriod; label: string }[] = [
  { value: "day", label: "Daily" },
  { value: "week", label: "Weekly" },
  { value: "month", label: "Monthly" },
];

export const PERIOD_LIMIT_OPTIONS = [6, 12, 24, 52];

export const QUARTERLY_LIMIT_OPTIONS = [4, 8, 12, 20];

export const REMITTANCE_LIMIT_OPTIONS = [25, 50, 100];

export const STATUS_FILTER_OPTIONS = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "paid", label: "Paid" },
  { value: "verified", label: "Verified" },
];

export const PAYMENT_METHOD_OPTIONS = [
  { value: "bank_transfer", label: "Bank transfer" },
  { value: "mobile_money", label: "Mobile money" },
  { value: "cheque", label: "Cheque" },
  { value: "cash", label: "Cash" },
  { value: "other", label: "Other" },
];

export function formatLevyTzs(value: unknown, fallback = "—") {
  if (value === null || value === undefined || value === "") return fallback;

  const amount = Number(value);

  if (!Number.isFinite(amount)) return fallback;

  return `TZS ${tzsFormatter.format(amount)}`;
}

export function formatLevyCompactTzs(value: unknown) {
  const amount = Number(value);

  if (!Number.isFinite(amount)) return "TZS 0";

  return `TZS ${compactFormatter.format(amount)}`;
}

export function formatLevyCount(value: unknown) {
  const amount = Number(value);

  if (!Number.isFinite(amount)) return "0";

  return tzsFormatter.format(amount);
}

function parseDate(value: string | null | undefined) {
  if (!value) return null;

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatLevyDate(value: string | null | undefined) {
  const date = parseDate(value);

  return date ? dateFormatter.format(date) : "—";
}

export function formatLevyDateTime(value: string | null | undefined) {
  const date = parseDate(value);

  return date ? dateTimeFormatter.format(date) : "—";
}

export function formatLevyPeriodLabel(point: LatraLevyPeriodPoint) {
  const label = point.label.trim();
  const period = point.period.trim();
  const monthMatch = /^(\d{4})-(\d{2})$/.exec(period);
  const dayMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(period);

  if (monthMatch) {
    const date = new Date(Number(monthMatch[1]), Number(monthMatch[2]) - 1, 1);

    return new Intl.DateTimeFormat("en-GB", {
      month: "short",
      year: "numeric",
    }).format(date);
  }

  if (dayMatch) {
    return formatLevyDate(period);
  }

  if (label && label !== period) return label;

  return period || "Unknown period";
}

export function formatLevyPeriodRange(point: LatraLevyPeriodPoint) {
  if (point.startDate && point.endDate) {
    return `${formatLevyDate(point.startDate)} – ${formatLevyDate(point.endDate)}`;
  }

  if (point.startDate) return `From ${formatLevyDate(point.startDate)}`;

  if (point.endDate) return `Until ${formatLevyDate(point.endDate)}`;

  return formatLevyPeriodLabel(point);
}

export interface FiscalQuarter {
  quarter: number;
  fiscalYear: string;
  quarterLabel: string;
  label: string;
  startDate: string;
  endDate: string;
}

/**
 * Resolves the Tanzanian fiscal quarter for a date. The fiscal year runs
 * July–June: Q1 Jul–Sep, Q2 Oct–Dec, Q3 Jan–Mar, Q4 Apr–Jun.
 */
export function fiscalQuarterForDate(now: Date = new Date()): FiscalQuarter {
  const month = now.getMonth();
  const fiscalStartYear =
    month >= 6 ? now.getFullYear() : now.getFullYear() - 1;
  const fiscalYear = `${fiscalStartYear}/${String(
    (fiscalStartYear + 1) % 100,
  ).padStart(2, "0")}`;
  const quarter =
    month >= 6 && month <= 8 ? 1 : month >= 9 ? 2 : month <= 2 ? 3 : 4;
  const startMonth =
    quarter === 1 ? 6 : quarter === 2 ? 9 : quarter === 3 ? 0 : 3;
  const startYear = quarter >= 3 ? fiscalStartYear + 1 : fiscalStartYear;

  return {
    quarter,
    fiscalYear,
    quarterLabel: `Q${quarter}`,
    label: `Q${quarter} · FY ${fiscalYear}`,
    startDate: toDateInputValue(new Date(startYear, startMonth, 1)),
    endDate: toDateInputValue(new Date(startYear, startMonth + 3, 0)),
  };
}

export function formatFiscalQuarterLabel(
  summary:
    | Pick<
        LatraLevyQuarterlySummary,
        "quarter" | "quarterLabel" | "fiscalYear" | "label" | "startDate"
      >
    | null
    | undefined,
) {
  if (!summary) return "—";

  const explicit = summary.label?.trim();

  if (explicit) return explicit;

  const quarter =
    summary.quarterLabel?.trim() ||
    (summary.quarter ? `Q${summary.quarter}` : "");
  const fiscalYear = summary.fiscalYear?.trim();

  if (quarter && fiscalYear) return `${quarter} · FY ${fiscalYear}`;
  if (quarter) return quarter;
  if (fiscalYear) return `FY ${fiscalYear}`;
  if (summary.startDate) {
    const parsed = parseDate(summary.startDate);

    if (parsed) return fiscalQuarterForDate(parsed).label;
  }

  return "Current quarter";
}

export function formatQuarterRange(
  summary:
    | Pick<LatraLevyQuarterlySummary, "startDate" | "endDate" | "label">
    | null
    | undefined,
) {
  if (summary?.startDate && summary?.endDate) {
    return `${formatLevyDate(summary.startDate)} – ${formatLevyDate(summary.endDate)}`;
  }

  if (summary?.startDate) return `From ${formatLevyDate(summary.startDate)}`;
  if (summary?.endDate) return `Until ${formatLevyDate(summary.endDate)}`;

  return "—";
}

export function emptyLatraQuarterlyBreakdown(): LatraQuarterlyBreakdown {
  return {
    key: null,
    label: "—",
    ridesCount: 0,
    totalLevyTzs: 0,
    mobileMoneyLevyTzs: 0,
    cashLevyTzs: 0,
  };
}

export function emptyLatraLevyQuarterlySummary(
  now: Date = new Date(),
): LatraLevyQuarterlySummary {
  const current = fiscalQuarterForDate(now);

  return {
    quarter: current.quarter,
    quarterLabel: current.quarterLabel,
    fiscalYear: current.fiscalYear,
    label: current.label,
    startDate: current.startDate,
    endDate: current.endDate,
    ridesCount: 0,
    totalLevyTzs: 0,
    mobileMoneyLevyTzs: 0,
    cashLevyTzs: 0,
    byMonth: [],
    byMode: [],
  };
}

export function emptyLatraLevyQuarterlyHistory(): LatraLevyQuarterlyHistory {
  return { quarters: [], total: 0 };
}

export function remittanceStatusLabel(status: LatraRemittanceStatus) {
  switch (String(status).toLowerCase()) {
    case "pending":
      return "Pending";
    case "paid":
      return "Paid";
    case "verified":
      return "Verified";
    default:
      return "Unknown";
  }
}

export function remittanceStatusClass(status: LatraRemittanceStatus) {
  switch (String(status).toLowerCase()) {
    case "pending":
      return "bg-amber-50 text-amber-700 ring-amber-600/20";
    case "paid":
      return "bg-sky-50 text-sky-700 ring-sky-600/20";
    case "verified":
      return "bg-emerald-50 text-emerald-700 ring-emerald-600/20";
    default:
      return "bg-slate-50 text-slate-600 ring-slate-500/20";
  }
}

export function paymentMethodLabel(value: string | null | undefined) {
  const method = String(value ?? "").toLowerCase();

  return (
    PAYMENT_METHOD_OPTIONS.find((option) => option.value === method)?.label ??
    (method ? method.replace(/_/g, " ") : "—")
  );
}

export function levyRemittanceProgress(
  totalRemitted: unknown,
  totalLevy: unknown,
) {
  const remitted = Number(totalRemitted);
  const total = Number(totalLevy);

  if (!Number.isFinite(remitted) || !Number.isFinite(total) || total <= 0) {
    return null;
  }

  return Math.min(100, Math.max(0, Math.round((remitted / total) * 100)));
}

export function toDateInputValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function currentMonthRange(now = new Date()) {
  return {
    start: toDateInputValue(new Date(now.getFullYear(), now.getMonth(), 1)),
    end: toDateInputValue(now),
  };
}

export function previousMonthRange(now = new Date()) {
  return {
    start: toDateInputValue(new Date(now.getFullYear(), now.getMonth() - 1, 1)),
    end: toDateInputValue(new Date(now.getFullYear(), now.getMonth(), 0)),
  };
}

export function lastDaysRange(days = 30, now = new Date()) {
  const start = new Date(now);
  start.setDate(start.getDate() - (days - 1));

  return { start: toDateInputValue(start), end: toDateInputValue(now) };
}

export function remittanceRangePresets(now = new Date()) {
  const thisMonth = currentMonthRange(now);
  const lastMonth = previousMonthRange(now);
  const lastThirtyDays = lastDaysRange(30, now);

  return [
    { label: "This month", start: thisMonth.start, end: thisMonth.end },
    { label: "Last month", start: lastMonth.start, end: lastMonth.end },
    {
      label: "Last 30 days",
      start: lastThirtyDays.start,
      end: lastThirtyDays.end,
    },
  ];
}

const csvCell = (value: unknown) => {
  const text = value === null || value === undefined ? "" : String(value);

  return `"${text.replace(/"/g, '""')}"`;
};

export function buildRemittancesCsv(remittances: LatraRemittance[]) {
  const header = [
    "Remittance ID",
    "Reference",
    "Status",
    "Period start",
    "Period end",
    "Rides",
    "Total levy TZS",
    "Mobile money levy TZS",
    "Cash levy TZS",
    "Payment reference",
    "Payment method",
    "Created at",
    "Paid at",
    "Verified at",
  ];
  const rows = remittances.map((remittance) => [
    remittance.remittanceId ?? "",
    remittance.reference ?? "",
    remittanceStatusLabel(remittance.status),
    remittance.periodStart ?? "",
    remittance.periodEnd ?? "",
    remittance.ridesCount,
    remittance.totalLevyTzs ?? "",
    remittance.mobileMoneyLevyTzs ?? "",
    remittance.cashLevyTzs ?? "",
    remittance.paymentReference ?? "",
    paymentMethodLabel(remittance.paymentMethod),
    remittance.createdAt ?? "",
    remittance.paidAt ?? "",
    remittance.verifiedAt ?? "",
  ]);

  return [header, ...rows]
    .map((row) => row.map((cell) => csvCell(cell)).join(","))
    .join("\n");
}
