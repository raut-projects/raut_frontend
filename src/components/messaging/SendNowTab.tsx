"use client";

import { useState } from "react";
import { Search, X } from "lucide-react";

import { ConfirmDialog } from "@/components/reasonDialog";
import { useToast } from "@/components/toastContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useSendNotification, useUserSearch } from "@/hooks/useMessaging";
import { reasonLabel } from "@/lib/messaging";
import type {
  PickedUser,
  SendAudience,
  SendChannel,
  SendResult,
} from "@/services/staffMessaging";
import { Field, Pill, Select } from "./shared";

const CHANNEL_OPTIONS: { value: SendChannel; label: string; hint: string }[] = [
  { value: "push", label: "Push", hint: "Pops up on the phone and is saved in the app inbox." },
  { value: "inapp", label: "In-app only", hint: "Saved in the app inbox, no pop-up." },
  { value: "sms", label: "SMS", hint: "Costs money. The title is not sent, only the message." },
  { value: "email", label: "Email", hint: "Only to verified email addresses." },
];

const GROUPS: { value: SendAudience; label: string }[] = [
  { value: "rider", label: "All riders" },
  { value: "driver", label: "All drivers" },
  { value: "driver_and_rider", label: "All riders and drivers" },
  { value: "staff", label: "All staff" },
];

