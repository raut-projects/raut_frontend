"use client";

import type { LiveRide } from "@/lib/liveRides";
import {
  LIVE_RIDE_STATUS_LABELS,
  LIVE_RIDE_TYPE_LABELS,
  formatAgo,
  formatEta,
  formatMoneyTZS,
} from "@/lib/liveRides";
import { AlertTriangle, ArrowRight, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

type LiveRidesListProps = {
  rides: LiveRide[];
  totalRideCount: number;
  issueCount: number;
  containerRef: React.RefObject<HTMLDivElement>;
  offsetY: number;
  totalHeight: number;
  itemHeight: number;
  onScroll: (e: React.UIEvent<HTMLDivElement>) => void;
  selectedRideId: string | null;
  hoveredRideId: string | null;
  onSelectRide: (ride: LiveRide) => void;
  onViewDetails: (ride: LiveRide) => void;
  onContact: (ride: LiveRide) => void;
  onHover: (rideId: string | null) => void;
};

const statusStyles: Record<LiveRide["status"], string> = {
  accepted: "bg-emerald-50 text-emerald-700",
  arrived: "bg-blue-50 text-blue-700",
  picked_up: "bg-amber-50 text-amber-700",
  near_dropoff: "bg-orange-50 text-orange-700",
  completed: "bg-slate-100 text-slate-600",
};

export default function LiveRidesList({
  rides,
  totalRideCount,
  issueCount,
  containerRef,
  offsetY,
  totalHeight,
  itemHeight,
  onScroll,
  selectedRideId,
  hoveredRideId,
  onSelectRide,
  onHover,
  onViewDetails,
  onContact,
}: LiveRidesListProps) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex shrink-0 items-center justify-between border-b border-slate-200 px-4 py-3.5">
        <div>
          <h2 className="text-sm font-semibold text-slate-950">Current live rides</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            { totalRideCount } { totalRideCount === 1 ? "ride" : "rides" } in view
          </p>
        </div>
        { issueCount > 0 && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700">
            <AlertTriangle className="size-3.5" aria-hidden="true" />
            { issueCount } { issueCount === 1 ? "issue" : "issues" }
          </span>
        ) }
      </header>

      { totalRideCount === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
          <p className="text-sm font-medium text-slate-800">No rides match these filters</p>
          <p className="mt-1 text-xs text-slate-500">Adjust a filter to see current trips.</p>
        </div>
      ) : (
        <div
          ref={ containerRef }
          onScroll={ onScroll }
          className="relative min-h-0 flex-1 overflow-y-auto p-2"
          aria-label="Ride list"
        >
          <div style={ { height: totalHeight } } />
          <div
            style={ {
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              transform: `translateY(${offsetY}px)`,
            } }
          >
            { rides.map((ride) => {
              const isSelected = ride.id === selectedRideId;
              const isHovered = ride.id === hoveredRideId;
              const customersText = ride.customers.map((customer) => customer.name).join(", ");

              return (
                <div key={ ride.id } style={ { height: itemHeight } } className="px-1.5 py-1.5">
                  <article
                    className={ `flex h-full flex-col rounded-lg border p-3 transition-[border-color,background-color,box-shadow] duration-200 ease-out ${isSelected
                      ? "border-slate-900 bg-slate-50 shadow-sm"
                      : ride.hasIssue
                        ? "border-rose-200 bg-white hover:bg-rose-50/40"
                        : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                      } ${isHovered ? "ring-2 ring-slate-900/10" : ""}` }
                    onMouseEnter={ () => onHover(ride.id) }
                    onMouseLeave={ () => onHover(null) }
                  >
                    <button
                      type="button"
                      aria-pressed={ isSelected }
                      onClick={ () => onSelectRide(ride) }
                      onFocus={ () => onHover(ride.id) }
                      onBlur={ () => onHover(null) }
                      className="min-w-0 flex-1 rounded-sm text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="flex min-w-0 items-center gap-1.5">
                          <span className="truncate text-xs font-semibold text-slate-950">{ ride.displayId }</span>
                          <span className="truncate text-[10px] text-slate-500">{ LIVE_RIDE_TYPE_LABELS[ride.type] }</span>
                        </span>
                        <Badge
                          variant={ ride.hasIssue ? "destructive" : "secondary" }
                          className={ `shrink-0 border-0 px-2 py-0.5 text-[10px] ${ride.hasIssue ? "" : statusStyles[ride.status]}` }
                        >
                          { ride.hasIssue ? "Issue" : LIVE_RIDE_STATUS_LABELS[ride.status] }
                        </Badge>
                      </span>
                      <span className="mt-2 block truncate text-xs font-medium text-slate-800">
                        { ride.driver.name }
                        <span className="font-normal text-slate-500"> · { customersText }</span>
                      </span>
                      <span className="mt-1.5 flex min-w-0 items-center gap-1 text-xs text-slate-600">
                        <MapPin className="size-3 shrink-0 text-slate-400" aria-hidden="true" />
                        <span className="truncate">{ ride.pickup.name }</span>
                        <ArrowRight className="size-3 shrink-0 text-slate-400" aria-hidden="true" />
                        <span className="truncate">{ ride.dropoff.name }</span>
                      </span>
                      <span className="mt-2 flex items-center justify-between text-[11px]">
                        <span className="text-slate-500">
                          ETA <strong className="font-semibold text-slate-800">{ formatEta(ride.etaMin) }</strong>
                          <span className="mx-1.5 text-slate-300">·</span>
                          { formatAgo(ride.statusChangedAt) }
                        </span>
                        <strong className="font-semibold text-slate-900">{ formatMoneyTZS(ride.fare.total) }</strong>
                      </span>
                    </button>
                    <div className="mt-2.5 flex items-center gap-2 border-t border-slate-100 pt-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={ () => onViewDetails(ride) }
                        className="h-7 flex-1 rounded-md text-[11px]"
                      >
                        Ride details
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        onClick={ () => onContact(ride) }
                        className="h-7 rounded-md px-3 text-[11px]"
                      >
                        Contact
                      </Button>
                    </div>
                  </article>
                </div>
              );
            }) }
          </div>
        </div>
      ) }
    </div>
  );
}
