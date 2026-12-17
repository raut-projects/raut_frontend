"use client";

import { useState } from "react";
import { VEHICLE_TYPES, VEHICLE_TYPE_LABELS } from "@/lib/vehicleTypes";
import {
  QueryError,
  RefreshIndicator,
  TableSkeleton,
} from "@/components/queryStates";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useLatraSubmissions, useLatraSubmissionStats } from "@/hooks/useLatraSubmissions";

const controlClass =
  "rounded-lg border border-slate-200 bg-white py-2 pl-3 pr-8 text-sm text-slate-700 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100";

const inputClass =
  "rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100";

function clampDays(value: number) {
  if (!Number.isFinite(value)) return 30;
  return Math.min(365, Math.max(1, Math.trunc(value)));
}

function LatraSubmissionsPage() {
  const [submissionType, setSubmissionType] = useState("all");
  const [vehicleType, setVehicleType] = useState("all");
  const [daysInput, setDaysInput] = useState("30");
  const days = clampDays(Number(daysInput));

  const {
    data: submissionData,
    isPending,
    isError,
    error,
    isFetching,
    dataUpdatedAt,
    refetch,
  } = useLatraSubmissions({
    submissionType: submissionType === "all" ? "" : submissionType,
    vehicleType,
  });

  const {
    data: stats,
    isPending: statsPending,
  } = useLatraSubmissionStats(days, vehicleType);

  const submissions = submissionData?.submissions ?? [];
  const total = submissionData?.total ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            LATRA submissions
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            { isPending
              ? "Loading submissions."
              : `${total} submission${total === 1 ? "" : "s"} on record` }
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={ submissionType }
            onChange={ (event) => setSubmissionType(event.target.value) }
            aria-label="Filter submissions by type"
            className={ controlClass }
          >
            <option value="all">All types</option>
            <option value="driver">Driver</option>
            <option value="vehicle">Vehicle</option>
            <option value="trip">Trip</option>
          </select>

          <select
            value={ vehicleType }
            onChange={ (event) => setVehicleType(event.target.value) }
            aria-label="Filter submissions by vehicle type"
            className={ controlClass }
          >
            <option value="all">All vehicles</option>
            { VEHICLE_TYPES.map((type) => (
              <option key={ type } value={ type }>
                { VEHICLE_TYPE_LABELS[type] }
              </option>
            )) }
          </select>

          <label className="flex items-center gap-2 text-sm text-slate-600">
            <span>Stats days</span>
            <input
              type="number"
              min={ 1 }
              max={ 365 }
              value={ daysInput }
              onChange={ (event) => setDaysInput(event.target.value) }
              className={ `${inputClass} w-24` }
            />
          </label>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Period
          </p>
          <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900">
            { statsPending ? "-" : (stats?.periodDays ?? days) }
          </p>
          <p className="mt-0.5 text-xs text-slate-500">days</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Total
          </p>
          <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900">
            { statsPending ? "-" : (stats?.overall.total ?? 0) }
          </p>
          <p className="mt-0.5 text-xs text-slate-500">submissions</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Successful
          </p>
          <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900">
            { statsPending ? "-" : (stats?.overall.successful ?? 0) }
          </p>
          <p className="mt-0.5 text-xs text-slate-500">completed</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Failed
          </p>
          <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900">
            { statsPending ? "-" : (stats?.overall.failed ?? 0) }
          </p>
          <p className="mt-0.5 text-xs text-slate-500">errors</p>
        </div>
      </div>

      { stats && stats.byType.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-card">
          <div className="border-b border-slate-200 px-4 py-3 sm:px-5">
            <h3 className="text-sm font-semibold text-slate-900">
              By submission type
            </h3>
          </div>
          <Table className="min-w-full">
            <TableHeader className="bg-slate-50 [&_tr]:border-slate-200">
              <TableRow className="hover:bg-transparent">
                <TableHead>Type</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Successful</TableHead>
                <TableHead>Failed</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              { stats.byType.map((item) => (
                <TableRow key={ item.type }>
                  <TableCell className="font-medium text-slate-900">
                    { item.type }
                  </TableCell>
                  <TableCell>{ item.total ?? 0 }</TableCell>
                  <TableCell>{ item.successful ?? 0 }</TableCell>
                  <TableCell>{ item.failed ?? 0 }</TableCell>
                </TableRow>
              )) }
            </TableBody>
          </Table>
        </div>
      ) }

      <div className="rounded-xl border border-slate-200 bg-white shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 sm:px-5">
          <RefreshIndicator
            isFetching={ isFetching }
            updatedAt={ dataUpdatedAt }
            onRefresh={ refetch }
          />
        </div>
        <Table className="min-w-full">
          <TableHeader className="bg-slate-50 [&_tr]:border-slate-200">
            <TableRow className="hover:bg-transparent">
              <TableHead>ID</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Entity ID</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Submitted</TableHead>
              <TableHead>Reference</TableHead>
              <TableHead>Error</TableHead>
            </TableRow>
          </TableHeader>

          { isPending && (
            <TableSkeleton rows={ 10 } cols={ 7 } mobileCols={ 3 } lgCols={ 5 } />
          ) }

          { isError && (
            <TableBody>
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={ 7 } className="p-0">
                  <QueryError error={ error } onRetry={ refetch } />
                </TableCell>
              </TableRow>
            </TableBody>
          ) }

          { !isPending && !isError && (
            <TableBody>
              { submissions.map((submission, index) => (
                <TableRow key={ String(submission.id ?? index) }>
                  <TableCell className="font-medium text-slate-900">
                    { submission.id ?? "-" }
                  </TableCell>
                  <TableCell>{ submission.submissionType }</TableCell>
                  <TableCell>{ submission.entityId ?? "-" }</TableCell>
                  <TableCell>{ submission.status ?? "-" }</TableCell>
                  <TableCell>{ submission.submittedAt ?? "-" }</TableCell>
                  <TableCell>{ submission.referenceNumber ?? "-" }</TableCell>
                  <TableCell className="max-w-64 truncate text-slate-500">
                    { submission.errorMessage ?? "-" }
                  </TableCell>
                </TableRow>
              )) }
              { submissions.length === 0 && (
                <TableRow className="hover:bg-transparent">
                  <TableCell
                    colSpan={ 7 }
                    className="py-10 text-center text-slate-500"
                  >
                    No submissions match these filters.
                  </TableCell>
                </TableRow>
              ) }
            </TableBody>
          ) }
        </Table>
      </div>
    </div>
  );
}

export default LatraSubmissionsPage;
