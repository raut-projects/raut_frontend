"use client";

import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3 } from "lucide-react";
import { ChartSkeleton } from "@/components/analytics/AnalyticsCard";
import { ChartTooltip } from "@/components/analytics/ChartTooltip";
import { QueryError } from "@/components/queryStates";
import {
  axisProps,
  chartColors,
  chartMargin,
  gridProps,
} from "@/lib/chartTheme";
import {
  formatLevyCompactTzs,
  formatLevyCount,
  formatLevyPeriodLabel,
  formatLevyTzs,
  PERIOD_LIMIT_OPTIONS,
  PERIOD_OPTIONS,
} from "@/lib/latraLevies";
import { cn } from "cn";
import type { LatraLevyByPeriod, LatraLevyPeriod } from "@/types/latra";

const selectClass =
  "h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100";

function Stat({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div>
      <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <p className="mt-1 text-sm font-semibold text-slate-900">{value}</p>
      {hint ? <p className="mt-0.5 text-[11px] text-slate-400">{hint}</p> : null}
    </div>
  );
}

export function LevyByPeriodChart({
  data,
  isPending,
  isError,
  error,
  onRetry,
  period,
  onPeriodChange,
  limit,
  onLimitChange,
}: {
  data?: LatraLevyByPeriod;
  isPending: boolean;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
  period: LatraLevyPeriod;
  onPeriodChange: (period: LatraLevyPeriod) => void;
  limit: number;
  onLimitChange: (limit: number) => void;
}) {
  const points = data?.periods ?? [];
  const chartData = points.map((point) => ({
    ...point,
    chartLabel: formatLevyPeriodLabel(point),
  }));
  const latest = points[points.length - 1];
  const empty = !isPending && !isError && points.length === 0;

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
      <div className="flex flex-col gap-4 border-b border-slate-200 px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Levy by period</h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Accrued levy split by payment channel.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5"
            aria-label="Levy period"
          >
            {PERIOD_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={period === option.value}
                onClick={() => onPeriodChange(option.value)}
                className={cn(
                  "rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1",
                  period === option.value
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-700",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-500">
            <span className="sr-only">Number of periods</span>
            <select
              value={limit}
              onChange={(event) => onLimitChange(Number(event.target.value))}
              aria-label="Number of periods"
              className={selectClass}
            >
              {PERIOD_LIMIT_OPTIONS.map((value) => (
                <option key={value} value={value}>
                  {value} periods
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="p-4 sm:p-6">
        {isPending ? (
          <ChartSkeleton height={280} />
        ) : isError ? (
          <QueryError error={error} onRetry={onRetry} />
        ) : empty ? (
          <div
            className="flex h-[280px] flex-col items-center justify-center gap-2 text-center"
            role="status"
          >
            <BarChart3
              className="size-6 text-slate-300"
              strokeWidth={1.8}
              aria-hidden="true"
            />
            <p className="text-sm font-medium text-slate-600">
              No levy activity yet.
            </p>
            <p className="max-w-sm text-xs text-slate-400">
              Completed rides in the selected range will appear here once levy
              is calculated.
            </p>
          </div>
        ) : (
          <div
            role="img"
            aria-label="Levy accrued per period, split between mobile money and cash"
          >
            <ResponsiveContainer width="100%" height={280}>
              <ComposedChart data={chartData} margin={chartMargin}>
                <CartesianGrid {...gridProps} />
                <XAxis
                  dataKey="chartLabel"
                  {...axisProps}
                  minTickGap={18}
                  interval="preserveStartEnd"
                />
                <YAxis
                  {...axisProps}
                  width={64}
                  tickFormatter={formatLevyCompactTzs}
                />
                <Tooltip
                  content={
                    <ChartTooltip
                      formatter={(value) => formatLevyTzs(value, "TZS 0")}
                    />
                  }
                  cursor={{ fill: "rgba(15, 23, 42, 0.035)" }}
                />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: 11, color: chartColors.slate500 }}
                />
                <Bar
                  dataKey="mobileMoneyLevyTzs"
                  name="Mobile money"
                  stackId="levy"
                  fill={chartColors.indigo}
                  radius={[3, 3, 0, 0]}
                  maxBarSize={38}
                />
                <Bar
                  dataKey="cashLevyTzs"
                  name="Cash"
                  stackId="levy"
                  fill={chartColors.sky}
                  radius={[3, 3, 0, 0]}
                  maxBarSize={38}
                />
                <Line
                  dataKey="totalLevyTzs"
                  name="Total levy"
                  type="monotone"
                  stroke={chartColors.slate900}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, strokeWidth: 0 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 border-t border-slate-100 px-4 py-4 sm:grid-cols-4 sm:px-6">
        <Stat
          label="Latest total"
          value={formatLevyTzs(latest?.totalLevyTzs, "TZS 0")}
          hint={latest ? formatLevyPeriodLabel(latest) : undefined}
        />
        <Stat
          label="Mobile money"
          value={formatLevyTzs(latest?.mobileMoneyLevyTzs, "TZS 0")}
        />
        <Stat
          label="Cash"
          value={formatLevyTzs(latest?.cashLevyTzs, "TZS 0")}
        />
        <Stat
          label="Rides"
          value={formatLevyCount(latest?.ridesCount)}
          hint={`${points.length} period${points.length === 1 ? "" : "s"}`}
        />
      </div>
    </section>
  );
}
