"use client";

import { Activity, Bike, CarFront, CheckCircle2, Clock3, ShieldAlert, UserRoundCheck } from "lucide-react";

import { useOnboardingStats } from "@/hooks/useOnboarding";
import { Skeleton } from "@/components/ui/skeleton";

const numberFormat = new Intl.NumberFormat();

function Metric({
  label,
  value,
  detail,
  icon: Icon,
  tone,
}: {
  label: string;
  value: number | null | undefined;
  detail?: string;
  icon: typeof Activity;
  tone?: "success" | "warning" | "danger";
}) {
  const toneStyles = {
    success: "text-emerald-600",
    warning: "text-amber-600",
    danger: "text-rose-600",
  };

  return (
    <div className="stat-card group">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">{ label }</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            { value == null ? "—" : numberFormat.format(value) }
          </p>
        </div>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-linear-to-b from-slate-50 to-slate-100/70 text-slate-600 transition-transform group-hover:scale-105">
          <Icon className={ `size-4 ${tone ? toneStyles[tone] : ""}` } aria-hidden="true" />
        </span>
      </div>
      { detail && <p className="mt-1.5 text-xs text-slate-400">{ detail }</p> }
    </div>
  );
}

export function OnboardingStats() {
  const { data, isLoading, isError } = useOnboardingStats();

  if (isLoading) {
    return (
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        { Array.from({ length: 6 }, (_, index) => (
          <div key={ index } className="stat-card">
            <div className="flex items-center justify-between">
              <Skeleton className="h-3.5 w-28" />
              <Skeleton className="size-9 rounded-xl" />
            </div>
            <Skeleton className="mt-3 h-7 w-16" />
            <Skeleton className="mt-2 h-3 w-32" />
          </div>
        )) }
      </div>
    );
  }

  if (isError) {
    return (
      <div role="alert" className="card p-5 text-sm text-rose-700">
        Onboarding statistics could not be loaded. Try refreshing the page.
      </div>
    );
  }

  const stats = data;

  const summary = stats?.summary;
  const riders = stats?.riders;
  const drivers = stats?.drivers;

  return (
    <div className="space-y-6">
      <section aria-labelledby="onboarding-overview-heading" className="space-y-3">
        <h3 id="onboarding-overview-heading" className="text-sm font-semibold text-slate-700">Overview</h3>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <Metric label="Registered users" value={ summary?.total_register_user } detail="Riders and drivers" icon={ Activity } />
          <Metric label="Riders" value={ summary?.riders_total } detail="Rider accounts" icon={ Bike } />
          <Metric label="Drivers" value={ summary?.drivers_total } detail="Driver accounts" icon={ CarFront } />
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <section aria-labelledby="rider-journey-heading" className="space-y-3">
          <h3 id="rider-journey-heading" className="text-sm font-semibold text-slate-700">Rider journey</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <Metric label="OTP only" value={ riders?.otp_only_total } detail="Have not completed a profile" icon={ Clock3 } />
            <Metric label="Profile complete, no ride" value={ riders?.profile_complete_no_ride_total } detail="Ready for a first trip" icon={ Bike } />
            <Metric label="Completed a first ride" value={ riders?.first_ride_total } icon={ CheckCircle2 } tone="success" />
            <Metric label="Active in the last 7 days" value={ riders?.active_last_7_days } detail={ riders?.active_last_24_hours == null ? undefined : `${numberFormat.format(riders.active_last_24_hours)} active in 24 hours` } icon={ Activity } />
          </div>
        </section>

        <section aria-labelledby="driver-journey-heading" className="space-y-3">
          <h3 id="driver-journey-heading" className="text-sm font-semibold text-slate-700">Driver verification</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <Metric label="No documents yet" value={ drivers?.registration_started_no_docs_total } detail="Registration started" icon={ Clock3 } />
            <Metric label="Uploading documents" value={ drivers?.uploading_docs_total } detail={ drivers?.uploading_docs_last_7_days == null ? undefined : `${numberFormat.format(drivers.uploading_docs_last_7_days)} in the last 7 days` } icon={ Activity } />
            <Metric label="Pending verification" value={ drivers?.pending_verification_total } detail={ drivers?.pending_verification_over_48h == null ? undefined : `${numberFormat.format(drivers.pending_verification_over_48h)} waiting over 48 hours` } icon={ Clock3 } tone="warning" />
            <Metric label="Verified" value={ drivers?.verified_total } detail={ drivers?.verified_last_7_days == null ? undefined : `${numberFormat.format(drivers.verified_last_7_days)} in the last 7 days` } icon={ UserRoundCheck } tone="success" />
            <Metric label="Rejected" value={ drivers?.rejected_total } detail={ drivers?.rejected_last_7_days == null ? undefined : `${numberFormat.format(drivers.rejected_last_7_days)} in the last 7 days` } icon={ ShieldAlert } tone="danger" />
            <Metric label="Suspended" value={ drivers?.suspended_total } icon={ ShieldAlert } tone="danger" />
          </div>
        </section>
      </div>
    </div>
  );
}
