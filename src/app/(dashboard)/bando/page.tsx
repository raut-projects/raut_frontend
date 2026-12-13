"use client";

import { useState } from "react";
import { Package, Pencil, Plus, RefreshCw } from "lucide-react";

import { CreateBandoPlanPanel } from "@/components/bando/CreateBandoPlanPanel";
import { EditBandoPlanPanel } from "@/components/bando/EditBandoPlanPanel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useBandoPlans } from "@/hooks/useBando";
import type { BandoPlan } from "@/types/bando";

const numberFormat = new Intl.NumberFormat("en-US");

function formatTzs(value: number) {
  return `TZS ${numberFormat.format(Number(value) || 0)}`;
}

function formatPeriod(period: string, hours: number) {
  const label = period ? period.charAt(0).toUpperCase() + period.slice(1) : "Plan";
  return hours ? `${label} (${hours}h)` : label;
}

export default function BandoPage() {
  const { data = [], isLoading, isError, isFetching, refetch } = useBandoPlans();
  const plans = [...data].sort((a, b) => a.display_order - b.display_order);
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<BandoPlan | null>(null);

  const openEditor = (plan: BandoPlan) => {
    setEditingPlan(plan);
    setEditOpen(true);
  };

  const closeEditor = () => {
    setEditOpen(false);
    setEditingPlan(null);
  };

  return (
    <div className="space-y-6 pb-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Package className="size-5 text-slate-500" aria-hidden="true" />
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">Bando</h2>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Subscription plans for driver commission coverage.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button type="button" size="sm" onClick={ () => setCreateOpen(true) }>
            <Plus className="size-3.5" aria-hidden="true" />
            Create plan
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={ () => void refetch() }
            disabled={ isFetching }
          >
            <RefreshCw className={ `size-3.5 ${isFetching ? "animate-spin" : ""}` } aria-hidden="true" />
            { isFetching ? "Refreshing" : "Refresh" }
          </Button>
        </div>
      </header>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 px-5 py-4 sm:px-6">
          <div>
            <h3 className="text-base font-semibold text-slate-900">Plans</h3>
            <p className="mt-0.5 text-sm text-slate-500">
              { isLoading ? "Loading plans..." : `${plans.length} plan${plans.length === 1 ? "" : "s"}` }
            </p>
          </div>
        </div>

        { isLoading ? (
          <div className="space-y-3 px-5 py-6 sm:px-6">
            { Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={ index } className="h-12 w-full bg-slate-100" />
            )) }
          </div>
        ) : isError ? (
          <div className="px-6 py-12 text-center" role="alert">
            <p className="text-sm font-medium text-rose-800">Could not load Bando plans.</p>
            <Button className="mt-3" size="sm" variant="outline" onClick={ () => void refetch() }>
              Try again
            </Button>
          </div>
        ) : plans.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <div className="mx-auto flex size-10 items-center justify-center rounded-full bg-slate-100 text-slate-500">
              <Package className="size-5" aria-hidden="true" />
            </div>
            <p className="mt-3 text-sm font-semibold text-slate-800">No plans found</p>
            <p className="mt-1 text-sm text-slate-500">Bando plans will appear here when available.</p>
            <Button className="mt-4" size="sm" onClick={ () => setCreateOpen(true) }>
              <Plus className="size-3.5" aria-hidden="true" />
              Create plan
            </Button>
          </div>
        ) : (
          <div className="border-t border-slate-100">
            <Table className="min-w-225">
              <TableHeader className="bg-slate-50/60">
                <TableRow>
                  <TableHead scope="col">Plan</TableHead>
                  <TableHead scope="col">Vehicle</TableHead>
                  <TableHead scope="col">Period</TableHead>
                  <TableHead scope="col">Price</TableHead>
                  <TableHead scope="col">Daily commission cap</TableHead>
                  <TableHead scope="col">Status</TableHead>
                  <TableHead scope="col" className="text-right">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                { plans.map((plan) => (
                  <TableRow key={ plan.id || plan.code }>
                    <TableCell>
                      <p className="font-medium text-slate-900">{ plan.name || "Unnamed plan" }</p>
                      <p className="mt-0.5 max-w-md text-xs text-slate-500">{ plan.description || plan.code }</p>
                      {/* {plan.code ? (
                        <p className="mt-0.5 font-mono text-xs text-slate-400">{plan.code}</p>
                      ) : null} */}
                    </TableCell>
                    <TableCell className="capitalize">{ plan.vehicle_type || "-" }</TableCell>
                    <TableCell>{ formatPeriod(plan.period, plan.duration_hours) }</TableCell>
                    <TableCell className="font-medium text-slate-900">{ formatTzs(plan.price_tzs) }</TableCell>
                    <TableCell>{ formatTzs(plan.daily_commission_cap_tzs) }</TableCell>
                    <TableCell>
                      <Badge
                        variant={ plan.is_active ? "secondary" : "outline" }
                        className={ plan.is_active ? "bg-emerald-50 text-emerald-700" : "text-slate-500" }
                      >
                        { plan.is_active ? "Active" : "Inactive" }
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={ () => openEditor(plan) }
                        className="h-auto border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Pencil className="size-3.5" aria-hidden="true" />
                        Edit
                      </Button>
                    </TableCell>
                  </TableRow>
                )) }
              </TableBody>
            </Table>
          </div>
        ) }
      </section>

      <CreateBandoPlanPanel
        open={ createOpen }
        onClose={ () => setCreateOpen(false) }
      />

      <EditBandoPlanPanel
        key={ `edit-bando-${editOpen}-${editingPlan?.id ?? "none"}` }
        open={ editOpen }
        plan={ editingPlan }
        onClose={ closeEditor }
      />
    </div>
  );
}
