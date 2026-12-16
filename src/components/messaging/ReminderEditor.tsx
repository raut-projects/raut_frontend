"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2, Users } from "lucide-react";

import SidePanel from "@/components/SidePanel";
import { useToast } from "@/components/toastContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { usePermissions } from "@/hooks/usePermissions";
import { useAutomationAudience, useSaveAutomation } from "@/hooks/useMessaging";
import {
  joinDelay,
  splitDelay,
  type Automation,
  type AutomationStep,
  type Catalog,
  type Channel,
  type DelayUnit,
  type MessageTemplate,
} from "@/lib/messaging";
import { PERMISSIONS } from "@/lib/permissions";
import { ChannelPicker, Field, Select, formatWhen } from "./shared";

type DraftStep = {
  amount: string;
  unit: DelayUnit;
  before: boolean;
  template_key: string;
  channels: AutomationStep["channels"];
};

const toDraft = (step: AutomationStep): DraftStep => {
  const { amount, unit, before } = splitDelay(step.delay_minutes);
  return { amount: String(amount), unit, before, template_key: step.template_key, channels: step.channels };
};

export function ReminderEditor({
  automation,
  catalog,
  templates,
  onClose,
}: {
  automation: Automation | null;
  catalog: Catalog | undefined;
  templates: MessageTemplate[];
  onClose: () => void;
}) {
  const toast = useToast();
  const { has } = usePermissions();
  const canManage = has(PERMISSIONS.MESSAGING_MANAGE);
  const save = useSaveAutomation();
  const audience = useAutomationAudience(automation ? automation.id : null);

  const [name, setName] = useState(automation?.name ?? "");
  const [triggerKey, setTriggerKey] = useState(automation?.trigger_key ?? "");
  const [steps, setSteps] = useState<DraftStep[]>(() => (automation?.steps ?? []).map(toDraft));
  const [includeExisting, setIncludeExisting] = useState(automation?.include_existing ?? false);
  const [active, setActive] = useState(automation?.is_active ?? false);

  const triggers = catalog?.triggers ?? [];
  const trigger = triggers.find((item) => item.key === triggerKey);
  const allowed = useMemo<Channel[]>(() => trigger?.channels ?? ["push"], [trigger]);

  const newStep = (): DraftStep => ({
    amount: "1",
    unit: "days",
    before: Boolean(trigger?.negative_delays),
    template_key: steps[steps.length - 1]?.template_key ?? templates[0]?.template_key ?? "",
    channels: [allowed[0]],
  });

  const updateStep = (index: number, patch: Partial<DraftStep>) =>
    setSteps((current) => current.map((step, i) => (i === index ? { ...step, ...patch } : step)));

  const built = useMemo(
    () =>
      steps.map((step) => ({
        delay_minutes: joinDelay(Number(step.amount) || 0, step.unit, step.before),
        template_key: step.template_key,
        channels: step.channels.filter((channel) => allowed.includes(channel)),
      })),
    [steps, allowed],
  );

  const stepError = (() => {
    if (!steps.length) return "Add at least one step.";
    if (built.some((step) => !step.template_key)) return "Pick a message for every step.";
    if (built.some((step) => !step.channels.length)) return "Pick a channel for every step.";
    const delays = built.map((step) => step.delay_minutes);
    if (new Set(delays).size !== delays.length) return "Two steps have the same timing.";
    return null;
  })();

  const canSave = canManage && name.trim().length >= 2 && Boolean(trigger) && !stepError;

  const handleSave = async () => {
    try {
      await save.mutateAsync({
        id: automation?.id ?? null,
        payload: {
          name: name.trim(),
          ...(automation ? {} : { trigger_key: triggerKey }),
          steps: [...built].sort((a, b) => a.delay_minutes - b.delay_minutes),
          include_existing: includeExisting,
          is_active: active,
        },
      });
      toast.success(active ? "Reminder saved and on." : "Reminder saved.");
      onClose();
    } catch (error) {
      toast.error(error, "Could not save the reminder.");
    }
  };

  const activeTemplates = templates.filter((item) => item.is_active);
  const anchor = trigger?.anchor_label ?? "the event";

  return (
    <SidePanel
      open
      onClose={ onClose }
      wide
      title={ automation ? automation.name : "New reminder" }
      description="Sends a series of messages to people in a situation, until they act."
      footer={
        <>
          <Button type="button" variant="outline" size="sm" onClick={ onClose }>
            Cancel
          </Button>
          { canManage && (
            <Button type="button" size="sm" disabled={ !canSave || save.isPending } onClick={ handleSave }>
              { save.isPending ? "Saving…" : "Save" }
            </Button>
          ) }
        </>
      }
    >
      <div className="space-y-6">
        <Field label="Name">
          <Input value={ name } disabled={ !canManage } onChange={ (event) => setName(event.target.value) } />
        </Field>

        <Field
          label="Who gets it"
          hint={ automation ? "To target someone else, create a new reminder." : trigger?.description }
        >
          <Select
            value={ triggerKey }
            disabled={ Boolean(automation) || !canManage }
            onChange={ (event) => {
              const next = triggers.find((item) => item.key === event.target.value);
              setTriggerKey(event.target.value);
              if (next) {
                setSteps((current) =>
                  current.map((step) => ({
                    ...step,
                    before: next.negative_delays ? step.before : false,
                    channels: step.channels.filter((channel) => next.channels.includes(channel)).length
                      ? step.channels.filter((channel) => next.channels.includes(channel))
                      : [next.channels[0]],
                  })),
                );
              }
            } }
          >
            <option value="">Choose a situation…</option>
            { triggers.map((item) => (
              <option key={ item.key } value={ item.key }>
                { item.label }
              </option>
            )) }
          </Select>
        </Field>
        { automation && trigger && <p className="-mt-4 text-xs text-slate-500">{ trigger.description }</p> }

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">Steps</h3>
            <p className="text-xs text-slate-500">Stops as soon as the person does it.</p>
          </div>
          <ol className="space-y-3">
            { steps.map((step, index) => (
              <li key={ index } className="space-y-3 rounded-xl border border-slate-200 bg-white p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="flex size-6 items-center justify-center rounded-full bg-slate-900 text-[11px] font-semibold text-white">
                    { index + 1 }
                  </span>
                  <Input
                    type="number"
                    min={ 0 }
                    value={ step.amount }
                    disabled={ !canManage }
                    onChange={ (event) => updateStep(index, { amount: event.target.value }) }
                    className="h-8 w-20"
                    aria-label="Wait"
                  />
                  <Select
                    value={ step.unit }
                    disabled={ !canManage }
                    onChange={ (event) => updateStep(index, { unit: event.target.value as DelayUnit }) }
                    className="h-8 w-auto py-1"
                    aria-label="Unit"
                  >
                    <option value="minutes">minutes</option>
                    <option value="hours">hours</option>
                    <option value="days">days</option>
                  </Select>
                  { trigger?.negative_delays ? (
                    <Select
                      value={ step.before ? "before" : "after" }
                      disabled={ !canManage }
                      onChange={ (event) => updateStep(index, { before: event.target.value === "before" }) }
                      className="h-8 w-auto py-1"
                      aria-label="Before or after"
                    >
                      <option value="before">before</option>
                      <option value="after">after</option>
                    </Select>
                  ) : (
                    <span className="text-sm text-slate-600">after</span>
                  ) }
                  <span className="text-sm text-slate-600">{ anchor }</span>
                  { canManage && (
                    <button
                      type="button"
                      onClick={ () => setSteps((current) => current.filter((_, i) => i !== index)) }
                      className="ml-auto rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-red-600"
                      aria-label={ `Remove step ${index + 1}` }
                    >
                      <Trash2 className="size-4" />
                    </button>
                  ) }
                </div>
                <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
                  <Select
                    value={ step.template_key }
                    disabled={ !canManage }
                    onChange={ (event) => updateStep(index, { template_key: event.target.value }) }
                    aria-label="Message"
                  >
                    <option value="">Choose a message…</option>
                    { activeTemplates.map((item) => (
                      <option key={ item.template_key } value={ item.template_key }>
                        { item.name }
                      </option>
                    )) }
                  </Select>
                  <ChannelPicker
                    value={ step.channels }
                    allowed={ allowed }
                    disabled={ !canManage }
                    onChange={ (channels) => updateStep(index, { channels }) }
                  />
                </div>
              </li>
            )) }
          </ol>
          { canManage && steps.length < 10 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={ !trigger }
              onClick={ () => setSteps((current) => [...current, newStep()]) }
            >
              <Plus className="size-3.5" aria-hidden="true" />
              Add step
            </Button>
          ) }
          { stepError && steps.length > 0 && <p className="text-xs text-red-600">{ stepError }</p> }
        </section>

        <section className="space-y-3 rounded-xl border border-slate-200 p-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-slate-900">Include people already waiting</p>
              <p className="text-xs text-slate-500">
                Off: only people who reach step 1 after you switch it on. On: everyone who matches now gets the step they are due.
              </p>
            </div>
            <Switch
              checked={ includeExisting }
              disabled={ !canManage }
              onCheckedChange={ setIncludeExisting }
              aria-label="Include people already waiting"
            />
          </div>
          <div className="flex items-start justify-between gap-4 border-t border-slate-100 pt-3">
            <div>
              <p className="text-sm font-semibold text-slate-900">On</p>
              <p className="text-xs text-slate-500">Runs every 10 minutes, never between quiet hours.</p>
            </div>
            <Switch checked={ active } disabled={ !canManage } onCheckedChange={ setActive } aria-label="Reminder on" />
          </div>
        </section>

        { automation && (
          <section className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Users className="size-4 text-slate-500" aria-hidden="true" />
              Right now
            </h3>
            { audience.isPending ? (
              <p className="text-xs text-slate-500">Counting…</p>
            ) : audience.data ? (
              <>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-2xl font-semibold text-slate-900">{ audience.data.matching }</p>
                    <p className="text-xs text-slate-500">people match</p>
                  </div>
                  <div>
                    <p className="text-2xl font-semibold text-slate-900">{ audience.data.due_now }</p>
                    <p className="text-xs text-slate-500">would get a message on the next run (saved settings)</p>
                  </div>
                </div>
                { audience.data.note && <p className="text-xs text-slate-500">{ audience.data.note }</p> }
                { audience.data.sample.length > 0 && (
                  <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white text-xs">
                    { audience.data.sample.map((item, index) => (
                      <li key={ index } className="flex items-center justify-between gap-3 px-3 py-2">
                        <span className="truncate text-slate-700">{ item.name ?? item.phone ?? "—" }</span>
                        <span className="shrink-0 text-slate-500">
                          step { item.step } · since { formatWhen(item.since) }
                        </span>
                      </li>
                    )) }
                  </ul>
                ) }
              </>
            ) : (
              <p className="text-xs text-slate-500">Couldn&apos;t count right now.</p>
            ) }
          </section>
        ) }
      </div>
    </SidePanel>
  );
}
