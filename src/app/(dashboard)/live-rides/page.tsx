"use client";

import { useState, useCallback, useEffect } from "react";
import { useToast } from "@/components/toastContext";
import { useLiveRides } from "@/hooks/useLiveRides";
import { useGoogleMaps } from "@/hooks/useGoogleMaps";
import { LiveRidesFilters } from "@/components/liveRides/LiveRidesFilters";
import LiveMap from "@/components/liveRides/LiveMap";
import LiveRidesList from "@/components/liveRides/LiveRidesList";
import LiveRideDetailPanel from "@/components/liveRides/LiveRideDetailPanel";
import ContactDialog from "@/components/liveRides/ContactDialog";
import {
  FlagIssueDialog,
  OverrideFareDialog,
  EscalateDialog,
  AddNoteDialog,
} from "@/components/liveRides/actionDialogs";
import RideHistoryTimeline from "@/components/liveRides/RideHistoryTimeline";

import { useLiveRidesStore } from "@/store/liveRidesStore";
import { listLiveRides } from "@/services/liveRides";
import { Activity, AlertTriangle, ArrowUpRight, MapPinned, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  formatAgo,
  formatEta,
  formatMoneyTZS,
  LIVE_RIDE_STATUS_LABELS,
} from "@/lib/liveRides";
import type { LiveRide } from "@/lib/liveRides";
import SidePanel from "@/components/SidePanel";
import GoogleMap from "@/shared/googleMap";

type RefundOption = "full" | "partial" | "none";

const REASONS: Array<{ value: string; label: string }> = [
  { value: "driver_unavailable", label: "Driver unavailable" },
  { value: "rider_request", label: "Customer request" },
  { value: "safety_concern", label: "Safety concern" },
  { value: "system_error", label: "System error" },
  { value: "other", label: "Other" },
];

const REFUND_OPTIONS: RefundOption[] = ["full", "partial", "none"];

