"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { EllipsisVertical } from "lucide-react";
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
  DropdownMenuSeparator,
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
import { Can } from "@/components/Can";
import { ReasonDialog } from "@/components/reasonDialog";
import ViewRoutePanel from "@/components/viewRoutePanel";
import { useCancelRoute } from "@/hooks/useAdminActions";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useDrivers } from "@/hooks/useDrivers";
import {
  useRouteDetail,
  useRouteSummary,
  useRoutes,
} from "@/hooks/useRoutes";
import { usePageViewField } from "@/store/pageViewStore";
import { useClampPage } from "@/hooks/useClampPage";
import { PERMISSIONS } from "@/lib/permissions";
import { ROUTE_STATUS_LABELS } from "@/services/mappers";

const statusStyles = {
  Scheduled: "bg-amber-50 text-amber-700 ring-amber-600/20",
  Active: "bg-brand-50 text-brand-700 ring-brand-600/20",
  "In progress": "bg-brand-50 text-brand-700 ring-brand-600/20",
  Completed: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  Cancelled: "bg-slate-100 text-slate-600 ring-slate-500/20",
  Expired: "bg-slate-100 text-slate-600 ring-slate-500/20",
};

const statusDots = {
  Scheduled: "bg-amber-500",
  Active: "bg-brand-500",
  "In progress": "bg-brand-500",
  Completed: "bg-emerald-500",
  Cancelled: "bg-slate-400",
  Expired: "bg-slate-400",
};

const PAGE_SIZE = 10;

const controlClass =
  "rounded-lg border border-slate-200 bg-white py-2 pl-3 pr-8 text-sm text-slate-700 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100";

const inputClass =
  "rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100";

function RoutesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedId = searchParams.get("selected")?.trim() ?? "";

  const [status, setStatus] = usePageViewField("routes", "status");
  const [driverId, setDriverId] = usePageViewField("routes", "driverId");
  const [origin, setOrigin] = usePageViewField("routes", "origin");
  const [destination, setDestination] = usePageViewField(
    "routes",
    "destination",
  );
  const [from, setFrom] = usePageViewField("routes", "from");
  const [to, setTo] = usePageViewField("routes", "to");
  const [page, setPage] = usePageViewField("routes", "page");
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelRides, setCancelRides] = useState(true);

  const debouncedOrigin = useDebouncedValue(origin, 300);
  const debouncedDestination = useDebouncedValue(destination, 300);

  const params = {
    status,
    driverId,
    origin: debouncedOrigin.trim(),
    destination: debouncedDestination.trim(),
    from,
    to,
    page,
    limit: PAGE_SIZE,
  };

  const {
    data,
    isPending,
    isError,
    error,
    isFetching,
    isPlaceholderData,
    dataUpdatedAt,
    refetch,
  } = useRoutes(params);

  const { data: summary, isPending: summaryPending } = useRouteSummary();
  const { data: driverData } = useDrivers({ page: 1, limit: 100 });
  const routeDetailQuery = useRouteDetail(selectedId || null);

  const drivers = driverData?.items ?? [];
  const cancelRoute = useCancelRoute();

  const routes = data?.items ?? [];
  const listRoute =
    routes.find((route) => String(route.routeId) === selectedId) ?? null;
  const detailRoute =
    routeDetailQuery.data &&
    String(routeDetailQuery.data.routeId) === selectedId
      ? routeDetailQuery.data
      : null;
  const panelRoute = detailRoute ?? listRoute;
  const routePanelOpen = Boolean(selectedId);
  const routePanelLoading =
    routePanelOpen && !panelRoute && routeDetailQuery.isPending;
  const routePanelError =
    routePanelOpen && !panelRoute && routeDetailQuery.isError;
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  useClampPage(page, totalPages, setPage);

  const summaryCards = [
    {
      label: "Total routes",
      value: summary?.total ?? 0,
      hint: "On record",
      status: "all",
    },
    {
      label: "Active",
      value: summary?.active ?? 0,
      hint: "Running now",
      status: "active",
    },
    {
      label: "Completed",
      value: summary?.completed ?? 0,
      hint: "Finished routes",
      status: "completed",
    },
    {
      label: "Cancelled",
      value: summary?.cancelled ?? 0,
      hint: "Stopped routes",
      status: "cancelled",
    },
  ];

  const resetPage = () => setPage(1);

  const onStatusChange = (next) => {
    setStatus(next);
    resetPage();
  };

  const onDriverChange = (next) => {
    setDriverId(next);
    resetPage();
  };

  const onOriginChange = (next) => {
    setOrigin(next);
    resetPage();
  };

  const onDestinationChange = (next) => {
    setDestination(next);
    resetPage();
  };

  const onFromChange = (next) => {
    setFrom(next);
    resetPage();
  };

  const onToChange = (next) => {
    setTo(next);
    resetPage();
  };

  const openRoute = (route) => {
    if (!route?.routeId) return;
    const nextParams = new URLSearchParams(searchParams.toString());
    nextParams.set("selected", String(route.routeId));
    router.replace(`/routes?${nextParams.toString()}`, { scroll: false });
  };

  const closeRoutePanel = () => {
    if (!searchParams.has("selected")) return;
    const nextParams = new URLSearchParams(searchParams.toString());
    nextParams.delete("selected");
    const query = nextParams.toString();
    router.replace(query ? `/routes?${query}` : "/routes", { scroll: false });
  };

  const openCancelDialog = (route) => {
    setCancelReason("");
    setCancelRides(true);
    setCancelTarget(route);
  };

  const closeCancelDialog = () => {
    if (cancelRoute.isPending) return;
    setCancelTarget(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Routes
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            { isPending
              ? "Loading routes."
              : status === "all"
                ? `${total} route${total === 1 ? "" : "s"} on record`
                : `${total} ${ROUTE_STATUS_LABELS[status] ?? status} route${total === 1 ? "" : "s"}` }
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={ status }
            onChange={ (event) => onStatusChange(event.target.value) }
            aria-label="Filter routes by status"
            className={ controlClass }
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select
            value={ driverId }
            onChange={ (event) => onDriverChange(event.target.value) }
            aria-label="Filter routes by driver"
            className={ `${controlClass} max-w-48` }
          >
            <option value="">All drivers</option>
            { drivers.map((driver) => (
              <option key={ driver.id } value={ driver.id }>
                { driver.name }
              </option>
            )) }
          </select>

          <input
            type="search"
            value={ origin }
            onChange={ (event) => onOriginChange(event.target.value) }
            placeholder="Search origin"
            aria-label="Filter routes by origin"
            className={ `${inputClass} w-44` }
          />

          <input
            type="search"
            value={ destination }
            onChange={ (event) => onDestinationChange(event.target.value) }
            placeholder="Search destination"
            aria-label="Filter routes by destination"
            className={ `${inputClass} w-44` }
          />

          <input
            type="date"
            value={ from }
            onChange={ (event) => onFromChange(event.target.value) }
            aria-label="Routes created from"
            className={ inputClass }
          />

          <input
            type="date"
            value={ to }
            onChange={ (event) => onToChange(event.target.value) }
            aria-label="Routes created until"
            className={ inputClass }
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        { summaryCards.map((card) => {
          const active = status === card.status;

          return (
            <button
              key={ card.label }
              type="button"
              onClick={ () => onStatusChange(card.status) }
              aria-pressed={ active }
              className={ `cursor-pointer stat-card text-left transition-shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 ${active ? "ring-2 ring-brand-500" : "hover:shadow-md"
                }` }
            >
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                { card.label }
              </p>
              <p className="mt-1.5 text-lg font-bold tracking-tight sm:text-2xl text-slate-900">
                { summaryPending ? "-" : card.value }
              </p>
              <p className="mt-0.5 text-xs text-slate-500">{ card.hint }</p>
            </button>
          );
        }) }
      </div>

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
              <TableHead>Route</TableHead>
              <TableHead className="hidden lg:table-cell">Driver</TableHead>
              <TableHead className="hidden lg:table-cell">Vehicle</TableHead>
              <TableHead className="hidden lg:table-cell">Distance</TableHead>
              <TableHead className="hidden xl:table-cell">Seats</TableHead>
              <TableHead className="hidden xl:table-cell">Rides</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden xl:table-cell">Created</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>

          { isPending && (
            <TableSkeleton
              rows={ PAGE_SIZE }
              cols={ 9 }
              mobileCols={ 3 }
              lgCols={ 6 }
            />
          ) }

          { isError && (
            <TableBody>
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={ 9 } className="p-0">
                  <QueryError error={ error } onRetry={ refetch } />
                </TableCell>
              </TableRow>
            </TableBody>
          ) }

          { !isPending && !isError && (
            <TableBody>
              { routes.map((route) => (
                <TableRow
                  key={ route.routeId }
                  onClick={ () => openRoute(route) }
                  onKeyDown={ (event) => {
                    if (event.target !== event.currentTarget) return;
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      openRoute(route);
                    }
                  } }
                  tabIndex={ 0 }
                  className="cursor-pointer focus-visible:outline-2 focus-visible:outline-brand-600"
                >
                  <TableCell>
                    <span className="block max-w-20 truncate font-medium text-slate-900 sm:max-w-40 xl:max-w-[18rem]">
                      { route.route }
                    </span>
                    <span className="block max-w-20 truncate text-xs text-slate-400 lg:hidden">
                      { route.driver }
                    </span>
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    <span className="block max-w-32 truncate text-slate-900">
                      { route.driver }
                    </span>
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    <span className="block max-w-56 truncate text-slate-900">
                      { route.vehicle }
                    </span>
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    <span className="block text-slate-900">
                      { route.distance }
                    </span>
                  </TableCell>
                  <TableCell className="hidden text-slate-700 xl:table-cell">
                    { route.seats }
                  </TableCell>
                  <TableCell className="hidden xl:table-cell">
                    <span className="block text-slate-900">
                      { route.totalRides } total
                    </span>
                  </TableCell>
                  <TableCell>
                    <span
                      className={ `badge ring-1 ring-inset ${statusStyles[route.status] ?? statusStyles.Active
                        }` }
                    >
                      <span
                        className={ `h-1.5 w-1.5 rounded-full ${statusDots[route.status] ?? statusDots.Active
                          }` }
                        aria-hidden="true"
                      />
                      { route.status }
                    </span>
                  </TableCell>
                  <TableCell className="hidden xl:table-cell">
                    { route.created }
                  </TableCell>
                  <TableCell
                    className="text-right"
                    onClick={ (event) => event.stopPropagation() }
                  >
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="text-slate-500 hover:bg-slate-100 hover:text-slate-700"
                          aria-label={ `Actions for ${route.id}` }
                        >
                          <EllipsisVertical
                            className="h-4 w-4"
                            aria-hidden="true"
                          />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="end"
                        className="w-44 rounded-lg border border-slate-200 bg-white p-1 shadow-elevated ring-0"
                      >
                        <DropdownMenuItem
                          onSelect={ () => openRoute(route) }
                          className="px-2.5 py-1.5 text-xs font-medium text-slate-600 focus:bg-slate-50 focus:text-slate-700"
                        >
                          View
                        </DropdownMenuItem>
                        { route.canCancel && (
                          <Can permission={ PERMISSIONS.RIDES_CANCEL }>
                            <DropdownMenuSeparator className="bg-slate-100" />
                            <DropdownMenuItem
                              variant="destructive"
                              onSelect={ () => openCancelDialog(route) }
                              className="px-2.5 py-1.5 text-xs font-medium"
                            >
                              Cancel route
                            </DropdownMenuItem>
                          </Can>
                        ) }
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              )) }
              { routes.length === 0 && (
                <TableRow className="hover:bg-transparent">
                  <TableCell
                    colSpan={ 9 }
                    className="py-10 text-center text-slate-500"
                  >
                    No routes match these filters.
                  </TableCell>
                </TableRow>
              ) }
            </TableBody>
          ) }
        </Table>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 px-4 py-3.5 sm:px-5">
          <p className="text-xs text-slate-500">
            Showing{ " " }
            <span className="font-semibold text-slate-700">
              { routes.length }
            </span>{ " " }
            of <span className="font-semibold text-slate-700">{ total }</span>
            { totalPages > 1 && (
              <>
                { " " }
                - Page{ " " }
                <span className="font-semibold text-slate-700">
                  { page }
                </span> of{ " " }
                <span className="font-semibold text-slate-700">
                  { totalPages }
                </span>
              </>
            ) }
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={ () => setPage((prev) => Math.max(1, prev - 1)) }
              disabled={ page <= 1 || isPlaceholderData }
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:text-slate-400 disabled:hover:bg-white"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={ () => setPage((prev) => Math.min(totalPages, prev + 1)) }
              disabled={ page >= totalPages || isPlaceholderData }
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:text-slate-400 disabled:hover:bg-white"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      <ViewRoutePanel
        open={ routePanelOpen }
        onClose={ closeRoutePanel }
        route={ panelRoute }
        isLoading={ routePanelLoading }
        error={ routePanelError ? routeDetailQuery.error : null }
      />

      <ReasonDialog
        open={ Boolean(cancelTarget) }
        onClose={ closeCancelDialog }
        title="Cancel route"
        description={
          cancelTarget
            ? `${cancelTarget.route} (${cancelTarget.id}) will be cancelled${cancelRides ? " along with its active rides" : ""
            }.`
            : undefined
        }
        confirmLabel="Cancel route"
        label="Reason"
        tone="danger"
        placeholder="Why is this route being cancelled?"
        value={ cancelReason }
        onChange={ setCancelReason }
        pending={ cancelRoute.isPending }
        onConfirm={ async (reason) => {
          await cancelRoute.mutateAsync({
            routeId: cancelTarget.routeId,
            reason,
            cancelRides,
          } as never);

          if (
            selectedId &&
            cancelTarget &&
            String(cancelTarget.routeId) === selectedId
          ) {
            closeRoutePanel();
          }
          setCancelTarget(null);
        } }
      >
        <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
          <input
            type="checkbox"
            checked={ cancelRides }
            onChange={ (event) => setCancelRides(event.target.checked) }
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-rose-600 focus:ring-rose-500"
          />
          <span>
            <span className="block text-sm font-medium text-slate-700">
              Also cancel active rides
            </span>
            <span className="mt-0.5 block text-xs text-slate-500">
              Customers on this route will have their rides cancelled. Leave
              unchecked to keep them.
            </span>
          </span>
        </label>
      </ReasonDialog>
    </div>
  );
}

function RoutesPageWithSuspense() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-slate-500">Loading routes.</div>
      }
    >
      <RoutesPage />
    </Suspense>
  );
}

export default RoutesPageWithSuspense;
