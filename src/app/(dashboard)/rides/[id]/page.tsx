"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CarFront,
  Check,
  ChevronDown,
  CircleAlert,
  Clock3,
  Copy,
  CreditCard,
  Phone,
  Route as RouteIcon,
  Scale,
  ShieldCheck,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { QueryError } from "@/components/queryStates";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useRideDetail } from "@/hooks/useRides";
import { useSubmitTripToLatra } from "@/hooks/useAdminActions";
import { useToast } from "@/components/toastContext";
import { Can } from "@/components/Can";
import { PERMISSIONS } from "@/lib/permissions";
import { formatMoney } from "@/services/mappers";
import GoogleMap from "@/shared/googleMap";

/* ----------------------------- helpers ----------------------------- */

const statusTone: Record<string, string> = {
  Pending: "bg-amber-50 text-amber-700 ring-amber-600/20",
  "In transit": "bg-brand-50 text-brand-700 ring-brand-600/20",
  Delivered: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  Cancelled: "bg-slate-100 text-slate-600 ring-slate-500/20",
};

// How far along the route line the car marker sits.
const statusProgress: Record<string, number> = {
  Pending: 0,
  "In transit": 50,
  Delivered: 100,
  Cancelled: 0,
};

function money(value: number | null | undefined) {
  return value === null || value === undefined ? "-" : formatMoney(value);
}

function valueOrDash(value: string | number | boolean | null | undefined) {
  if (value === null || value === undefined || value === "") return "-";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return String(value);
}

/* --------------------------- small pieces --------------------------- */

function CopyButton({ value, label }: { value?: string | null; label: string }) {
  const toast = useToast();
  if (!value) return null;
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      aria-label={ `Copy ${label}` }
      className="h-6 rounded-full px-2 text-xs text-slate-500 hover:bg-slate-100 hover:text-slate-900"
      onClick={ async () => {
        await navigator.clipboard.writeText(value);
        toast.success(`${label} copied.`);
      } }
    >
      <Copy className="mr-1 h-3 w-3" />
      Copy
    </Button>
  );
}

function Info({
  label,
  value,
  copyLabel,
}: {
  label: string;
  value: React.ReactNode;
  copyLabel?: string;
}) {
  const text = typeof value === "string" ? value : null;
  return (
    <div className="min-w-0 space-y-0.5">
      <p className="type-meta">{ label }</p>
      <div className="flex items-center gap-1 text-sm font-medium text-slate-900">
        <span className="wrap-break-words">{ value ?? "-" }</span>
        { copyLabel && text && text !== "-" ? <CopyButton value={ text } label={ copyLabel } /> : null }
      </div>
    </div>
  );
}

/** Bento panel. `tone` lets one or two panels stand out without changing the palette. */
function Panel({
  title,
  icon: Icon,
  action,
  tone = "default",
  className = "",
  children,
}: {
  title?: string;
  icon?: LucideIcon;
  action?: React.ReactNode;
  tone?: "default" | "muted" | "brand";
  className?: string;
  children: React.ReactNode;
}) {
  const tones = {
    default: "bg-white border-slate-200",
    muted: "bg-slate-50 border-slate-200",
    brand: "bg-brand-600 border-brand-600 text-white",
  } as const;
  return (
    <section className={ `rounded-2xl border p-5 shadow-sm ${tones[tone]} ${className}` }>
      { title ? (
        <header className="mb-4 flex items-center justify-between gap-2">
          <h2
            className={ `flex items-center gap-2 text-sm font-semibold ${tone === "brand" ? "text-white" : "text-slate-900"
              }` }
          >
            { Icon ? (
              <span
                className={ `flex h-7 w-7 items-center justify-center rounded-full ${tone === "brand" ? "bg-white/15 text-white" : "bg-slate-100 text-slate-600"
                  }` }
              >
                <Icon className="h-3.5 w-3.5" />
              </span>
            ) : null }
            { title }
          </h2>
          { action }
        </header>
      ) : null }
      { children }
    </section>
  );
}

