"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { QuarterlyHistoryTable } from "@/components/latra/quarterly/QuarterlyHistoryTable";
import { Button } from "@/components/ui/button";
import {
  useLatraLevyQuarterlyCurrent,
  useLatraLevyQuarterlyHistory,
} from "@/hooks/useLatraLevies";
import {
  emptyLatraLevyQuarterlyHistory,
  emptyLatraLevyQuarterlySummary,
} from "@/lib/latraLevies";
import { CalendarRange, Landmark } from "lucide-react";
import {
  formatFiscalQuarterLabel,
  formatLevyCompactTzs,
  formatLevyCount,
  formatLevyTzs,
  formatQuarterRange,
} from "@/lib/latraLevies";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  ComposedChart,
  Legend,
  Line,
} from "recharts";
import { BarChart3 } from "lucide-react";
import { ChartTooltip } from "@/components/analytics/ChartTooltip";
import {
  axisProps,
  chartColors,
  chartMargin,
  gridProps,
} from "@/lib/chartTheme";
import type {
  LatraLevyQuarterlySummary,
  LatraQuarterlyBreakdown,
} from "@/types/latra";

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
      <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
        { label }
      </dt>
      <dd className="mt-1 text-sm font-semibold text-slate-900">{ value }</dd>
    </div>
  );
}

function timestamp(summary: LatraLevyQuarterlySummary) {
  if (!summary.startDate) return 0;

  const date = new Date(summary.startDate);

  return Number.isNaN(date.getTime()) ? 0 : date.getTime();
}

function EmptyPanel({ message }: { message: string }) {
  return (
    <div className="flex h-55 flex-col items-center justify-center gap-2 text-center">
      <BarChart3
        className="size-6 text-slate-300"
        strokeWidth={ 1.8 }
        aria-hidden="true"
      />
      <p className="max-w-xs text-xs text-slate-400">{ message }</p>
    </div>
  );
}

function ModeList({ modes }: { modes: LatraQuarterlyBreakdown[] }) {
  if (modes.length === 0) {
    return <EmptyPanel message="Payment-mode breakdown is not available yet." />;
  }

  const max = Math.max(
    ...modes.map((mode) => Math.max(Number(mode.totalLevyTzs ?? 0), 0)),
    1,
  );

  return (
    <ul className="space-y-3">
      { modes.map((mode, index) => {
        const total = Number(mode.totalLevyTzs ?? 0);
        const width = Math.min(100, Math.max(0, (total / max) * 100));

        return (
          <li key={ `${mode.key ?? mode.label}-${index}` }>
            <div className="flex items-center justify-between gap-3 text-xs">
              <span className="min-w-0 truncate font-medium text-slate-700">
                { mode.label }
              </span>
              <span className="shrink-0 font-semibold text-slate-900">
                { formatLevyTzs(mode.totalLevyTzs, "TZS 0") }
              </span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-slate-900"
                style={ { width: `${width}%` } }
              />
            </div>
            <p className="mt-1 text-[11px] text-slate-400">
              { formatLevyCount(mode.ridesCount) } ride
              { mode.ridesCount === 1 ? "" : "s" }
            </p>
          </li>
        );
      }) }
    </ul>
  );
}

