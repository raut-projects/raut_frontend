"use client";

import {
  Download,
  MoreHorizontal,
  Plus,
  ReceiptText,
} from "lucide-react";
import { Can } from "@/components/Can";
import {
  QueryError,
  RefreshIndicator,
  TableSkeleton,
} from "@/components/queryStates";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  formatLevyCount,
  formatLevyDate,
  formatLevyTzs,
  REMITTANCE_LIMIT_OPTIONS,
  STATUS_FILTER_OPTIONS,
} from "@/lib/latraLevies";
import { PERMISSIONS } from "@/lib/permissions";
import { cn } from "cn";
import type { LatraRemittance } from "@/types/latra";
import { RemittanceStatusBadge } from "./RemittanceStatusBadge";

const selectClass =
  "h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100";

function periodLabel(remittance: LatraRemittance) {
  if (remittance.periodStart && remittance.periodEnd) {
    return `${formatLevyDate(remittance.periodStart)} – ${formatLevyDate(remittance.periodEnd)}`;
  }

  if (remittance.periodStart) return formatLevyDate(remittance.periodStart);
  if (remittance.periodEnd) return formatLevyDate(remittance.periodEnd);

  return "—";
}

export function RemittanceHistoryTable({
  remittances,
  total,
  isPending,
  isError,
  error,
  isFetching,
  dataUpdatedAt,
  status,
  onStatusChange,
  limit,
  onLimitChange,
  onRefresh,
  onOpen,
  onMarkPaid,
  onVerify,
  onCreate,
  onExport,
}: {
  remittances: LatraRemittance[];
  total: number;
  isPending: boolean;
  isError: boolean;
  error: unknown;
  isFetching: boolean;
  dataUpdatedAt: number;
  status: string;
  onStatusChange: (status: string) => void;
  limit: number;
  onLimitChange: (limit: number) => void;
  onRefresh: () => void;
  onOpen: (remittance: LatraRemittance) => void;
  onMarkPaid: (remittance: LatraRemittance) => void;
  onVerify: (remittance: LatraRemittance) => void;
  onCreate: () => void;
  onExport: () => void;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
      <div className="flex flex-col gap-4 border-b border-slate-200 px-4 py-4 sm:px-5 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Remittance history
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            { isPending
              ? "Loading remittance batches."
              : `${formatLevyCount(total)} batch${total === 1 ? "" : "es"} on record` }
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-0.5"
            aria-label="Filter remittances by status"
          >
            { STATUS_FILTER_OPTIONS.map((option) => (
              <button
                key={ option.value }
                type="button"
                aria-pressed={ status === option.value }
                onClick={ () => onStatusChange(option.value) }
                className={ cn(
                  "rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1",
                  status === option.value
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-700",
                ) }
              >
                { option.label }
              </button>
            )) }
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-500">
            <span className="sr-only">Number of remittances</span>
            <select
              value={ limit }
              onChange={ (event) => onLimitChange(Number(event.target.value)) }
              aria-label="Number of remittances"
              className={ selectClass }
            >
              { REMITTANCE_LIMIT_OPTIONS.map((value) => (
                <option key={ value } value={ value }>
                  { value }
                </option>
              )) }
            </select>
          </label>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={ onExport }
            disabled={ remittances.length === 0 }
            className="h-8 border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-600"
          >
            <Download className="size-3.5" aria-hidden="true" />
            CSV
          </Button>

          <RefreshIndicator
            isFetching={ isFetching }
            updatedAt={ dataUpdatedAt }
            onRefresh={ onRefresh }
          />
        </div>
      </div>

      <Table className="min-w-full">
        <TableHeader className="bg-slate-50 [&_tr]:border-slate-200">
          <TableRow className="hover:bg-transparent">
            <TableHead>Batch</TableHead>
            <TableHead className="hidden lg:table-cell">Period</TableHead>
            <TableHead className="hidden sm:table-cell">Rides</TableHead>
            <TableHead>Total levy</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="hidden xl:table-cell">Created</TableHead>
            <TableHead className="w-12 text-right">
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>

        { isPending && (
          <TableSkeleton rows={ 8 } cols={ 7 } mobileCols={ 4 } lgCols={ 5 } />
        ) }

        { isError && (
          <TableBody>
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={ 7 } className="p-0">
                <QueryError error={ error } onRetry={ onRefresh } />
              </TableCell>
            </TableRow>
          </TableBody>
        ) }

        { !isPending && !isError && (
          <TableBody>
            { remittances.map((remittance, index) => {
              const key =
                remittance.remittanceId ??
                remittance.reference ??
                `remittance-${index}`;
              const pending = String(remittance.status).toLowerCase() === "pending";
              const paid = String(remittance.status).toLowerCase() === "paid";

              return (
                <TableRow key={ key }>
                  <TableCell className="max-w-64">
                    <button
                      type="button"
                      onClick={ () => onOpen(remittance) }
                      disabled={ !remittance.remittanceId }
                      className="block max-w-full truncate text-left font-semibold text-slate-900 transition-colors hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1 disabled:cursor-default disabled:hover:text-slate-900"
                    >
                      { remittance.reference ?? remittance.remittanceId ?? "Unnamed batch" }
                    </button>
                    <p className="mt-0.5 max-w-full truncate text-[11px] text-slate-400">
                      { remittance.paymentReference
                        ? `Payment ${remittance.paymentReference}`
                        : remittance.remittanceId ?? "No batch ID" }
                    </p>
                  </TableCell>
                  <TableCell className="hidden text-xs text-slate-500 lg:table-cell">
                    { periodLabel(remittance) }
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    { formatLevyCount(remittance.ridesCount) }
                  </TableCell>
                  <TableCell className="font-semibold text-slate-900">
                    { formatLevyTzs(remittance.totalLevyTzs, "TZS 0") }
                  </TableCell>
                  <TableCell>
                    <RemittanceStatusBadge status={ remittance.status } />
                  </TableCell>
                  <TableCell className="hidden text-xs text-slate-500 xl:table-cell">
                    { formatLevyDate(remittance.createdAt) }
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={ `Actions for ${remittance.reference ?? remittance.remittanceId ?? "remittance"}` }
                          className="text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                        >
                          <MoreHorizontal className="size-4" aria-hidden="true" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="end"
                        className="w-48 rounded-xl border border-slate-200 bg-white p-1 shadow-elevated ring-0"
                      >
                        <DropdownMenuItem
                          disabled={ !remittance.remittanceId }
                          onSelect={ () => onOpen(remittance) }
                          className="rounded-lg px-2.5 py-2 text-xs font-medium text-slate-600 focus:bg-slate-50 focus:text-slate-900"
                        >
                          View details
                        </DropdownMenuItem>
                        { pending && (
                          <Can permission={ PERMISSIONS.COMPLIANCE_SUBMIT }>
                            <DropdownMenuItem
                              disabled={ !remittance.remittanceId }
                              onSelect={ () => onMarkPaid(remittance) }
                              className="rounded-lg px-2.5 py-2 text-xs font-medium text-slate-600 focus:bg-slate-50 focus:text-slate-900"
                            >
                              Mark as paid
                            </DropdownMenuItem>
                          </Can>
                        ) }
                        { paid && (
                          <Can permission={ PERMISSIONS.COMPLIANCE_SUBMIT }>
                            <DropdownMenuItem
                              disabled={ !remittance.remittanceId }
                              onSelect={ () => onVerify(remittance) }
                              className="rounded-lg px-2.5 py-2 text-xs font-medium text-slate-600 focus:bg-slate-50 focus:text-slate-900"
                            >
                              Verify remittance
                            </DropdownMenuItem>
                          </Can>
                        ) }
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              );
            }) }

            { remittances.length === 0 && (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={ 7 } className="p-0">
                  <div className="flex flex-col items-center gap-3 px-4 py-12 text-center">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                      <ReceiptText className="size-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-medium text-slate-700">
                        No remittances yet.
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Create a batch from completed rides when levy is ready
                        to remit.
                      </p>
                    </div>
                    <Can permission={ PERMISSIONS.COMPLIANCE_SUBMIT }>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={ onCreate }
                        className="border-slate-200 bg-white text-xs font-semibold text-slate-700"
                      >
                        <Plus className="size-3.5" aria-hidden="true" />
                        Create remittance
                      </Button>
                    </Can>
                  </div>
                </TableCell>
              </TableRow>
            ) }
          </TableBody>
        ) }
      </Table>
    </section>
  );
}
