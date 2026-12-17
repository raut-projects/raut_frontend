"use client";

import type { ReactNode, SelectHTMLAttributes } from "react";
import { Bell, Mail, MessageSquare } from "lucide-react";

import { CHANNEL_LABELS, type Channel } from "@/lib/messaging";

export const selectClass =
  "w-full rounded-lg border border-slate-200 bg-white py-2 pl-3 pr-8 text-sm text-slate-700 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100 disabled:bg-slate-50 disabled:text-slate-400";

export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select { ...props } className={ `${selectClass} ${props.className ?? ""}` } />;
}

export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: ReactNode;
  error?: string | null;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-semibold text-slate-700">{ label }</span>
      { children }
      { error ? (
        <span className="block text-xs text-red-600">{ error }</span>
      ) : hint ? (
        <span className="block text-xs text-slate-500">{ hint }</span>
      ) : null }
    </label>
  );
}

const CHANNEL_ICONS = { push: Bell, sms: MessageSquare, email: Mail };

export function ChannelIcon({ channel, className = "size-3.5" }: { channel: Channel; className?: string }) {
  const Icon = CHANNEL_ICONS[channel];
  return <Icon className={ className } aria-hidden="true" />;
}

export function ChannelPicker({
  value,
  onChange,
  allowed,
  disabled = false,
}: {
  value: Channel[];
  onChange: (next: Channel[]) => void;
  allowed: Channel[];
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-1.5" role="group" aria-label="Channels">
      { allowed.map((channel) => {
        const on = value.includes(channel);
        return (
          <button
            key={ channel }
            type="button"
            disabled={ disabled }
            aria-pressed={ on }
            onClick={ () =>
              onChange(
                on
                  ? value.filter((item) => item !== channel)
                  : allowed.filter((item) => item === channel || value.includes(item)),
              )
            }
            className={ `inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 disabled:opacity-50 ${
              on
                ? "border-slate-900 bg-slate-900 text-white"
                : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
            }` }
          >
            <ChannelIcon channel={ channel } />
            { CHANNEL_LABELS[channel] }
          </button>
        );
      }) }
    </div>
  );
}

export function ChannelList({ channels }: { channels: Channel[] }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-slate-500">
      { channels.map((channel) => (
        <span key={ channel } className="inline-flex items-center gap-1" title={ CHANNEL_LABELS[channel] }>
          <ChannelIcon channel={ channel } />
          <span className="sr-only">{ CHANNEL_LABELS[channel] }</span>
        </span>
      )) }
    </span>
  );
}

const PILL_TONES: Record<string, string> = {
  sent: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  active: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  scheduled: "bg-sky-50 text-sky-700 ring-sky-200",
  sending: "bg-amber-50 text-amber-700 ring-amber-200",
  skipped: "bg-slate-100 text-slate-600 ring-slate-200",
  off: "bg-slate-100 text-slate-600 ring-slate-200",
  cancelled: "bg-slate-100 text-slate-600 ring-slate-200",
  failed: "bg-red-50 text-red-700 ring-red-200",
};

export function Pill({ tone, children }: { tone: string; children: ReactNode }) {
  return (
    <span
      className={ `inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${PILL_TONES[tone] ?? PILL_TONES.off}` }
    >
      { children }
    </span>
  );
}

export function formatWhen(value: string | null | undefined) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Dar_es_Salaam",
  });
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-white px-4 py-14 text-center">
      <p className="text-sm font-semibold text-slate-800">{ title }</p>
      <p className="max-w-sm text-sm text-slate-500">{ body }</p>
      { action }
    </div>
  );
}
