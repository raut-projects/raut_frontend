"use client";

import { ArrowUpRight, CheckCircle2, Landmark, RefreshCw } from "lucide-react";
import { Can } from "@/components/Can";
import { Button } from "@/components/ui/button";
import {
  formatLevyCount,
  formatLevyDateTime,
  formatLevyTzs,
  levyRemittanceProgress,
} from "@/lib/latraLevies";
import { PERMISSIONS } from "@/lib/permissions";
import type { LatraLevyOutstanding } from "@/types/latra";

export function LevyOutstandingCard({
  data,
  isPending,
  isError,
  onRetry,
  onCreate,
}: {
  data?: LatraLevyOutstanding;
  isPending: boolean;
  isError: boolean;
  onRetry: () => void;
  onCreate: () => void;
}) {
  const outstanding = Number(data?.outstandingLiabilityTzs ?? 0);
  const settled = outstanding <= 0;
  const progress = levyRemittanceProgress(
    data?.totalRemittedTzs,
    data?.totalLevyTzs,
  );
  const statusLabel = isPending
    ? "Syncing"
    : isError
      ? "Unavailable"
      : settled
        ? "All settled"
        : "Outstanding";

  return (
    <div className="grid gap-4 xl:grid-cols-12">
      <section className="relative overflow-hidden rounded-2xl bg-black p-5 text-white shadow-card sm:p-7 xl:col-span-8">
        <div
          className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-emerald-400/10 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-28 -left-16 h-64 w-64 rounded-full bg-white/5 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                Outstanding liability
              </p>
              <p className="mt-1 text-sm text-slate-400">
                Levy accrued but not yet remitted to LATRA.
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
                isError
                  ? "bg-rose-400/10 text-rose-200 ring-rose-300/20"
                  : settled
                    ? "bg-emerald-400/10 text-emerald-200 ring-emerald-300/20"
                    : "bg-amber-400/10 text-amber-200 ring-amber-300/20"
              }`}
            >
              {settled && !isError ? (
                <CheckCircle2 className="size-3.5" aria-hidden="true" />
              ) : null}
              {statusLabel}
            </span>
          </div>

          <div className="mt-7">
            {isPending && !data ? (
              <div className="h-12 w-64 max-w-full animate-pulse rounded-lg bg-white/10" />
            ) : (
              <p className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                {isError ? "—" : formatLevyTzs(outstanding)}
              </p>
            )}
            <p className="mt-2 text-sm text-slate-400">
              {settled && !isError
                ? "No levy is currently owed."
                : `${formatLevyCount(data?.ridesCount)} ride${data?.ridesCount === 1 ? "" : "s"} in the current levy position.`}
            </p>
          </div>

          {isError ? (
            <div className="mt-5 flex flex-wrap items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-sm text-slate-300">
                The outstanding levy could not be loaded.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onRetry}
                className="ml-auto border-white/15 bg-transparent text-white hover:border-white/25 hover:bg-white/10 hover:text-white"
              >
                <RefreshCw className="size-3.5" aria-hidden="true" />
                Retry
              </Button>
            </div>
          ) : (
            <div className="mt-6">
              <div className="flex items-center justify-between gap-3 text-xs text-slate-400">
                <span>Remitted against accrued levy</span>
                <span className="font-semibold text-slate-200">
                  {progress === null ? "—" : `${progress}%`}
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-emerald-400 transition-[width] duration-500"
                  style={{ width: `${progress ?? 0}%` }}
                />
              </div>
            </div>
          )}

          <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-white/10 bg-white/5 p-3">
              <dt className="text-[11px] uppercase tracking-wide text-slate-400">
                Total levy
              </dt>
              <dd className="mt-1 text-sm font-semibold text-white">
                {formatLevyTzs(data?.totalLevyTzs, "TZS 0")}
              </dd>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-3">
              <dt className="text-[11px] uppercase tracking-wide text-slate-400">
                Mobile money
              </dt>
              <dd className="mt-1 text-sm font-semibold text-white">
                {formatLevyTzs(data?.mobileMoneyLevyTzs, "TZS 0")}
              </dd>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-3">
              <dt className="text-[11px] uppercase tracking-wide text-slate-400">
                Cash
              </dt>
              <dd className="mt-1 text-sm font-semibold text-white">
                {formatLevyTzs(data?.cashLevyTzs, "TZS 0")}
              </dd>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-3">
              <dt className="text-[11px] uppercase tracking-wide text-slate-400">
                Remitted
              </dt>
              <dd className="mt-1 text-sm font-semibold text-white">
                {formatLevyTzs(data?.totalRemittedTzs, "TZS 0")}
              </dd>
            </div>
          </dl>

          <p className="mt-4 text-xs text-slate-500">
            {data?.asOfTimestamp
              ? `Updated ${formatLevyDateTime(data.asOfTimestamp)}`
              : "Waiting for the latest levy snapshot."}
          </p>
        </div>
      </section>

      <section className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-6 xl:col-span-4">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-slate-950 text-white">
            <Landmark className="size-4.5" strokeWidth={1.9} aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Remittance workflow
            </h3>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Build a batch for a period, record payment, then verify it with
              LATRA.
            </p>
          </div>
        </div>

        <ol className="mt-5 space-y-3">
          {[
            ["Create batch", "Select the completed-ride period."],
            ["Mark paid", "Attach the payment reference and receipt."],
            ["Verify", "Confirm LATRA has acknowledged the remittance."],
          ].map(([title, description], index) => (
            <li key={title} className="flex gap-3">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[11px] font-semibold text-slate-600">
                {index + 1}
              </span>
              <div>
                <p className="text-xs font-semibold text-slate-800">{title}</p>
                <p className="mt-0.5 text-xs text-slate-500">{description}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-auto pt-6">
          <Can
            permission={PERMISSIONS.COMPLIANCE_SUBMIT}
            fallback={
              <p className="text-xs leading-5 text-slate-500">
                You can review levy data, but your role cannot create or verify
                remittances.
              </p>
            }
          >
            <Button type="button" onClick={onCreate} className="w-full">
              Create remittance
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Button>
          </Can>
          <p className="mt-2.5 text-center text-[11px] text-slate-400">
            Batches are generated from completed rides in the selected range.
          </p>
        </div>
      </section>
    </div>
  );
}
