"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  formatFiscalQuarterLabel,
  formatLevyCount,
  formatLevyTzs,
  formatQuarterRange,
  QUARTERLY_LIMIT_OPTIONS,
} from "@/lib/latraLevies";
import type { LatraLevyQuarterlySummary } from "@/types/latra";

const selectClass =
  "h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100";

function timestamp(summary: LatraLevyQuarterlySummary) {
  if (!summary.startDate) return 0;

  const date = new Date(summary.startDate);

  return Number.isNaN(date.getTime()) ? 0 : date.getTime();
}

export function QuarterlyHistoryTable({
  quarters,
  limit,
  onLimitChange,
  isPending,
}: {
  quarters: LatraLevyQuarterlySummary[];
  limit: number;
  onLimitChange: (limit: number) => void;
  isPending: boolean;
}) {
  const rows = [...quarters].sort((a, b) => timestamp(b) - timestamp(a));

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
      <div className="flex flex-col gap-3 border-b border-slate-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Quarterly history
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Fiscal quarter totals (July–June).
          </p>
        </div>

        <label className="flex items-center gap-2 text-xs text-slate-500">
          <span>Quarters</span>
          <select
            value={limit}
            onChange={(event) => onLimitChange(Number(event.target.value))}
            aria-label="Number of quarters"
            className={selectClass}
          >
            {QUARTERLY_LIMIT_OPTIONS.map((value) => (
              <option key={value} value={value}>
                {value} quarters
              </option>
            ))}
          </select>
        </label>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Quarter</TableHead>
            <TableHead>Period</TableHead>
            <TableHead className="text-right">Rides</TableHead>
            <TableHead className="text-right">Total levy</TableHead>
            <TableHead className="text-right">Mobile money</TableHead>
            <TableHead className="text-right">Cash</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isPending && rows.length === 0 ? (
            Array.from({ length: 4 }, (_, index) => (
              <TableRow key={index}>
                <TableCell colSpan={6}>
                  <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
                </TableCell>
              </TableRow>
            ))
          ) : rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="py-10 text-center text-sm text-slate-500">
                No quarterly history available yet.
              </TableCell>
            </TableRow>
          ) : (
            rows.map((quarter, index) => (
              <TableRow key={`${quarter.label ?? quarter.startDate ?? "quarter"}-${index}`}>
                <TableCell className="font-medium text-slate-900">
                  {formatFiscalQuarterLabel(quarter)}
                </TableCell>
                <TableCell className="whitespace-nowrap text-slate-600">
                  {formatQuarterRange(quarter)}
                </TableCell>
                <TableCell className="text-right text-slate-700">
                  {formatLevyCount(quarter.ridesCount)}
                </TableCell>
                <TableCell className="text-right font-semibold text-slate-900">
                  {formatLevyTzs(quarter.totalLevyTzs, "TZS 0")}
                </TableCell>
                <TableCell className="text-right text-slate-700">
                  {formatLevyTzs(quarter.mobileMoneyLevyTzs, "TZS 0")}
                </TableCell>
                <TableCell className="text-right text-slate-700">
                  {formatLevyTzs(quarter.cashLevyTzs, "TZS 0")}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </section>
  );
}