export default function LiveRidesPage() {
  const toast = useToast();
  const {
    permissions,
    status,
    type,
    driverQuery,
    customerQuery,
    rideId,
    issuesOnly,
    viewMode,
    vehicleType,
    setVehicleType,
    setStatus,
    setType,
    setDriverQuery,
    setCustomerQuery,
    setRideId,
    setIssuesOnly,
    setViewMode,
    filtered,
    visible,
    containerRef,
    offsetY,
    totalHeight,
    itemHeight,
    onScroll,
    selectRide,
    selectedRideId,
    connection,
    lastUpdatedAt,
    cancelRide,
    flagRide,
    addNote,
    escalate,
    overrideFare,
    getHistory,
  } = useLiveRides();

  const { status: mapsStatus, google } = useGoogleMaps();
  const mapsReady = mapsStatus === "ready" && !!google;
  const [detailRideId, setDetailRideId] = useState<string | null>(null);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [contactRideId, setContactRideId] = useState<string | null>(null);
  const [flagOpen, setFlagOpen] = useState(false);
  const [overrideOpen, setOverrideOpen] = useState(false);
  const [escalateOpen, setEscalateOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [hoveredRideId, setHoveredRideId] = useState<string | null>(null);

  const [cancelRideId, setCancelRideId] = useState<string | null>(null);
  const [cancelPending, setCancelPending] = useState(false);
  const [flagPending, setFlagPending] = useState(false);
  const [overridePending, setOverridePending] = useState(false);
  const [escalatePending, setEscalatePending] = useState(false);
  const [notePending, setNotePending] = useState(false);

  const selectedRide = filtered.find((r) => r.id === selectedRideId);
  const contactRide = filtered.find((r) => r.id === contactRideId);
  const filteredIssueCount = filtered.filter((r) => r.hasIssue).length;

  useEffect(() => {
    if (filtered.length === 0) {
      if (selectedRideId) {
        selectRide(null);
      }
      return;
    }

    if (!selectedRideId || !filtered.some((ride) => ride.id === selectedRideId)) {
      selectRide(filtered[0].id);
    }
  }, [filtered, selectedRideId, selectRide]);

  const handleSelectRide = useCallback((ride: LiveRide) => {
    selectRide(ride.id);
    setDetailRideId(null);
  }, [selectRide]);

  const handleMapRideClick = useCallback((rideId: string) => {
    const ride = filtered.find((item) => item.id === rideId);
    if (ride) {
      selectRide(ride.id);
      setDetailRideId(null);
    }
  }, [filtered, selectRide]);

  const handleViewDetails = useCallback((ride: LiveRide) => {
    selectRide(ride.id);
    setDetailRideId(ride.id);
  }, [selectRide]);

  const handleContact = useCallback((ride: LiveRide) => {
    selectRide(ride.id);
    setContactRideId(ride.id);
    setContactOpen(true);
  }, [selectRide]);

  const handleCancel = useCallback((ride: LiveRide) => {
    setCancelRideId(ride.id);
    setCancelOpen(true);
  }, [setCancelRideId, setCancelOpen]);

  const handleFlag = useCallback((_ride: LiveRide) => {
    setFlagOpen(true);
  }, []);

  const handleConfirmCancel = useCallback(
    (reason, refund, partialPercent, penalize) => {
      if (!cancelRideId) return;
      setCancelPending(true);
      cancelRide(cancelRideId, reason, refund, partialPercent, penalize);
      toast.success("Ride cancelled.");
      setCancelOpen(false);
      setCancelRideId(null);
      setCancelPending(false);
    },
    [cancelRideId, cancelRide, toast],
  );

  const handleConfirmFlag = useCallback(
    (reason, severity) => {
      if (!selectedRideId) return;
      setFlagPending(true);
      flagRide(selectedRideId, reason);
      toast.success(`Ride flagged (${severity}).`);
      setFlagOpen(false);
      setFlagPending(false);
    },
    [selectedRideId, flagRide, toast],
  );

  const handleConfirmOverride = useCallback(
    (amount, reason) => {
      if (!selectedRideId) return;
      setOverridePending(true);
      overrideFare(selectedRideId, amount, reason);
      toast.success("Fare overridden.");
      setOverrideOpen(false);
      setOverridePending(false);
    },
    [selectedRideId, overrideFare, toast],
  );

  const handleConfirmEscalate = useCallback(
    (note) => {
      if (!selectedRideId) return;
      setEscalatePending(true);
      escalate(selectedRideId, note);
      toast.success("Escalated to Platform Manager.");
      setEscalateOpen(false);
      setEscalatePending(false);
    },
    [selectedRideId, escalate, toast],
  );

  const handleConfirmAddNote = useCallback(
    (text) => {
      if (!selectedRideId) return;
      setNotePending(true);
      addNote(selectedRideId, text);
      toast.success("Note added.");
      setNoteOpen(false);
      setNotePending(false);
    },
    [selectedRideId, addNote, toast],
  );

  const showMap = viewMode === "map" || viewMode === "both";
  const showList = viewMode === "list" || viewMode === "both";

  const [refreshing, setRefreshing] = useState(false);
  const rides = useLiveRidesStore((s) => s.rides);
  const setRides = useLiveRidesStore((s) => s.setRides);
  const setLastUpdatedAt = useLiveRidesStore((s) => s.setLastUpdatedAt);
  const activeCount = rides.filter((r) => r.status !== "completed").length;
  const issueCount = rides.filter((r) => r.hasIssue).length;

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const refreshedRides = await listLiveRides({
        status,
        type,
        driverQuery,
        customerQuery,
        rideId,
        issuesOnly,
      });
      setRides(refreshedRides);
      setLastUpdatedAt(new Date().toISOString());
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not refresh live rides.");
    } finally {
      setRefreshing(false);
    }
  };

  const connectionLabel = connection === "mock"
    ? "Demo feed"
    : connection === "connected"
      ? "Connected"
      : connection === "connecting"
        ? "Connecting"
        : "Disconnected";
  const connectionTone = connection === "disconnected"
    ? "bg-rose-50 text-rose-700"
    : connection === "connecting"
      ? "bg-amber-50 text-amber-700"
      : "bg-emerald-50 text-emerald-700";

  const [reason, setReason] = useState<"driver_unavailable" | "rider_request" | "safety_concern" | "system_error" | "other">("driver_unavailable");
  const [otherReason, setOtherReason] = useState("");
  const [refund, setRefund] = useState<RefundOption>("full");
  const [partialPercent, setPartialPercent] = useState(50);
  const [penalizeDriver, setPenalizeDriver] = useState(false);

  const full = reason === "other" ? otherReason : REASONS.find((r) => r.value === reason)?.label || reason;

  const closeCancelPanel = useCallback(() => {
    setCancelOpen(false);
    setCancelRideId(null);
    setReason("driver_unavailable");
    setOtherReason("");
    setRefund("full");
    setPartialPercent(50);
    setPenalizeDriver(false);
  }, [
    setCancelOpen,
    setCancelRideId,
    setReason,
    setOtherReason,
    setRefund,
    setPartialPercent,
    setPenalizeDriver,
  ]);

  return (
    <div className="space-y-4">
      <header className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <MapPinned className="size-5 text-slate-500" aria-hidden="true" />
            <h1 className="text-2xl font-semibold tracking-tight text-slate-950">Live rides</h1>
            <span className={ `inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-semibold ${connectionTone}` } role="status">
              <span className={ `size-1.5 rounded-full ${connection === "disconnected" ? "bg-rose-600" : connection === "connecting" ? "bg-amber-500" : "bg-emerald-600"}` } />
              { connectionLabel }
            </span>
          </div>
          <p className="mt-1.5 text-sm text-slate-500">
            Monitor trips and spot exceptions across Dar es Salaam.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Activity className="size-4 text-slate-400" aria-hidden="true" />
            <span><strong className="font-semibold text-slate-900">{ activeCount }</strong> active</span>
          </div>
          <span className="hidden h-5 w-px bg-slate-200 sm:block" />
          <div className={ `flex items-center gap-1.5 text-sm ${issueCount ? "text-rose-700" : "text-slate-500"}` }>
            <AlertTriangle className="size-4" aria-hidden="true" />
            <span><strong className="font-semibold">{ issueCount }</strong> issues</span>
          </div>
          <span className="hidden h-5 w-px bg-slate-200 sm:block" />
          <span className="text-xs text-slate-500">Updated { formatAgo(lastUpdatedAt) }</span>
          <Button
            size="sm"
            variant="outline"
            onClick={ handleRefresh }
            disabled={ refreshing }
            className="h-9 gap-2 rounded-lg px-3"
          >
            <RefreshCw className={ `size-3.5 ${refreshing ? "animate-spin" : ""}` } aria-hidden="true" />
            { refreshing ? "Refreshing" : "Refresh" }
          </Button>
        </div>
      </header>

      <div className="rounded-xl border border-slate-200 bg-white px-3 py-3 sm:px-4">
        <LiveRidesFilters
          status={ status }
          type={ type }
          vehicleType={ vehicleType }
          onVehicleTypeChange={ setVehicleType }
          driverQuery={ driverQuery }
          customerQuery={ customerQuery }
          rideId={ rideId }
          issuesOnly={ issuesOnly }
          viewMode={ viewMode }
          rides={ filtered }
          onStatusChange={ setStatus }
          onTypeChange={ setType }
          onDriverChange={ setDriverQuery }
          onCustomerChange={ setCustomerQuery }
          onRideIdChange={ setRideId }
          onIssuesToggle={ setIssuesOnly }
          onViewModeChange={ setViewMode }
          onDriverSelect={ (name) => setDriverQuery(name) }
          onCustomerSelect={ (name) => setCustomerQuery(name) }
        />
      </div>

      <div className={ `grid gap-4 ${viewMode === "both"
        ? "grid-cols-1 xl:h-[min(72vh,720px)] xl:min-h-140 xl:grid-cols-[minmax(0,1.65fr)_minmax(340px,0.82fr)]"
        : "h-[min(72vh,720px)] min-h-140 grid-cols-1"
        }` }>
        { showMap && (
          <section className="relative min-h-140 overflow-hidden rounded-xl border border-slate-200 bg-white" aria-label="Live ride map">
            {/* <LiveMap
              rides={ filtered }
              selectedRideId={ selectedRideId }
              hoveredRideId={ hoveredRideId }
              onRideClick={ handleMapRideClick }
              onRideHover={ setHoveredRideId }
              google={ google }
              hasGoogleMaps={ mapsReady }
            /> */}
            { selectedRide &&
            selectedRide.pickup.lat !== 0 &&
            selectedRide.pickup.lng !== 0 &&
            selectedRide.dropoff.lat !== 0 &&
            selectedRide.dropoff.lng !== 0 ? (
              <GoogleMap
                src={ `https://www.google.com/maps?output=embed&saddr=${selectedRide.pickup.lat},${selectedRide.pickup.lng}&daddr=${selectedRide.dropoff.lat},${selectedRide.dropoff.lng}` }
                height="100%"
                className="h-full"
                pickupLat={ selectedRide.pickup.lat }
                pickupLng={ selectedRide.pickup.lng }
                dropoffLat={ selectedRide.dropoff.lat }
                dropoffLng={ selectedRide.dropoff.lng }
              />
            ) : (
              <div className="flex h-87.5 items-center justify-center rounded-xl border border-dashed">
                <p className="text-sm text-muted-foreground">
                  Location coordinates are unavailable.
                </p>
              </div>
            ) }
            { selectedRide && (
              <div className="absolute inset-x-3 bottom-3 z-10 rounded-xl border border-slate-200 bg-white p-3.5 shadow-lg shadow-slate-900/10 sm:inset-x-auto sm:left-4 sm:bottom-4 sm:w-[min(420px,calc(100%-2rem))]">
                <div className="flex items-start justify-between gap-3" aria-live="polite">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-slate-950">{ selectedRide.displayId }</span>
                      <Badge variant={ selectedRide.hasIssue ? "destructive" : "secondary" } className="text-[10px]">
                        { selectedRide.hasIssue ? "Needs attention" : LIVE_RIDE_STATUS_LABELS[selectedRide.status] }
                      </Badge>
                    </div>
                    <p className="mt-1 truncate text-sm text-slate-600">
                      { selectedRide.driver.name } <span className="text-slate-400">·</span> { selectedRide.pickup.name } <span aria-hidden="true">→</span> { selectedRide.dropoff.name }
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-semibold text-slate-950">{ formatEta(selectedRide.etaMin) }</p>
                    <p className="text-[11px] text-slate-500">{ formatMoneyTZS(selectedRide.fare.total) }</p>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
                  <span className="text-xs text-slate-500">{ formatAgo(selectedRide.statusChangedAt) }</span>
                  <Button size="sm" onClick={ () => handleViewDetails(selectedRide) } className="h-8 gap-1.5 rounded-lg px-3 text-xs">
                    Ride details <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            ) }
          </section>
        ) }
        { showList && (
          <section className="min-h-140 overflow-hidden rounded-xl border border-slate-200 bg-white" aria-label="Current live rides">
            <LiveRidesList
              rides={ visible }
              totalRideCount={ filtered.length }
              issueCount={ filteredIssueCount }
              containerRef={ containerRef }
              offsetY={ offsetY }
              totalHeight={ totalHeight }
              itemHeight={ itemHeight }
              onScroll={ onScroll }
              selectedRideId={ selectedRideId }
              hoveredRideId={ hoveredRideId }
              onSelectRide={ handleSelectRide }
              onViewDetails={ handleViewDetails }
              onContact={ handleContact }
              onHover={ setHoveredRideId }
            />
          </section>
        ) }
      </div>

      { selectedRide && (
        <LiveRideDetailPanel
          ride={ selectedRide }
          open={ detailRideId === selectedRide.id }
          onClose={ () => {
            setDetailRideId(null);
          } }
          canManage={ permissions.canManage }
          canEscalateNote={ permissions.canEscalateNote }
          onCancel={ () => handleCancel(selectedRide) }
          onContactBoth={ () => handleContact(selectedRide) }
          onFlag={ () => handleFlag(selectedRide) }
          onOverrideFare={ () => setOverrideOpen(true) }
          onEscalate={ () => setEscalateOpen(true) }
          onAddNote={ () => setNoteOpen(true) }
          onViewHistory={ () => setHistoryOpen(true) }
        />
      ) }

      { cancelOpen && cancelRideId && selectedRide && (
        <section className="cancelRideDialogue">
          <SidePanel
            open={ cancelOpen }
            onClose={ closeCancelPanel }
            title={ `Cancel ride ${cancelRideId}` }
            description="Provide a reason and refund options. This action cannot be undone."
            footer={
              <div className="flex items-center justify-between gap-2">
                <Button variant="outline" onClick={ closeCancelPanel } disabled={ cancelPending }>
                  Back
                </Button>
                <Button
                  variant="destructive"
                  disabled={ cancelPending || (reason === "other" && !otherReason) }
                  onClick={ () => handleConfirmCancel(full, refund, partialPercent, penalizeDriver) }
                >
                  { cancelPending ? "Cancelling..." : "Confirm cancellation" }
                </Button>
              </div>
            }
          >
            <div className="space-y-5">
              <div>
                <p className="text-xs font-semibold text-slate-900 mb-2">Reason</p>
                <div className="space-y-1.5">
                  { REASONS.map((r) => (
                    <button
                      key={ r.value }
                      onClick={ () => setReason(r.value as any) }
                      className={ `w-full rounded-lg border px-3 py-2 text-sm text-left transition-colors ${reason === r.value
                        ? "border-brand-500 bg-brand-50 text-brand-700"
                        : "border-slate-200 text-slate-700 hover:bg-slate-50"
                        }` }
                    >
                      { r.label }
                    </button>
                  )) }
                  { reason === "other" && (
                    <div className="mt-2">
                      <input
                        value={ otherReason }
                        onChange={ (e) => setOtherReason(e.target.value) }
                        placeholder="Specify the reason..."
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 focus:border-brand-400 focus:outline-none focus:ring-1 focus:ring-brand-500"
                      />
                    </div>
                  ) }
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-900 mb-2">Refund option</p>
                <div className="space-y-1.5">
                  { REFUND_OPTIONS.map((opt) => (
                    <button
                      key={ opt }
                      onClick={ () => setRefund(opt) }
                      className={ `w-full rounded-lg border px-3 py-2 text-sm text-left transition-colors ${refund === opt
                        ? "border-brand-500 bg-brand-50 text-brand-700"
                        : "border-slate-200 text-slate-700 hover:bg-slate-50"
                        }` }
                    >
                      { opt === "full" ? "Full refund to customer" : opt === "partial" ? `Partial refund: ${partialPercent}%` : "No refund" }
                    </button>
                  )) }
                  { refund === "partial" && (
                    <div className="mt-2 flex items-center gap-2">
                      <input
                        type="number"
                        min={ 0 }
                        max={ 100 }
                        value={ partialPercent }
                        onChange={ (e) => setPartialPercent(Math.min(100, Math.max(0, Number(e.target.value || 0)))) }
                        className="w-20 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm text-slate-700 focus:border-brand-400 focus:outline-none"
                      />
                      <span className="text-xs text-slate-500">percent</span>
                    </div>
                  ) }
                </div>
              </div>

              <div className="flex items-start gap-2">
                <input
                  id="penalize"
                  type="checkbox"
                  checked={ penalizeDriver }
                  onChange={ (e) => setPenalizeDriver(e.target.checked) }
                  className="rounded border-slate-300 text-brand-600 focus:ring-brand-500 mt-0.5"
                />
                <label htmlFor="penalize" className="text-sm text-slate-700">
                  Penalize driver (if at fault)
                </label>
              </div>

              <Separator />
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-500 mt-0.5" />
                <p className="text-xs text-rose-600">
                  Cancelling a ride notifies the driver and customer and triggers the selected refund.
                </p>
              </div>
            </div>
          </SidePanel>
        </section>
      ) }
      { contactOpen && contactRide && (
        <ContactDialog open={ contactOpen } onClose={ () => {
          setContactOpen(false);
          setContactRideId(null);
        } }
        ride={ contactRide }
        />
      ) }
      { flagOpen && selectedRide && (
        <FlagIssueDialog
          open={ flagOpen }
          onClose={ () => setFlagOpen(false) }
          pending={ flagPending }
          onConfirm={ handleConfirmFlag }
        />
      ) }
      { overrideOpen && selectedRide && (
        <OverrideFareDialog
          open={ overrideOpen }
          onClose={ () => setOverrideOpen(false) }
          pending={ overridePending }
          currentFare={ selectedRide.fare.total }
          onConfirm={ handleConfirmOverride }
        />
      ) }
      { escalateOpen && selectedRide && (
        <EscalateDialog
          open={ escalateOpen }
          onClose={ () => setEscalateOpen(false) }
          pending={ escalatePending }
          onConfirm={ handleConfirmEscalate }
        />
      ) }
      { noteOpen && selectedRide && (
        <AddNoteDialog
          open={ noteOpen }
          onClose={ () => setNoteOpen(false) }
          pending={ notePending }
          onConfirm={ handleConfirmAddNote }
        />
      ) }
      { historyOpen && selectedRide && (
        <RideHistoryTimeline
          open={ historyOpen }
          onClose={ () => setHistoryOpen(false) }
          rideId={ selectedRide.id }
          getHistory={ getHistory }
        />
      ) }
    </div>
  );
}