function Person({
  role,
  name,
  phone,
  accent,
  children,
}: {
  role: string;
  name?: string | null;
  phone?: string | null;
  accent: "brand" | "emerald";
  children?: React.ReactNode;
}) {
  const avatar =
    accent === "brand" ? "bg-brand-50 text-brand-700" : "bg-emerald-50 text-emerald-700";
  return (
    <div className="rounded-2xl bg-slate-50 p-4">
      <div className="flex items-center gap-3">
        <div
          className={ `flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold ${avatar}` }
        >
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
            />
          </svg>
        </div>
        <div className="min-w-0">
          <p className="text-xs text-slate-500">{ role }</p>
          <p className="truncate text-sm font-semibold text-slate-900">{ valueOrDash(name) }</p>
        </div>
        { phone ? (
          <a
            href={ `tel:${phone}` }
            aria-label={ `Call ${name ?? role}` }
            className="ml-auto flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-slate-600 ring-1 ring-slate-200 transition-colors hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
          >
            <Phone className="h-4 w-4" />
          </a>
        ) : null }
      </div>
      { phone ? <p className="mt-3 text-sm text-slate-700">{ phone }</p> : null }
      { children ? <div className="mt-3 grid gap-3 sm:grid-cols-2">{ children }</div> : null }
    </div>
  );
}

// function RouteLine({
//   pickup,
//   dropoff,
//   progress,
//   cancelled,
// }: {
//   pickup: string;
//   dropoff: string;
//   progress: number;
//   cancelled: boolean;
// }) {
//   return (
//     <div
//       className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-5"
//       style={ {
//         backgroundImage: "radial-gradient(circle, rgb(203 213 225 / 0.7) 1px, transparent 1px)",
//         backgroundSize: "18px 18px",
//       } }
//     >
//       <div className="relative h-24">
//         <svg
//           viewBox="0 0 600 96"
//           preserveAspectRatio="none"
//           className="absolute inset-0 h-full w-full"
//           aria-hidden="true"
//         >
//           <path
//             d="M 16 72 C 160 72, 180 20, 300 24 S 460 76, 584 24"
//             fill="none"
//             strokeWidth="3"
//             strokeLinecap="round"
//             strokeDasharray="2 8"
//             className="stroke-slate-300"
//             vectorEffect="non-scaling-stroke"
//           />
//           <path
//             d="M 16 72 C 160 72, 180 20, 300 24 S 460 76, 584 24"
//             fill="none"
//             strokeWidth="3"
//             strokeLinecap="round"
//             pathLength={ 100 }
//             strokeDasharray={ `${cancelled ? 0 : progress} 100` }
//             className="stroke-brand-600"
//             vectorEffect="non-scaling-stroke"
//           />
//         </svg>
//         <span className="absolute bottom-3 left-0 h-4 w-4 rounded-full border-4 border-white bg-brand-600 shadow ring-1 ring-brand-600/30" />
//         <span className="absolute right-0 top-3 h-4 w-4 rounded-full border-4 border-white bg-emerald-600 shadow ring-1 ring-emerald-600/30" />
//         { !cancelled && progress > 0 && progress < 100 ? (
//           <span
//             className="absolute top-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-brand-700 shadow ring-1 ring-slate-200"
//             style={ { left: `${progress}%` } }
//           >
//             <CarFront className="h-4 w-4" />
//           </span>
//         ) : null }
//       </div>
//       <div className="mt-4 grid gap-4 sm:grid-cols-2">
//         <div className="min-w-0">
//           <p className="type-meta">Pickup</p>
//           <p className="text-sm font-semibold text-slate-900">{ valueOrDash(pickup) }</p>
//         </div>
//         <div className="min-w-0 sm:text-right">
//           <p className="type-meta">Drop-off</p>
//           <p className="text-sm font-semibold text-slate-900">{ valueOrDash(dropoff) }</p>
//         </div>
//       </div>
//     </div>
//   );
// }

type TimelineEvent = {
  key: string;
  label: string;
  at: string | null;
  atLabel: string;
  state: "complete" | "pending" | "cancelled" | "unavailable";
};

