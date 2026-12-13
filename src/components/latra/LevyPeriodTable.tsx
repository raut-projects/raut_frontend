"use client";

import { formatLevyCount, formatLevyPeriodLabel, formatLevyTzs } from "@/lib/latraLevies";
import type { LatraLevyPeriodPoint } from "@/types/latra";

export function LevyPeriodTable({
  points,
  isPending,
  isError,
}: {
  points: LatraLevyPeriodPoint[];
  isPending: boolean;
  isError: boolean;
}) {
  const rows = points.slice(-6).reverse();

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card xl:col-span-4">
      <div className="border-b border-slate-200 px-4 py-4 sm:px-5">
        <h3 className="text-sm font-semibold text-slate-900">Period totals</h3>
        <p className="mt-0.5 text-xs text-slate-500">
          Latest periods in the current view.
        </p>
      </div>

      <div className="divide-y divide-slate-100">
        {isPending ? (
          Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="space-y-2 px-4 py-3.5 sm:px-5">
              <div className="h-3 w-24 animate-pulse rounded bg-slate-100" />
              <div className="h-3 w-16 animate-pulse rounded bg-slate-100" />
            </div>
          ))
        ) : isError ? (
          <p className="px-4 py-8 text-center text-xs text-slate-500 sm:px-5">
            Period totals are unavailable.
          </p>
        ) : rows.length === 0 ? (
          <p className="px-4 py-8 text-center text-xs text-slate-500 sm:px-5">
            No periods to show.
          </p>
        ) : (
          rows.map((point, index) => (
            <div
              key={`${point.period}-${index}`}
              className="flex items-start justify-between gap-3 px-4 py-3.5 sm:px-5"
            >
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-slate-800">
                  {formatLevyPeriodLabel(point)}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  {formatLevyCount(point.ridesCount)} ride
                  {point.ridesCount === 1 ? "" : "s"}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-sm font-semibold text-slate-900">
                  {formatLevyTzs(point.totalLevyTzs, "TZS 0")}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  {formatLevyTzs(point.mobileMoneyLevyTzs, "TZS 0")} mobile
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="border-t border-slate-100 px-4 py-3 text-[11px] text-slate-400 sm:px-5">
        Newest period first
      </div>
    </section>
  );
}
