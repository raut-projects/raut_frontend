"use client";

import { useState } from "react";

import SidePanel from "@/components/SidePanel";
import { useToast } from "@/components/toastContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAudienceCount, useSaveCampaign } from "@/hooks/useMessaging";
import {
  CHANNELS,
  type Campaign,
  type Catalog,
  type Channel,
  type MessageTemplate,
} from "@/lib/messaging";
import { ChannelPicker, Field, Select } from "./shared";

function toLocalInput(iso: string) {
  const date = new Date(iso);
  const eat = new Date(date.getTime() + 3 * 3600_000);
  return eat.toISOString().slice(0, 16);
}

function fromLocalInput(value: string) {
  return new Date(`${value}:00+03:00`).toISOString();
}

export function CampaignEditor({
  campaign,
  catalog,
  templates,
  onClose,
}: {
  campaign: Campaign | null;
  catalog: Catalog | undefined;
  templates: MessageTemplate[];
  onClose: () => void;
}) {
  const toast = useToast();
  const save = useSaveCampaign();
  const [name, setName] = useState(campaign?.name ?? "");
  const [templateKey, setTemplateKey] = useState(campaign?.template_key ?? "");
  const [audience, setAudience] = useState(campaign?.audience ?? "");
  const [channels, setChannels] = useState<Channel[]>(campaign?.channels ?? ["push"]);
  const [when, setWhen] = useState<"now" | "later">(campaign ? "later" : "now");
  const [openedAt] = useState(() => Date.now());
  const [at, setAt] = useState(() =>
    toLocalInput(campaign?.scheduled_at ?? new Date(Date.now() + 3600_000).toISOString()),
  );

  const count = useAudienceCount(audience);
  const audiences = catalog?.audiences ?? [];
  const activeTemplates = templates.filter((item) => item.is_active);
  const later = when === "later";
  const atError = later && at && new Date(fromLocalInput(at)).getTime() < openedAt - 60_000
    ? "Pick a time in the future."
    : null;
  const canSave = name.trim().length >= 2 && templateKey && audience && channels.length && (!later || (at && !atError));

  const handleSave = async () => {
    try {
      await save.mutateAsync({
        id: campaign?.id ?? null,
        payload: {
          name: name.trim(),
          template_key: templateKey,
          audience,
          channels,
          scheduled_at: later ? fromLocalInput(at) : null,
        },
      });
      toast.success(later ? "Campaign scheduled." : "Campaign queued — it goes out within 10 minutes.");
      onClose();
    } catch (error) {
      toast.error(error, "Could not save the campaign.");
    }
  };

  const reach = count.data
    ? channels
        .map((channel) =>
          channel === "push"
            ? `${count.data.with_push} with the app`
            : channel === "sms"
              ? `${count.data.with_phone} by SMS`
              : `${count.data.with_verified_email} by email`,
        )
        .join(" · ")
    : null;

  return (
    <SidePanel
      open
      onClose={ onClose }
      title={ campaign ? "Edit campaign" : "New campaign" }
      description="One message to a group, now or at a set time."
      footer={
        <>
          <Button type="button" variant="outline" size="sm" onClick={ onClose }>
            Cancel
          </Button>
          <Button type="button" size="sm" disabled={ !canSave || save.isPending } onClick={ handleSave }>
            { save.isPending ? "Saving…" : later ? "Schedule" : "Send" }
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <Field label="Name">
          <Input value={ name } onChange={ (event) => setName(event.target.value) } placeholder="e.g. Christmas weekend" />
        </Field>
        <Field label="Message" hint={ activeTemplates.length ? undefined : "Create a message on the Messages tab first." }>
          <Select value={ templateKey } onChange={ (event) => setTemplateKey(event.target.value) }>
            <option value="">Choose a message…</option>
            { activeTemplates.map((item) => (
              <option key={ item.template_key } value={ item.template_key }>
                { item.name }
              </option>
            )) }
          </Select>
        </Field>
        <Field
          label="Who"
          hint={
            !audience
              ? undefined
              : count.isPending
                ? "Counting…"
                : count.data
                  ? `${count.data.count} people · ${reach}`
                  : undefined
          }
        >
          <Select value={ audience } onChange={ (event) => setAudience(event.target.value) }>
            <option value="">Choose a group…</option>
            { audiences.map((item) => (
              <option key={ item.key } value={ item.key }>
                { item.label }
              </option>
            )) }
          </Select>
        </Field>
        <Field label="Channels" hint={ channels.includes("sms") ? "SMS costs money and counts toward the daily SMS limit." : undefined }>
          <ChannelPicker value={ channels } onChange={ setChannels } allowed={ CHANNELS } />
        </Field>
        <Field label="When" error={ atError }>
          <div className="space-y-2">
            <div className="flex gap-2">
              { (["now", "later"] as const).map((option) => (
                <button
                  key={ option }
                  type="button"
                  aria-pressed={ when === option }
                  onClick={ () => setWhen(option) }
                  className={ `h-8 rounded-lg border px-3 text-xs font-medium ${
                    when === option ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 bg-white text-slate-600"
                  }` }
                >
                  { option === "now" ? "Send now" : "Schedule" }
                </button>
              )) }
            </div>
            { later && (
              <Input type="datetime-local" value={ at } onChange={ (event) => setAt(event.target.value) } aria-label="Send at (Dar es Salaam time)" />
            ) }
            { later && <p className="text-xs text-slate-500">Dar es Salaam time. Goes out within 10 minutes of this time.</p> }
          </div>
        </Field>
      </div>
    </SidePanel>
  );
}