function Timeline({
  events,
  cancelledBy,
  cancellationReason,
}: {
  events: TimelineEvent[];
  cancelledBy: string | null;
  cancellationReason: string | null;
}) {
  return (
    <div>
      <ol>
        { events.map((event, index) => {
          const done = event.state === "complete" || event.state === "cancelled";
          const last = index === events.length - 1;
          return (
            <li key={ event.key } className="flex gap-3">
              <div className="flex flex-col items-center">
                <span
                  className={ `flex h-6 w-6 items-center justify-center rounded-full ${done ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-400"
                    }` }
                >
                  { done ? <Check className="h-3.5 w-3.5" /> : <Clock3 className="h-3.5 w-3.5" /> }
                </span>
                { !last ? (
                  <span className={ `my-1 w-0.5 flex-1 ${done ? "bg-brand-600/40" : "bg-slate-200"}` } />
                ) : null }
              </div>
              <div className={ last ? "" : "pb-5" }>
                <p className={ `text-sm font-medium ${done ? "text-slate-900" : "text-slate-500"}` }>
                  { event.label }
                </p>
                <p className="type-meta">{ event.atLabel }</p>
              </div>
            </li>
          );
        }) }
      </ol>
      { cancelledBy || cancellationReason ? (
        <div className="mt-4 grid gap-3 rounded-2xl bg-slate-50 p-4 sm:grid-cols-2">
          <Info label="Cancelled by" value={ valueOrDash(cancelledBy) } />
          <Info label="Cancellation reason" value={ valueOrDash(cancellationReason) } />
        </div>
      ) : null }
    </div>
  );
}

function FareSplit({
  driver,
  commission,
  levy,
}: {
  driver?: number | null;
  commission?: number | null;
  levy?: number | null;
}) {
  const parts = [
    { label: "Driver earnings", value: driver ?? 0, bar: "bg-brand-600", dot: "bg-brand-600" },
    { label: "Platform commission", value: commission ?? 0, bar: "bg-emerald-500", dot: "bg-emerald-500" },
    { label: "LATRA levy", value: levy ?? 0, bar: "bg-amber-400", dot: "bg-amber-400" },
  ];
  const total = parts.reduce((sum, p) => sum + Math.max(p.value, 0), 0);
  if (total <= 0) return null;
  return (
    <div>
      <div className="flex h-3 overflow-hidden rounded-full bg-slate-100">
        { parts.map((p) =>
          p.value > 0 ? (
            <span
              key={ p.label }
              className={ `${p.bar} first:rounded-l-full last:rounded-r-full` }
              style={ { width: `${(p.value / total) * 100}%` } }
              title={ `${p.label}: ${money(p.value)}` }
            />
          ) : null
        ) }
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        { parts.map((p) => (
          <div key={ p.label } className="flex items-start gap-2">
            <span className={ `mt-1.5 h-2 w-2 shrink-0 rounded-full ${p.dot}` } />
            <div>
              <p className="type-meta">{ p.label }</p>
              <p className="text-sm font-semibold text-slate-900">{ money(p.value) }</p>
            </div>
          </div>
        )) }
      </div>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-10 w-72 rounded-xl" />
      <div className="grid gap-4 lg:grid-cols-12">
        <Skeleton className="h-72 rounded-3xl lg:col-span-8" />
        <Skeleton className="h-72 rounded-3xl lg:col-span-4" />
      </div>
      <div className="grid gap-4 lg:grid-cols-12">
        <Skeleton className="h-64 rounded-3xl lg:col-span-5" />
        <Skeleton className="h-64 rounded-3xl lg:col-span-7" />
      </div>
    </div>
  );
}

/* ------------------------------- page ------------------------------- */