export function SendNowTab() {
  const toast = useToast();
  const send = useSendNotification();
  const [mode, setMode] = useState<"people" | "group">("people");
  const [group, setGroup] = useState<SendAudience>("rider");
  const [channel, setChannel] = useState<SendChannel>("push");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [search, setSearch] = useState("");
  const [picked, setPicked] = useState<PickedUser[]>([]);
  const [confirming, setConfirming] = useState(false);
  const [result, setResult] = useState<SendResult | null>(null);
  const debounced = useDebouncedValue(search, 300);
  const found = useUserSearch(debounced);

  const channelInfo = CHANNEL_OPTIONS.find((item) => item.value === channel);
  const ready =
    title.trim().length > 0 && body.trim().length > 0 && (mode === "group" || picked.length > 0);

  const doSend = async () => {
    try {
      const response = await send.mutateAsync({
        audience: mode === "group" ? group : "all",
        channel,
        userIds: mode === "people" ? picked.map((user) => user.id) : undefined,
        title: title.trim(),
        body: body.trim(),
      });
      setResult(response);
      setConfirming(false);
      if (response.success) toast.success(response.message);
      else toast.toast(response.message, "info");
    } catch (error) {
      setConfirming(false);
      toast.error(error, "Could not send.");
    }
  };

  const names = Object.fromEntries(picked.map((user) => [user.id, user.name]));

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_20rem]">
      <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex gap-2">
          { (["people", "group"] as const).map((option) => (
            <button
              key={ option }
              type="button"
              aria-pressed={ mode === option }
              onClick={ () => setMode(option) }
              className={ `h-8 rounded-lg border px-3 text-xs font-medium ${
                mode === option ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 bg-white text-slate-600"
              }` }
            >
              { option === "people" ? "Specific people" : "A whole group" }
            </button>
          )) }
        </div>

        { mode === "people" ? (
          <Field label="To" hint="Search by name or phone. Up to 100 people.">
            <div className="space-y-2">
              { picked.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  { picked.map((user) => (
                    <span key={ user.id } className="inline-flex items-center gap-1 rounded-full bg-slate-100 py-1 pl-2.5 pr-1 text-xs text-slate-700">
                      { user.name }
                      <button
                        type="button"
                        onClick={ () => setPicked((current) => current.filter((item) => item.id !== user.id)) }
                        className="rounded-full p-0.5 hover:bg-slate-200"
                        aria-label={ `Remove ${user.name}` }
                      >
                        <X className="size-3" />
                      </button>
                    </span>
                  )) }
                </div>
              ) }
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                <Input
                  type="search"
                  value={ search }
                  onChange={ (event) => setSearch(event.target.value) }
                  placeholder="Name or phone"
                  className="pl-9"
                  aria-label="Search people"
                />
              </div>
              { debounced.trim().length >= 2 && (
                <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                  { found.isPending ? (
                    <li className="px-3 py-2 text-xs text-slate-500">Searching…</li>
                  ) : (found.data ?? []).length === 0 ? (
                    <li className="px-3 py-2 text-xs text-slate-500">Nobody found.</li>
                  ) : (
                    (found.data ?? []).map((user) => {
                      const chosen = picked.some((item) => item.id === user.id);
                      return (
                        <li key={ user.id }>
                          <button
                            type="button"
                            disabled={ chosen || picked.length >= 100 }
                            onClick={ () => {
                              setPicked((current) => [...current, user]);
                              setSearch("");
                            } }
                            className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm hover:bg-slate-50 disabled:opacity-50"
                          >
                            <span className="truncate text-slate-800">{ user.name }</span>
                            <span className="shrink-0 text-xs text-slate-500">
                              { user.phone ?? "" } · { user.isDriver ? "Driver" : "Rider" }
                            </span>
                          </button>
                        </li>
                      );
                    })
                  ) }
                </ul>
              ) }
            </div>
          </Field>
        ) : (
          <Field label="To" hint="Goes to everyone in the group right away, test accounts included. For tracked sends use Campaigns.">
            <Select value={ group } onChange={ (event) => setGroup(event.target.value as SendAudience) }>
              { GROUPS.map((item) => (
                <option key={ item.value } value={ item.value }>
                  { item.label }
                </option>
              )) }
            </Select>
          </Field>
        ) }

        <Field label="Channel" hint={ channelInfo?.hint }>
          <Select value={ channel } onChange={ (event) => setChannel(event.target.value as SendChannel) }>
            { CHANNEL_OPTIONS.map((item) => (
              <option key={ item.value } value={ item.value }>
                { item.label }
              </option>
            )) }
          </Select>
        </Field>
        <Field label="Title" hint={ `${title.length}/150` }>
          <Input value={ title } maxLength={ 150 } onChange={ (event) => setTitle(event.target.value) } />
        </Field>
        <Field label="Message" hint={ `${body.length}/2000` }>
          <Textarea rows={ 5 } value={ body } maxLength={ 2000 } onChange={ (event) => setBody(event.target.value) } />
        </Field>
        <div className="flex justify-end">
          <Button size="sm" disabled={ !ready || send.isPending } onClick={ () => (mode === "group" ? setConfirming(true) : void doSend()) }>
            { send.isPending ? "Sending…" : "Send now" }
          </Button>
        </div>
      </div>

      <aside className="space-y-3 self-start rounded-xl border border-slate-200 bg-slate-50 p-4">
        <h3 className="text-sm font-semibold text-slate-900">Last send</h3>
        { !result ? (
          <p className="text-xs text-slate-500">Results show here: who got it and why anyone was skipped.</p>
        ) : (
          <>
            <p className="text-xs text-slate-600">{ result.message }</p>
            <dl className="grid grid-cols-3 gap-2 text-center">
              { [
                { label: "Delivered", value: result.delivery_counts.accepted + result.delivery_counts.stored },
                { label: "Skipped", value: result.delivery_counts.skipped },
                { label: "Failed", value: result.delivery_counts.failed },
              ].map((item) => (
                <div key={ item.label } className="rounded-lg bg-white px-2 py-2">
                  <dd className="text-lg font-semibold text-slate-900">{ item.value }</dd>
                  <dt className="text-[11px] text-slate-500">{ item.label }</dt>
                </div>
              )) }
            </dl>
            <ul className="max-h-72 divide-y divide-slate-200 overflow-y-auto rounded-lg bg-white text-xs">
              { result.recipients.slice(0, 100).map((recipient) => {
                const delivery = recipient.deliveries[recipient.deliveries.length - 1];
                const status = delivery?.status ?? "skipped";
                const tone = status === "accepted" || status === "stored" ? "sent" : status;
                return (
                  <li key={ recipient.user_id } className="flex items-center justify-between gap-2 px-3 py-2">
                    <span className="truncate text-slate-700">{ names[recipient.user_id] ?? recipient.user_id.slice(0, 8) }</span>
                    <span className="flex shrink-0 items-center gap-1.5">
                      { delivery?.reason && <span className="text-slate-500">{ reasonLabel(delivery.reason) }</span> }
                      <Pill tone={ tone }>{ status }</Pill>
                    </span>
                  </li>
                );
              }) }
            </ul>
          </>
        ) }
      </aside>

      <ConfirmDialog
        open={ confirming }
        onClose={ () => setConfirming(false) }
        title={ `Send to ${GROUPS.find((item) => item.value === group)?.label.toLowerCase()}?` }
        description={ `This goes out now by ${channelInfo?.label ?? channel}${channel === "sms" ? " and costs money for every person" : ""}. It can't be undone.` }
        confirmLabel="Send now"
        tone="danger"
        pending={ send.isPending }
        onConfirm={ doSend }
      />
    </div>
  );
}