export default function QuarterlyLevyPage() {
  const [limit, setLimit] = useState(8);
  const current = useLatraLevyQuarterlyCurrent();
  const history = useLatraLevyQuarterlyHistory({ limit });

  const summary = current.data ?? emptyLatraLevyQuarterlySummary();
  const historyData = history.data ?? emptyLatraLevyQuarterlyHistory();
  const quarters = historyData.quarters ?? [];
  const unavailable = current.isError || history.isError;

  const refresh = () => {
    current.refetch();
    history.refetch();
  };

  const months = summary.byMonth.map((month, index) => ({
    ...month,
    chartLabel: month.label || `Month ${index + 1}`,
  }));

  const chartData = [...quarters]
    .sort((a, b) => timestamp(a) - timestamp(b))
    .map((quarter) => ({
      ...quarter,
      chartLabel: formatFiscalQuarterLabel(quarter),
    }));

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div className="space-y-2">
          <Link
            href="/latra/levies"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to levies
          </Link>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Quarterly LATRA levy
          </h2>
          <p className="text-sm text-slate-500">
            Fiscal quarter levy summary and history (Tanzania fiscal year runs
            July–June).
          </p>
        </div>

        <Button type="button" variant="outline" onClick={ refresh }>
          <RefreshCw className="size-4" aria-hidden="true" />
          Refresh
        </Button>
      </div>

      { unavailable ? (
        <div
          role="status"
          className="flex flex-col gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 sm:flex-row sm:items-center sm:justify-between"
        >
          <p>
            Quarterly levy data is unavailable right now. Showing zeroed
            placeholders until the service responds.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={ refresh }
            className="shrink-0 border-amber-300 bg-transparent text-amber-800 hover:bg-amber-100 hover:text-amber-900"
          >
            <RefreshCw className="size-3.5" aria-hidden="true" />
            Retry
          </Button>
        </div>
      ) : null }

      {/* <CurrentQuarterLevyCard summary={ summary } /> */ }

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
        <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-brand-700">
              <CalendarRange className="size-3.5" aria-hidden="true" />
              Current fiscal quarter
            </div>
            <h3 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
              { formatFiscalQuarterLabel(summary) }
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              { formatQuarterRange(summary) }
            </p>

            <div className="mt-6">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                <Landmark className="size-3.5" aria-hidden="true" />
                Total levy collected
              </p>
              <p className="mt-1 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
                { formatLevyTzs(summary.totalLevyTzs, "TZS 0") }
              </p>
              <p className="mt-2 text-sm text-slate-500">
                { formatLevyCount(summary.ridesCount) } completed ride
                { summary.ridesCount === 1 ? "" : "s" } in this quarter.
              </p>
            </div>
          </div>

          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:col-span-5">
            <Stat label="Rides" value={ formatLevyCount(summary.ridesCount) } />
            <Stat
              label="Mobile money"
              value={ formatLevyTzs(summary.mobileMoneyLevyTzs, "TZS 0") }
            />
            <Stat
              label="Cash"
              value={ formatLevyTzs(summary.cashLevyTzs, "TZS 0") }
            />
          </dl>
        </div>
      </section>

      {/* <QuarterlyBreakdownCharts summary={ summary } /> */ }
      <div className="grid gap-4 xl:grid-cols-12">
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card xl:col-span-8">
          <div className="border-b border-slate-200 px-4 py-4 sm:px-5">
            <h3 className="text-sm font-semibold text-slate-900">
              Levy by month
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Monthly accrual within the current fiscal quarter.
            </p>
          </div>

          <div className="p-4 sm:p-6">
            { months.length === 0 ? (
              <EmptyPanel message="Monthly breakdown will appear once the quarter has levy activity." />
            ) : (
              <div
                role="img"
                aria-label="Monthly levy split between mobile money and cash"
              >
                <ResponsiveContainer width="100%" height={ 220 }>
                  <BarChart data={ months } margin={ chartMargin }>
                    <CartesianGrid { ...gridProps } />
                    <XAxis
                      dataKey="chartLabel"
                      { ...axisProps }
                      interval="preserveStartEnd"
                    />
                    <YAxis
                      { ...axisProps }
                      width={ 64 }
                      tickFormatter={ formatLevyCompactTzs }
                    />
                    <Tooltip
                      content={
                        <ChartTooltip
                          formatter={ (value) => formatLevyTzs(value, "TZS 0") }
                        />
                      }
                      cursor={ { fill: "rgba(15, 23, 42, 0.035)" } }
                    />
                    <Bar
                      dataKey="mobileMoneyLevyTzs"
                      name="Mobile money"
                      stackId="levy"
                      fill={ chartColors.indigo }
                      radius={ [3, 3, 0, 0] }
                      maxBarSize={ 48 }
                    />
                    <Bar
                      dataKey="cashLevyTzs"
                      name="Cash"
                      stackId="levy"
                      fill={ chartColors.sky }
                      radius={ [3, 3, 0, 0] }
                      maxBarSize={ 48 }
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) }
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card xl:col-span-4">
          <h3 className="text-sm font-semibold text-slate-900">Levy by mode</h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Payment-channel split for this quarter.
          </p>
          <div className="mt-4">
            <ModeList modes={ summary.byMode } />
          </div>
        </section>
      </div>

      {/* <QuarterlyHistoryChart quarters={ quarters } /> */ }
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
        <div className="border-b border-slate-200 px-4 py-4 sm:px-5">
          <h3 className="text-sm font-semibold text-slate-900">
            Levy by quarter
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Historical quarterly totals, oldest to newest.
          </p>
        </div>

        <div className="p-4 sm:p-6">
          { chartData.length === 0 ? (
            <div className="flex h-65 flex-col items-center justify-center gap-2 text-center">
              <BarChart3
                className="size-6 text-slate-300"
                strokeWidth={ 1.8 }
                aria-hidden="true"
              />
              <p className="text-sm font-medium text-slate-600">
                No quarterly history yet.
              </p>
              <p className="max-w-sm text-xs text-slate-400">
                Past fiscal quarters will appear here once the backend returns
                history.
              </p>
            </div>
          ) : (
            <div
              role="img"
              aria-label="Historical levy totals split between mobile money and cash"
            >
              <ResponsiveContainer width="100%" height={ 260 }>
                <ComposedChart data={ chartData } margin={ chartMargin }>
                  <CartesianGrid { ...gridProps } />
                  <XAxis
                    dataKey="chartLabel"
                    { ...axisProps }
                    minTickGap={ 12 }
                    interval="preserveStartEnd"
                  />
                  <YAxis
                    { ...axisProps }
                    width={ 64 }
                    tickFormatter={ formatLevyCompactTzs }
                  />
                  <Tooltip
                    content={
                      <ChartTooltip
                        formatter={ (value) => formatLevyTzs(value, "TZS 0") }
                      />
                    }
                    cursor={ { fill: "rgba(15, 23, 42, 0.035)" } }
                  />
                  <Legend
                    iconType="circle"
                    iconSize={ 8 }
                    wrapperStyle={ { fontSize: 11, color: chartColors.slate500 } }
                  />
                  <Bar
                    dataKey="mobileMoneyLevyTzs"
                    name="Mobile money"
                    stackId="levy"
                    fill={ chartColors.indigo }
                    radius={ [3, 3, 0, 0] }
                    maxBarSize={ 44 }
                  />
                  <Bar
                    dataKey="cashLevyTzs"
                    name="Cash"
                    stackId="levy"
                    fill={ chartColors.sky }
                    radius={ [3, 3, 0, 0] }
                    maxBarSize={ 44 }
                  />
                  <Line
                    dataKey="totalLevyTzs"
                    name="Total levy"
                    type="monotone"
                    stroke={ chartColors.slate900 }
                    strokeWidth={ 2 }
                    dot={ false }
                    activeDot={ { r: 4, strokeWidth: 0 } }
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          ) }
        </div>
      </section>

      {/* <QuarterlyHistoryCards quarters={ quarters } /> */ }
      <section>
        <div className="mb-3">
          <h3 className="text-sm font-semibold text-slate-900">
            Quarterly summaries
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            A card per fiscal quarter in the selected history range.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          { quarters.map((quarter, index) => (
            <article
              key={ `${quarter.label ?? quarter.startDate ?? "quarter"}-${index}` }
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    { formatFiscalQuarterLabel(quarter) }
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-400">
                    <CalendarRange className="size-3" aria-hidden="true" />
                    { formatQuarterRange(quarter) }
                  </p>
                </div>
              </div>

              <p className="mt-4 text-[11px] font-medium uppercase tracking-wide text-slate-400">
                Total levy
              </p>
              <p className="text-xl font-semibold tracking-tight text-slate-900">
                { formatLevyTzs(quarter.totalLevyTzs, "TZS 0") }
              </p>

              <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <dt className="text-slate-400">Rides</dt>
                  <dd className="font-semibold text-slate-700">
                    { formatLevyCount(quarter.ridesCount) }
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400">Mobile money</dt>
                  <dd className="font-semibold text-slate-700">
                    { formatLevyTzs(quarter.mobileMoneyLevyTzs, "TZS 0") }
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400">Cash</dt>
                  <dd className="font-semibold text-slate-700">
                    { formatLevyTzs(quarter.cashLevyTzs, "TZS 0") }
                  </dd>
                </div>
              </dl>
            </article>
          )) }
        </div>
      </section>

      <QuarterlyHistoryTable
        quarters={ quarters }
        limit={ limit }
        onLimitChange={ setLimit }
        isPending={ history.isPending }
      />
    </div>
  );
}