export default function RideDetailPage() {
  const params = useParams<{ id: string }>();
  const rideId = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const { data: ride, isPending, isError, error, refetch } = useRideDetail(rideId);
  const submitTripToLatra = useSubmitTripToLatra();
  const [technicalOpen, setTechnicalOpen] = useState(false);

  if (isPending) return <div className="p-1"><DetailSkeleton /></div>;
  if (isError || !ride) {
    return (
      <div className="space-y-4">
        <Link
          href="/rides"
          className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to rides
        </Link>
        <QueryError error={ error } onRetry={ refetch } />
      </div>
    );
  }

  const fin = ride.financial;
  const recon = ride.pricingBreakdown?.reconciliation;
  const status = ride.overview.status;
  const cancelled = status === "Cancelled";
  const latraSubmitted = ride.compliance.latraSubmitted === true;
  const routeId = ride.journey.routeId;
  const routeHref =
    routeId && routeId !== "00000000-0000-0000-0000-000000000000"
      ? `/routes?selected=${encodeURIComponent(routeId)}`
      : null;

  return (
    <div className="space-y-4">
      {/* ------------------------------ header ------------------------------ */ }
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2">
          <Link
            href="/rides"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to rides
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Ride
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className={ `rounded-full ring-1 ring-inset ${statusTone[status] ?? statusTone.Pending}` }
            >
              { status }
            </Badge>
            <Badge variant="outline" className="rounded-full bg-slate-50 text-slate-700">
              { ride.overview.modeLabel }
            </Badge>
            { ride.overview.isShared ? (
              <Badge variant="outline" className="rounded-full bg-brand-50 text-brand-700">
                Shared
              </Badge>
            ) : null }
            <span className="text-sm text-slate-500">
              Created { ride.overview.createdAtLabel } · Requested { ride.overview.requestedAtLabel }
            </span>
          </div>
        </div>

        <Can permission={ PERMISSIONS.COMPLIANCE_TRIPS_SUBMIT }>
          <Button
            variant="default"
            disabled={ latraSubmitted || submitTripToLatra.isPending }
            onClick={ () =>
              ride.overview.id && submitTripToLatra.mutate({ rideId: ride.overview.id })
            }
          >
            { submitTripToLatra.isPending
              ? "Submitting..."
              : latraSubmitted
                ? "Submitted to LATRA"
                : "Submit to LATRA" }
          </Button>
        </Can>
      </div>

      {/* -------------------- row 1: journey + fare hero -------------------- */ }
      <div className="grid gap-4 lg:grid-cols-12">
        <Panel
          title="Journey"
          icon={ CarFront }
          className="lg:col-span-8"
          action={
            routeHref ? (
              <Button asChild variant="outline" size="sm">
                <Link href={ routeHref }>
                  <RouteIcon className="h-3.5 w-3.5" />
                  View route
                </Link>
              </Button>
            ) : undefined
          }
        >
          {/* <RouteLine
            pickup={ ride.journey.pickupName }
            dropoff={ ride.journey.dropoffName }
            progress={ statusProgress[status] ?? 0 }
            cancelled={ cancelled }
          /> */}
          { ride.journey.pickupLat !== null &&
            ride.journey.pickupLng !== null &&
            ride.journey.dropoffLat !== null &&
            ride.journey.dropoffLng !== null ? (
            <GoogleMap
              src={ `https://www.google.com/maps?output=embed&saddr=${ride.journey.pickupLat},${ride.journey.pickupLng}&daddr=${ride.journey.dropoffLat},${ride.journey.dropoffLng}` }
              height="280px"
              className="mt-4"
              pickupLat={ ride.journey.pickupLat }
              pickupLng={ ride.journey.pickupLng }
              dropoffLat={ ride.journey.dropoffLat }
              dropoffLng={ ride.journey.dropoffLng }
            />
          ) : (
            <div className="mt-4 flex h-64 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 text-sm text-slate-500">
              Pickup or drop-off coordinates are unavailable.
            </div>
          ) }
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Info label="Ride type" value={ ride.overview.modeLabel } />
            <Info label="Seats requested" value={ String(ride.overview.seatsRequested) } />
            <Info label="Shared" value={ ride.overview.isShared ? "Yes" : "No" } />
            {/* <Info label="Route ID" value={ valueOrDash(ride.journey.routeId) } copyLabel="Route ID" /> */ }
          </div>
        </Panel>

        <Panel tone="brand" title="Rider pays" icon={ Wallet } className="flex flex-col lg:col-span-4">
          <p className="text-4xl text-amber-50 font-bold tracking-tight">{ money(fin.riderPayableTzs) }</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
              { ride.payment.status }
            </span>
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
              { ride.payment.method }
            </span>
          </div>
          <dl className="mt-auto space-y-2 pt-6 text-sm">
            <div className="flex justify-between gap-2 border-t border-white/20 pt-3">
              <dt className="text-white/70">Promotion discount</dt>
              <dd className="font-medium">{ money(fin.promoDiscountTzs) }</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-white/70">Platform subsidy</dt>
              <dd className="font-medium">{ money(fin.platformSubsidyTzs) }</dd>
            </div>
          </dl>
        </Panel>
      </div>

      {/* ------------- row 2: people, then timeline ------------- */ }
      <div className="grid gap-4 lg:grid-cols-12">
        <Panel title="Rider and driver" icon={ Users } className="lg:col-span-7">
          <div className="grid gap-3 md:grid-cols-2">
            <Person role="Rider" name={ ride.rider.name } phone={ ride.rider.phone } accent="brand">
              {/* <Info label="Rider ID" value={ valueOrDash(ride.rider.id) } copyLabel="Rider ID" /> */ }
            </Person>

            { ride.driver.isAssigned ? (
              <Person role="Driver" name={ ride.driver.name } phone={ ride.driver.phone } accent="emerald">
                {/* <Info label="Driver ID" value={ valueOrDash(ride.driver.id) } copyLabel="Driver ID" /> */ }
                {/* <Info
                  label="Assigned driver ID"
                  value={ valueOrDash(ride.driver.assignedId) }
                  copyLabel="Assigned driver ID"
                /> */}
              </Person>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center">
                <p className="text-sm font-medium text-slate-900">Driver not assigned</p>
                <p className="mt-1 text-sm text-slate-500">No driver was assigned to this ride.</p>
              </div>
            ) }
          </div>

          { ride.driver.isAssigned ? (
            <div className="mt-3 grid gap-4 rounded-2xl border border-slate-200 p-4 sm:grid-cols-3">
              <Info
                label="Vehicle"
                value={ [ride.driver.vehicleMake, ride.driver.vehicleModel].filter(Boolean).join(" ") || "-" }
              />
              <Info label="Plate number" value={ valueOrDash(ride.driver.vehiclePlate) } />
              <Info label="Vehicle type" value={ valueOrDash(ride.driver.vehicleType) } />
            </div>
          ) : null }
        </Panel>

        <Panel title="Ride timeline" icon={ Clock3 } className="lg:col-span-5">
          <Timeline
            events={ ride.timeline.events }
            cancelledBy={ ride.timeline.cancelledBy }
            cancellationReason={ ride.timeline.cancellationReason }
          />
        </Panel>
      </div>

      {/* ----------- row 3: money breakdown + compliance ----------- */ }
      <div className="grid gap-4 lg:grid-cols-12">
        <Panel title="Where the fare goes" icon={ Wallet } className="lg:col-span-7">
          <FareSplit
            driver={ fin.driverEarningTzs }
            commission={ fin.platformCommissionTzs }
            levy={ fin.latraLevyTzs }
          />
          { recon ? (
            <div className="mt-5 rounded-2xl bg-slate-50 p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <Scale className="h-4 w-4 text-slate-500" />
                  Financial reconciliation
                </p>
                <Badge
                  variant="outline"
                  className={ `rounded-full ${recon.balanced ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                    }` }
                >
                  { recon.balanced ? "Balanced" : "Unbalanced" }
                </Badge>
              </div>
              <p className="mt-2 text-sm text-slate-600">{ recon.equation ?? "-" }</p>
              <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200">
                  <p className="text-slate-500">Left side</p>
                  <p className="font-medium text-slate-900">{ money(recon.leftSide) }</p>
                </div>
                <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200">
                  <p className="text-slate-500">Right side</p>
                  <p className="font-medium text-slate-900">{ money(recon.rightSide) }</p>
                </div>
              </div>
            </div>
          ) : null }
        </Panel>

        <Panel title="Payment and compliance" icon={ CreditCard } className="lg:col-span-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Info label="Payment method" value={ ride.payment.method } />
            <Info label="Payment status" value={ ride.payment.status } />
          </div>

          <div className="mt-4 rounded-2xl bg-slate-50 p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <ShieldCheck className="h-4 w-4 text-slate-500" />
                LATRA
              </p>
              <Badge
                variant="outline"
                className={ `rounded-full ${latraSubmitted ? "bg-emerald-50 text-emerald-700" : "bg-white text-slate-600"
                  }` }
              >
                { ride.compliance.latraSubmitted === null
                  ? "Unknown"
                  : latraSubmitted
                    ? "Submitted"
                    : "Not submitted" }
              </Badge>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Info label="Status" value={ valueOrDash(ride.compliance.latraSubmissionStatus) } />
              <Info
                label="Reference"
                value={ valueOrDash(ride.compliance.latraReferenceNumber) }
                copyLabel="LATRA reference"
              />
              <Info
                label="Submitted at"
                value={
                  ride.compliance.latraSubmittedAt
                    ? new Date(ride.compliance.latraSubmittedAt).toLocaleString()
                    : "-"
                }
              />
              <Info label="Levy" value={ money(fin.latraLevyTzs) } />
            </div>
          </div>

          { ride.compliance.latraErrorMessage ? (
            <div
              role="alert"
              className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800"
            >
              <div className="flex items-center gap-2 font-medium">
                <CircleAlert className="h-4 w-4" />
                LATRA error
              </div>
              <p className="mt-1">{ ride.compliance.latraErrorMessage }</p>
            </div>
          ) : null }
        </Panel>
      </div>

      {/* ---------------------- additional information ---------------------- */ }
      <section className="rounded-3xl border border-slate-200 bg-white shadow-sm">
        <button
          type="button"
          aria-expanded={ technicalOpen }
          onClick={ () => setTechnicalOpen((v) => !v) }
          className="flex w-full items-center justify-between gap-2 rounded-3xl p-5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-600"
        >
          <span className="text-sm font-semibold text-slate-900">Additional information</span>
          <span className="flex items-center gap-1 text-sm text-slate-500">
            { technicalOpen ? "Hide" : "Show" }
            <ChevronDown
              className={ `h-4 w-4 transition-transform ${technicalOpen ? "rotate-180" : ""}` }
            />
          </span>
        </button>

        { technicalOpen ? (
          <div className="space-y-6 border-t border-slate-100 p-5">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Info label="Quote ID" value={ valueOrDash(ride.technical.quoteId) } copyLabel="Quote ID" />
              <Info
                label="Parent ride ID"
                value={ valueOrDash(ride.technical.parentRideId) }
                copyLabel="Parent ride ID"
              />
              <Info label="Share code" value={ valueOrDash(ride.technical.shareCode) } copyLabel="Share code" />
              <Info label="Pricing source" value={ valueOrDash(ride.pricingBreakdown?.source) } />
              <Info label="Schema version" value={ valueOrDash(ride.pricingBreakdown?.schemaVersion) } />
              <Info
                label="Calculated at"
                value={
                  ride.pricingBreakdown?.calculationTimestamp
                    ? new Date(ride.pricingBreakdown.calculationTimestamp).toLocaleString()
                    : "-"
                }
              />
              <Info
                label="Pickup coordinates"
                value={
                  ride.journey.pickupLat !== null && ride.journey.pickupLng !== null
                    ? `${ride.journey.pickupLat}, ${ride.journey.pickupLng}`
                    : "-"
                }
              />
              <Info
                label="Drop-off coordinates"
                value={
                  ride.journey.dropoffLat !== null && ride.journey.dropoffLng !== null
                    ? `${ride.journey.dropoffLat}, ${ride.journey.dropoffLng}`
                    : "-"
                }
              />
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <div className="space-y-2">
                <p className="text-xs text-slate-500">Driver route polyline</p>
                <pre className="max-h-48 overflow-auto rounded-2xl bg-slate-50 p-3 text-xs text-slate-700">
                  { ride.technical.driverRoutePolyline ?? "-" }
                </pre>
              </div>
              <div className="space-y-2">
                <p className="text-xs text-slate-500">Promotions applied</p>
                <pre className="max-h-48 overflow-auto rounded-2xl bg-slate-50 p-3 text-xs text-slate-700">
                  { JSON.stringify(ride.pricingBreakdown?.promotionsApplied ?? [], null, 2) }
                </pre>
              </div>
            </div>
          </div>
        ) : null }
      </section>
    </div>
  );
}