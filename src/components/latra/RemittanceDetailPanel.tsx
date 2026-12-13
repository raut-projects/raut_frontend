"use client";

import {
  CheckCircle2,
  Circle,
  ExternalLink,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";
import SidePanel from "@/components/SidePanel";
import { Can } from "@/components/Can";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useLatraRemittanceDetail } from "@/hooks/useLatraLevies";
import {
  formatLevyDate,
  formatLevyDateTime,
  formatLevyTzs,
  paymentMethodLabel,
} from "@/lib/latraLevies";
import { PERMISSIONS } from "@/lib/permissions";
import type { LatraRemittance } from "@/types/latra";
import { RemittanceStatusBadge } from "./RemittanceStatusBadge";

function DetailStat({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3">
      <p className="text-[11px] uppercase tracking-wide text-slate-400">
        { label }
      </p>
      <p className="mt-1 text-sm font-semibold text-slate-900">{ value }</p>
    </div>
  );
}

export function RemittanceDetailPanel({
  open,
  remittanceId,
  initial,
  onClose,
  onMarkPaid,
  onVerify,
}: {
  open: boolean;
  remittanceId: string | null;
  initial: LatraRemittance | null;
  onClose: () => void;
  onMarkPaid: (remittance: LatraRemittance) => void;
  onVerify: (remittance: LatraRemittance) => void;
}) {
  const detail = useLatraRemittanceDetail(remittanceId);
  const remittance = detail.data ?? initial;
  const status = String(remittance?.status ?? "").toLowerCase();
  const rides = detail.data?.rides ?? [];
  const timeline = [
    {
      label: "Created",
      value: remittance?.createdAt,
      done: Boolean(remittance?.createdAt),
    },
    {
      label: "Paid",
      value: remittance?.paidAt,
      done: Boolean(remittance?.paidAt),
    },
    {
      label: "Verified",
      value: remittance?.verifiedAt,
      done: Boolean(remittance?.verifiedAt),
    },
  ];

  return (
    <SidePanel
      open={ open }
      onClose={ onClose }
      wide
      title="Remittance details"
      description={
        remittance?.reference ?? remittance?.remittanceId ?? "Levy batch"
      }
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={ onClose }
            className="border-slate-200 bg-white"
          >
            Close
          </Button>
          { status === "pending" ? (
            <Can permission={ PERMISSIONS.COMPLIANCE_SUBMIT }>
              <Button
                type="button"
                onClick={ () => remittance && onMarkPaid(remittance) }
                disabled={ !remittance?.remittanceId }
              >
                Mark as paid
              </Button>
            </Can>
          ) : null }
          { status === "paid" ? (
            <Can permission={ PERMISSIONS.COMPLIANCE_SUBMIT }>
              <Button
                type="button"
                onClick={ () => remittance && onVerify(remittance) }
                disabled={ !remittance?.remittanceId }
              >
                Verify remittance
              </Button>
            </Can>
          ) : null }
        </>
      }
    >
      { !remittance && detail.isPending ? (
        <div className="space-y-4">
          <div className="h-24 animate-pulse rounded-xl bg-slate-100" />
          <div className="grid grid-cols-3 gap-3">
            { Array.from({ length: 3 }, (_, index) => (
              <div
                key={ index }
                className="h-20 animate-pulse rounded-xl bg-slate-100"
              />
            )) }
          </div>
          <div className="h-40 animate-pulse rounded-xl bg-slate-100" />
        </div>
      ) : !remittance ? (
        <div className="rounded-xl border border-slate-200 p-6 text-center">
          <p className="text-sm font-medium text-slate-700">
            This remittance could not be loaded.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={ () => detail.refetch() }
            className="mt-3 border-slate-200 bg-white"
          >
            <RefreshCw className="size-3.5" aria-hidden="true" />
            Try again
          </Button>
        </div>
      ) : (
        <div className="space-y-5">
          { detail.isError ? (
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-rose-100 bg-rose-50/70 p-3.5">
              <p className="text-xs text-rose-700">
                The latest detail could not be loaded. Showing the list record.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={ () => detail.refetch() }
                disabled={ detail.isFetching }
                className="ml-auto border-rose-200 bg-white text-rose-700 hover:bg-rose-50"
              >
                <RefreshCw
                  className={ `size-3.5 ${detail.isFetching ? "animate-spin" : ""}` }
                  aria-hidden="true"
                />
                Retry
              </Button>
            </div>
          ) : null }

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-slate-900">
                    { remittance.reference ?? remittance.remittanceId ?? "Batch" }
                  </p>
                  <RemittanceStatusBadge status={ remittance.status } />
                  { detail.isFetching ? (
                    <LoaderCircle
                      className="size-3.5 animate-spin text-slate-400"
                      aria-label="Refreshing details"
                    />
                  ) : null }
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  { remittance.periodStart || remittance.periodEnd
                    ? `${formatLevyDate(remittance.periodStart)} – ${formatLevyDate(remittance.periodEnd)}`
                    : "Period not reported" }
                </p>
              </div>
              <div className="text-right">
                <p className="text-[11px] uppercase tracking-wide text-slate-400">
                  Total levy
                </p>
                <p className="mt-1 text-lg font-semibold tracking-tight text-slate-900">
                  { formatLevyTzs(remittance.totalLevyTzs, "TZS 0") }
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <DetailStat
              label="Rides"
              value={ String(remittance.ridesCount ?? 0) }
            />
            <DetailStat
              label="Mobile money"
              value={ formatLevyTzs(remittance.mobileMoneyLevyTzs, "TZS 0") }
            />
            <DetailStat
              label="Cash"
              value={ formatLevyTzs(remittance.cashLevyTzs, "TZS 0") }
            />
            <DetailStat
              label="Created"
              value={ formatLevyDate(remittance.createdAt) }
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <section className="rounded-xl border border-slate-200 p-4">
              <h3 className="text-xs font-semibold text-slate-800">
                Remittance timeline
              </h3>
              <ol className="mt-3 space-y-3">
                { timeline.map((step) => (
                  <li key={ step.label } className="flex items-start gap-3">
                    { step.done ? (
                      <CheckCircle2
                        className="mt-0.5 size-4 shrink-0 text-emerald-500"
                        aria-hidden="true"
                      />
                    ) : (
                      <Circle
                        className="mt-0.5 size-4 shrink-0 text-slate-300"
                        aria-hidden="true"
                      />
                    ) }
                    <div>
                      <p className="text-xs font-semibold text-slate-700">
                        { step.label }
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        { step.value
                          ? formatLevyDateTime(step.value)
                          : "Not recorded" }
                      </p>
                    </div>
                  </li>
                )) }
              </ol>
            </section>

            <section className="rounded-xl border border-slate-200 p-4">
              <h3 className="text-xs font-semibold text-slate-800">
                Payment details
              </h3>
              <dl className="mt-3 space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-xs text-slate-400">Method</dt>
                  <dd className="text-right text-xs font-medium text-slate-700">
                    { paymentMethodLabel(remittance.paymentMethod) }
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-xs text-slate-400">Reference</dt>
                  <dd className="max-w-48 truncate text-right text-xs font-medium text-slate-700">
                    { remittance.paymentReference ?? "—" }
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-xs text-slate-400">Paid on</dt>
                  <dd className="text-right text-xs font-medium text-slate-700">
                    { formatLevyDateTime(remittance.paidAt) }
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-xs text-slate-400">Receipt</dt>
                  <dd className="text-right text-xs font-medium text-slate-700">
                    { remittance.receiptUrl ? (
                      <a
                        href={ remittance.receiptUrl }
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-brand-700 underline-offset-2 hover:underline"
                      >
                        Open receipt
                        <ExternalLink className="size-3" aria-hidden="true" />
                      </a>
                    ) : (
                      "—"
                    ) }
                  </dd>
                </div>
              </dl>
            </section>
          </div>

          { remittance.notes ? (
            <section className="rounded-xl border border-slate-200 p-4">
              <h3 className="text-xs font-semibold text-slate-800">Notes</h3>
              <p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-slate-500">
                { remittance.notes }
              </p>
            </section>
          ) : null }

          <section className="overflow-hidden rounded-xl border border-slate-200">
            <div className="border-b border-slate-200 px-4 py-3">
              <h3 className="text-xs font-semibold text-slate-800">
                Ride breakdown
              </h3>
              <p className="mt-0.5 text-[11px] text-slate-400">
                { rides.length > 0
                  ? `${rides.length} ride${rides.length === 1 ? "" : "s"} in this batch`
                  : "Ride-level details were not returned by the API." }
              </p>
            </div>
            { rides.length > 0 ? (
              <Table className="min-w-full">
                <TableHeader className="bg-slate-50 [&_tr]:border-slate-200">
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Ride</TableHead>
                    <TableHead>Completed</TableHead>
                    <TableHead>Fare</TableHead>
                    <TableHead>Levy</TableHead>
                    <TableHead>Method</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  { rides.map((ride, index) => (
                    <TableRow key={ `${ride.rideId ?? index}` }>
                      <TableCell className="font-medium text-slate-900">
                        { ride.rideId ?? "—" }
                      </TableCell>
                      <TableCell className="text-xs text-slate-500">
                        { formatLevyDateTime(ride.completedAt) }
                      </TableCell>
                      <TableCell>
                        { formatLevyTzs(ride.fareTzs, "TZS 0") }
                      </TableCell>
                      <TableCell>
                        { formatLevyTzs(ride.levyTzs, "TZS 0") }
                      </TableCell>
                      <TableCell className="text-xs text-slate-500">
                        { paymentMethodLabel(ride.paymentMethod) }
                      </TableCell>
                    </TableRow>
                  )) }
                </TableBody>
              </Table>
            ) : (
              <p className="px-4 py-6 text-center text-xs text-slate-400">
                No ride-level breakdown available.
              </p>
            ) }
          </section>
        </div>
      ) }
    </SidePanel>
  );
}
