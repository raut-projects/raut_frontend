"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarRange, Plus } from "lucide-react";
import { Can } from "@/components/Can";
import { CreateRemittancePanel } from "@/components/latra/CreateRemittancePanel";
import { LevyByPeriodChart } from "@/components/latra/LevyByPeriodChart";
import { LevyOutstandingCard } from "@/components/latra/LevyOutstandingCard";
import { LevyPeriodTable } from "@/components/latra/LevyPeriodTable";
import { MarkRemittancePaidPanel } from "@/components/latra/MarkRemittancePaidPanel";
import { RemittanceDetailPanel } from "@/components/latra/RemittanceDetailPanel";
import { RemittanceHistoryTable } from "@/components/latra/RemittanceHistoryTable";
import { VerifyRemittancePanel } from "@/components/latra/VerifyRemittancePanel";
import { Button } from "@/components/ui/button";
import {
  useLatraLevyByPeriod,
  useLatraLevyOutstanding,
  useLatraRemittances,
} from "@/hooks/useLatraLevies";
import {
  buildRemittancesCsv,
  formatLevyCount,
  toDateInputValue,
} from "@/lib/latraLevies";
import { PERMISSIONS } from "@/lib/permissions";
import type {
  LatraLevyPeriod,
  LatraRemittance,
} from "@/types/latra";

function LatraLeviesPage() {
  const [period, setPeriod] = useState<LatraLevyPeriod>("month");
  const [periodLimit, setPeriodLimit] = useState(12);
  const [status, setStatus] = useState("all");
  const [limit, setLimit] = useState(50);
  const [createOpen, setCreateOpen] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [detailInitial, setDetailInitial] = useState<LatraRemittance | null>(
    null,
  );
  const [payTarget, setPayTarget] = useState<LatraRemittance | null>(null);
  const [verifyTarget, setVerifyTarget] = useState<LatraRemittance | null>(
    null,
  );

  const outstanding = useLatraLevyOutstanding();
  const byPeriod = useLatraLevyByPeriod({ period, limit: periodLimit });
  const remittances = useLatraRemittances({ status, limit });

  const rows = remittances.data?.remittances ?? [];
  const total = remittances.data?.total ?? 0;
  const subtitle = outstanding.isPending
    ? "Loading the current LATRA levy position."
    : outstanding.isError
      ? "The current levy position is unavailable."
      : outstanding.data?.ridesCount
        ? `${formatLevyCount(outstanding.data.ridesCount)} completed ride${outstanding.data.ridesCount === 1 ? "" : "s"
        } in the current levy position.`
        : "No levy is currently outstanding.";

  const openDetail = (remittance: LatraRemittance) => {
    if (!remittance.remittanceId) return;

    setDetailInitial(remittance);
    setDetailId(remittance.remittanceId);
  };

  const closeDetail = () => {
    setDetailId(null);
    setDetailInitial(null);
  };

  const openMarkPaid = (remittance: LatraRemittance) => {
    closeDetail();
    setPayTarget(remittance);
  };

  const openVerify = (remittance: LatraRemittance) => {
    closeDetail();
    setVerifyTarget(remittance);
  };

  const exportCsv = () => {
    if (rows.length === 0) return;

    const blob = new Blob([buildRemittancesCsv(rows)], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `latra-remittances-${toDateInputValue(new Date())}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            LATRA levy
          </h2>
          <p className="mt-1 text-sm text-slate-500">{ subtitle }</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="outline">
            <Link href="/latra/levies/quarterly">
              <CalendarRange className="size-4" aria-hidden="true" />
              Quarterly levy
            </Link>
          </Button>
          <Can permission={ PERMISSIONS.COMPLIANCE_SUBMIT }>
            <Button type="button" onClick={ () => setCreateOpen(true) }>
              <Plus className="size-4" aria-hidden="true" />
              Create remittance
            </Button>
          </Can>
        </div>
      </div>

      <LevyOutstandingCard
        data={ outstanding.data }
        isPending={ outstanding.isPending }
        isError={ outstanding.isError }
        onRetry={ () => outstanding.refetch() }
        onCreate={ () => setCreateOpen(true) }
      />

      <div className="grid gap-4 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <LevyByPeriodChart
            data={ byPeriod.data }
            isPending={ byPeriod.isPending }
            isError={ byPeriod.isError }
            error={ byPeriod.error }
            onRetry={ () => byPeriod.refetch() }
            period={ period }
            onPeriodChange={ setPeriod }
            limit={ periodLimit }
            onLimitChange={ setPeriodLimit }
          />
        </div>
        <LevyPeriodTable
          points={ byPeriod.data?.periods ?? [] }
          isPending={ byPeriod.isPending }
          isError={ byPeriod.isError }
        />
      </div>

      <RemittanceHistoryTable
        remittances={ rows }
        total={ total }
        isPending={ remittances.isPending }
        isError={ remittances.isError }
        error={ remittances.error }
        isFetching={ remittances.isFetching }
        dataUpdatedAt={ remittances.dataUpdatedAt }
        status={ status }
        onStatusChange={ setStatus }
        limit={ limit }
        onLimitChange={ setLimit }
        onRefresh={ () => remittances.refetch() }
        onOpen={ openDetail }
        onMarkPaid={ openMarkPaid }
        onVerify={ openVerify }
        onCreate={ () => setCreateOpen(true) }
        onExport={ exportCsv }
      />

      <CreateRemittancePanel
        open={ createOpen }
        onClose={ () => setCreateOpen(false) }
      />
      <RemittanceDetailPanel
        open={ Boolean(detailId) }
        remittanceId={ detailId }
        initial={ detailInitial }
        onClose={ closeDetail }
        onMarkPaid={ openMarkPaid }
        onVerify={ openVerify }
      />
      <MarkRemittancePaidPanel
        open={ Boolean(payTarget) }
        remittance={ payTarget }
        onClose={ () => setPayTarget(null) }
      />
      <VerifyRemittancePanel
        open={ Boolean(verifyTarget) }
        remittance={ verifyTarget }
        onClose={ () => setVerifyTarget(null) }
      />
    </div>
  );
}

export default LatraLeviesPage;
