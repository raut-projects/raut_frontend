"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { Can } from "@/components/Can";
import { CampaignEditor } from "@/components/messaging/CampaignEditor";
import { EmailDesignsTab } from "@/components/messaging/EmailDesignsTab";
import { SendNowTab } from "@/components/messaging/SendNowTab";
import { ReminderEditor } from "@/components/messaging/ReminderEditor";
import { TemplateEditor } from "@/components/messaging/TemplateEditor";
import {
  ChannelList,
  EmptyState,
  Field,
  Pill,
  Select,
  formatWhen,
} from "@/components/messaging/shared";
import { QueryError } from "@/components/queryStates";
import { ConfirmDialog } from "@/components/reasonDialog";
import { useToast } from "@/components/toastContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  useAutomations,
  useCampaigns,
  useCancelCampaign,
  useDeleteAutomation,
  useMessageSends,
  useMessageTemplates,
  useMessagingCatalog,
  useMessagingOverview,
  useMessagingSettings,
  useSaveAutomation,
  useSaveMessagingSettings,
} from "@/hooks/useMessaging";
import { usePermissions } from "@/hooks/usePermissions";
import {
  CHANNEL_LABELS,
  LANGUAGE_LABELS,
  describeDelay,
  reasonLabel,
  type Automation,
  type Campaign,
  type Catalog,
  type MessageTemplate,
  type MessagingSettings,
} from "@/lib/messaging";
import { PERMISSIONS } from "@/lib/permissions";

type Tab = "reminders" | "templates" | "campaigns" | "send" | "emails" | "history" | "rules";

const TABS: { value: Tab; label: string; permission?: string }[] = [
  { value: "reminders", label: "Reminders" },
  { value: "templates", label: "Messages" },
  { value: "campaigns", label: "Campaigns" },
  { value: "send", label: "Send now", permission: PERMISSIONS.PLATFORM_ADMINS_MANAGE },
  { value: "emails", label: "Email designs", permission: PERMISSIONS.PLATFORM_CONFIG_READ },
  { value: "history", label: "History" },
  { value: "rules", label: "Rules" },
];

function Rows() {
  return (
    <div className="space-y-2">
      { Array.from({ length: 4 }, (_, index) => (
        <Skeleton key={ index } className="h-16 w-full bg-slate-100" />
      )) }
    </div>
  );
}

export default function MessagesPage() {
  const [tab, setTab] = useState<Tab>("reminders");
  const { has } = usePermissions();
  const tabs = TABS.filter((item) => !item.permission || has(item.permission));
  const catalog = useMessagingCatalog();
  const overview = useMessagingOverview();
  const templates = useMessageTemplates();

  const stats = overview.data;
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Messages</h2>
        <p className="mt-1 text-sm text-slate-500">
          Reminders that nudge people to finish signing up, ride and drive — plus one-off campaigns.
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        { [
          { label: "Sent today (24h)", value: stats?.sent_24h },
          { label: "Sent this week", value: stats?.sent_7d },
          { label: "SMS today", value: stats?.sms_today },
          { label: "Acted after a message (30d)", value: stats?.converted_30d },
        ].map((item) => (
          <div key={ item.label } className="rounded-xl border border-slate-200 bg-white px-4 py-3">
            <dt className="text-xs text-slate-500">{ item.label }</dt>
            <dd className="mt-1 text-xl font-semibold text-slate-900">{ item.value ?? "—" }</dd>
          </div>
        )) }
      </dl>

      <div className="flex gap-1 overflow-x-auto border-b border-slate-200" role="tablist">
        { tabs.map((item) => (
          <button
            key={ item.value }
            type="button"
            role="tab"
            aria-selected={ tab === item.value }
            onClick={ () => setTab(item.value) }
            className={ `-mb-px shrink-0 border-b-2 px-3 py-3 text-sm font-medium transition-colors ${
              tab === item.value
                ? "border-slate-900 text-slate-900"
                : "border-transparent text-slate-500 hover:border-slate-200 hover:text-slate-700"
            }` }
          >
            { item.label }
          </button>
        )) }
      </div>

      { tab === "reminders" && <RemindersTab catalog={ catalog.data } templates={ templates.data ?? [] } /> }
      { tab === "templates" && (
        <TemplatesTab
          catalog={ catalog.data }
          templates={ templates.data ?? [] }
          pending={ templates.isPending }
          error={ templates.error }
          retry={ () => void templates.refetch() }
        />
      ) }
      { tab === "campaigns" && <CampaignsTab catalog={ catalog.data } templates={ templates.data ?? [] } /> }
      { tab === "send" && has(PERMISSIONS.PLATFORM_ADMINS_MANAGE) && <SendNowTab /> }
      { tab === "emails" && has(PERMISSIONS.PLATFORM_CONFIG_READ) && <EmailDesignsTab /> }
      { tab === "history" && <HistoryTab /> }
      { tab === "rules" && <RulesTab /> }
    </div>
  );
}

function RemindersTab({ catalog, templates }: { catalog: Catalog | undefined; templates: MessageTemplate[] }) {
  const toast = useToast();
  const { has } = usePermissions();
  const canManage = has(PERMISSIONS.MESSAGING_MANAGE);
  const query = useAutomations();
  const save = useSaveAutomation();
  const remove = useDeleteAutomation();
  const [editing, setEditing] = useState<Automation | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<Automation | null>(null);
  const [switching, setSwitching] = useState<string | null>(null);
  const names = Object.fromEntries(templates.map((item) => [item.template_key, item.name]));

  const toggle = async (automation: Automation, on: boolean) => {
    setSwitching(automation.id);
    try {
      await save.mutateAsync({ id: automation.id, payload: { is_active: on } });
      toast.success(on ? `${automation.name} is on.` : `${automation.name} is off.`);
    } catch (error) {
      toast.error(error, "Could not switch the reminder.");
    } finally {
      setSwitching(null);
    }
  };

  const items = query.data ?? [];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          Each reminder stops for a person as soon as they do the thing. New reminders start off.
        </p>
        <Can permission={ PERMISSIONS.MESSAGING_MANAGE }>
          <Button size="sm" onClick={ () => setCreating(true) }>
            <Plus className="size-4" aria-hidden="true" />
            New reminder
          </Button>
        </Can>
      </div>

      { query.isError ? (
        <QueryError error={ query.error } onRetry={ query.refetch } />
      ) : query.isPending ? (
        <Rows />
      ) : items.length === 0 ? (
        <EmptyState title="No reminders yet" body="Create one to follow up with people who got stuck." />
      ) : (
        <ul className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
          { items.map((automation) => {
            const anchor = automation.trigger?.anchor_label ?? "the event";
            return (
              <li key={ automation.id } className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={ () => setEditing(automation) }
                  className="min-w-0 flex-1 text-left focus-visible:outline-2 focus-visible:outline-brand-600"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-slate-900">{ automation.name }</p>
                    <Pill tone={ automation.is_active ? "active" : "off" }>{ automation.is_active ? "On" : "Off" }</Pill>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">{ automation.trigger?.label ?? automation.trigger_key }</p>
                  <ol className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-slate-600">
                    { automation.steps.map((step, index) => (
                      <li key={ index } className="inline-flex items-center gap-1.5">
                        { index > 0 && <span className="text-slate-300">→</span> }
                        <span title={ names[step.template_key] ?? step.template_key }>
                          { describeDelay(step.delay_minutes, anchor).replace(` ${anchor}`, "") }
                        </span>
                        <ChannelList channels={ step.channels } />
                      </li>
                    )) }
                  </ol>
                </button>
                <div className="flex items-center gap-6 text-xs text-slate-500">
                  <div className="text-right">
                    <p className="text-sm font-semibold text-slate-900">{ automation.stats.people_reached }</p>
                    <p>reached</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-emerald-700">{ automation.stats.converted }</p>
                    <p>acted</p>
                  </div>
                  <Switch
                    checked={ automation.is_active }
                    disabled={ !canManage || switching === automation.id }
                    onCheckedChange={ (on) => void toggle(automation, on) }
                    aria-label={ `${automation.name} on` }
                  />
                  { canManage && (
                    <button
                      type="button"
                      onClick={ () => setDeleting(automation) }
                      className="text-xs font-medium text-slate-400 hover:text-red-600"
                    >
                      Delete
                    </button>
                  ) }
                </div>
              </li>
            );
          }) }
        </ul>
      ) }

      { (creating || editing) && (
      <ReminderEditor
        key={ editing?.id ?? "new" }
        automation={ editing }
        catalog={ catalog }
        templates={ templates }
        onClose={ () => {
          setCreating(false);
          setEditing(null);
        } }
      />
      ) }
      <ConfirmDialog
        open={ Boolean(deleting) }
        onClose={ () => setDeleting(null) }
        title="Delete this reminder?"
        description={ `${deleting?.name ?? ""} stops sending. Its history stays.` }
        confirmLabel="Delete"
        tone="danger"
        pending={ remove.isPending }
        onConfirm={ async () => {
          if (!deleting) return;
          try {
            await remove.mutateAsync(deleting.id);
            toast.success("Reminder deleted.");
            setDeleting(null);
          } catch (error) {
            toast.error(error, "Could not delete the reminder.");
          }
        } }
      />
    </div>
  );
}

function TemplatesTab({
  catalog,
  templates,
  pending,
  error,
  retry,
}: {
  catalog: Catalog | undefined;
  templates: MessageTemplate[];
  pending: boolean;
  error: unknown;
  retry: () => void;
}) {
  const [editing, setEditing] = useState<MessageTemplate | null>(null);
  const [creating, setCreating] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">The words people receive. Edit them any time — changes apply to the next send.</p>
        <Can permission={ PERMISSIONS.MESSAGING_MANAGE }>
          <Button size="sm" onClick={ () => setCreating(true) }>
            <Plus className="size-4" aria-hidden="true" />
            New message
          </Button>
        </Can>
      </div>
      { error ? (
        <QueryError error={ error } onRetry={ retry } />
      ) : pending ? (
        <Rows />
      ) : templates.length === 0 ? (
        <EmptyState title="No messages yet" body="Write your first message." />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          { templates.map((template) => {
            const sw = template.content?.sw ?? template.content?.en;
            const channels = (["push", "sms", "email"] as const).filter((channel) =>
              channel === "push"
                ? Boolean(sw?.push_title || sw?.push_body)
                : channel === "sms"
                  ? Boolean(sw?.sms)
                  : Boolean(sw?.email_subject),
            );
            return (
              <li key={ template.id }>
                <button
                  type="button"
                  onClick={ () => setEditing(template) }
                  className="flex h-full w-full flex-col gap-2 rounded-xl border border-slate-200 bg-white p-4 text-left transition-colors hover:border-slate-300 focus-visible:outline-2 focus-visible:outline-brand-600"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold text-slate-900">{ template.name }</p>
                    { !template.is_active && <Pill tone="off">Off</Pill> }
                  </div>
                  <p className="line-clamp-2 text-xs text-slate-600">
                    { sw?.push_body || sw?.sms || sw?.email_body || "—" }
                  </p>
                  <div className="mt-auto flex items-center justify-between pt-1 text-xs text-slate-500">
                    <ChannelList channels={ [...channels] } />
                    <span>
                      { template.used_by_reminders
                        ? `Used by ${template.used_by_reminders} reminder${template.used_by_reminders === 1 ? "" : "s"}`
                        : template.category }
                    </span>
                  </div>
                </button>
              </li>
            );
          }) }
        </ul>
      ) }
      { (creating || editing) && (
      <TemplateEditor
        key={ editing?.id ?? "new" }
        template={ editing }
        catalog={ catalog }
        onClose={ () => {
          setCreating(false);
          setEditing(null);
        } }
      />
      ) }
    </div>
  );
}

const CAMPAIGN_TONE: Record<Campaign["status"], string> = {
  scheduled: "scheduled",
  sending: "sending",
  sent: "sent",
  cancelled: "cancelled",
  failed: "failed",
};

function CampaignsTab({ catalog, templates }: { catalog: Catalog | undefined; templates: MessageTemplate[] }) {
  const toast = useToast();
  const query = useCampaigns();
  const cancel = useCancelCampaign();
  const [editing, setEditing] = useState<Campaign | null>(null);
  const [creating, setCreating] = useState(false);
  const [cancelling, setCancelling] = useState<Campaign | null>(null);
  const audiences = Object.fromEntries((catalog?.audiences ?? []).map((item) => [item.key, item.label]));
  const names = Object.fromEntries(templates.map((item) => [item.template_key, item.name]));
  const items = query.data ?? [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">One message to a whole group. Test accounts are never included.</p>
        <Can permission={ PERMISSIONS.MESSAGING_MANAGE }>
          <Button size="sm" onClick={ () => setCreating(true) }>
            <Plus className="size-4" aria-hidden="true" />
            New campaign
          </Button>
        </Can>
      </div>
      { query.isError ? (
        <QueryError error={ query.error } onRetry={ query.refetch } />
      ) : query.isPending ? (
        <Rows />
      ) : items.length === 0 ? (
        <EmptyState title="No campaigns yet" body="Send a message to all riders, all drivers or a group in a situation." />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs text-slate-500">
              <tr>
                <th className="px-4 py-2.5 font-medium">Campaign</th>
                <th className="px-4 py-2.5 font-medium">Who</th>
                <th className="px-4 py-2.5 font-medium">When</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
                <th className="px-4 py-2.5 text-right font-medium">Sent</th>
                <th className="px-4 py-2.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              { items.map((campaign) => (
                <tr key={ campaign.id }>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">{ campaign.name }</p>
                    <p className="flex items-center gap-2 text-xs text-slate-500">
                      { names[campaign.template_key] ?? campaign.template_key }
                      <ChannelList channels={ campaign.channels } />
                    </p>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    { audiences[campaign.audience] ?? campaign.audience }
                    <span className="block text-xs text-slate-400">{ campaign.recipient_count } people</span>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{ formatWhen(campaign.scheduled_at) }</td>
                  <td className="px-4 py-3">
                    <Pill tone={ CAMPAIGN_TONE[campaign.status] }>{ campaign.status }</Pill>
                    { campaign.error_message && <p className="mt-1 text-xs text-red-600">{ campaign.error_message }</p> }
                  </td>
                  <td className="px-4 py-3 text-right text-slate-600">
                    { campaign.sent_count }
                    { campaign.failed_count > 0 && <span className="block text-xs text-red-600">{ campaign.failed_count } failed</span> }
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Can permission={ PERMISSIONS.MESSAGING_MANAGE }>
                      { campaign.status === "scheduled" && (
                        <div className="flex justify-end gap-3 text-xs font-medium">
                          <button type="button" className="text-slate-600 hover:text-slate-900" onClick={ () => setEditing(campaign) }>
                            Edit
                          </button>
                          <button type="button" className="text-slate-400 hover:text-red-600" onClick={ () => setCancelling(campaign) }>
                            Cancel
                          </button>
                        </div>
                      ) }
                      { campaign.status === "sending" && (
                        <button type="button" className="text-xs font-medium text-slate-400 hover:text-red-600" onClick={ () => setCancelling(campaign) }>
                          Stop
                        </button>
                      ) }
                    </Can>
                  </td>
                </tr>
              )) }
            </tbody>
          </table>
        </div>
      ) }
      { (creating || editing) && (
      <CampaignEditor
        key={ editing?.id ?? "new" }
        campaign={ editing }
        catalog={ catalog }
        templates={ templates }
        onClose={ () => {
          setCreating(false);
          setEditing(null);
        } }
      />
      ) }
      <ConfirmDialog
        open={ Boolean(cancelling) }
        onClose={ () => setCancelling(null) }
        title="Cancel this campaign?"
        description="People who already got it keep it; nobody else will."
        confirmLabel="Cancel campaign"
        tone="danger"
        pending={ cancel.isPending }
        onConfirm={ async () => {
          if (!cancelling) return;
          try {
            await cancel.mutateAsync(cancelling.id);
            toast.success("Campaign cancelled.");
            setCancelling(null);
          } catch (error) {
            toast.error(error, "Could not cancel the campaign.");
          }
        } }
      />
    </div>
  );
}

const PAGE_SIZE = 50;

function HistoryTab() {
  const [page, setPage] = useState(1);
  const [source, setSource] = useState("");
  const [channel, setChannel] = useState("");
  const [status, setStatus] = useState("");
  const query = useMessageSends({
    page,
    page_size: PAGE_SIZE,
    source_type: source || undefined,
    channel: channel || undefined,
    status: status || undefined,
  });
  const items = query.data?.items ?? [];
  const total = query.data?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Select value={ source } onChange={ (event) => { setSource(event.target.value); setPage(1); } } className="w-auto" aria-label="Source">
          <option value="">All sources</option>
          <option value="automation">Reminders</option>
          <option value="campaign">Campaigns</option>
          <option value="test">Tests</option>
        </Select>
        <Select value={ channel } onChange={ (event) => { setChannel(event.target.value); setPage(1); } } className="w-auto" aria-label="Channel">
          <option value="">All channels</option>
          <option value="push">Push</option>
          <option value="sms">SMS</option>
          <option value="email">Email</option>
        </Select>
        <Select value={ status } onChange={ (event) => { setStatus(event.target.value); setPage(1); } } className="w-auto" aria-label="Result">
          <option value="">All results</option>
          <option value="sent">Sent</option>
          <option value="failed">Failed</option>
          <option value="skipped">Skipped</option>
        </Select>
        <p className="ml-auto self-center text-xs text-slate-500">{ total } messages</p>
      </div>
      { query.isError ? (
        <QueryError error={ query.error } onRetry={ query.refetch } />
      ) : query.isPending ? (
        <Rows />
      ) : items.length === 0 ? (
        <EmptyState title="Nothing sent yet" body="Messages show here once a reminder or campaign runs." />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs text-slate-500">
              <tr>
                <th className="px-4 py-2.5 font-medium">When</th>
                <th className="px-4 py-2.5 font-medium">To</th>
                <th className="px-4 py-2.5 font-medium">From</th>
                <th className="px-4 py-2.5 font-medium">Message</th>
                <th className="px-4 py-2.5 font-medium">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              { items.map((send) => (
                <tr key={ send.id } className="align-top">
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">{ formatWhen(send.created_at) }</td>
                  <td className="px-4 py-3">
                    <p className="text-slate-900">{ send.full_name || send.phone || "—" }</p>
                    { send.full_name && send.phone && <p className="text-xs text-slate-400">{ send.phone }</p> }
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    { send.source_type === "test" ? "Test" : send.source_name ?? send.source_type }
                    { send.source_type === "automation" && <span className="block text-xs text-slate-400">step { send.step_index + 1 }</span> }
                  </td>
                  <td className="max-w-md px-4 py-3">
                    <p className="text-xs font-medium text-slate-500">
                      { CHANNEL_LABELS[send.channel] } · { LANGUAGE_LABELS[send.language] ?? send.language }
                    </p>
                    <p className="line-clamp-2 text-xs text-slate-700">{ send.body_preview || "—" }</p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <Pill tone={ send.status }>{ send.status }</Pill>
                    { send.reason && <p className="mt-1 text-xs text-slate-500">{ reasonLabel(send.reason) }</p> }
                    { send.converted_at && <p className="mt-1 text-xs text-emerald-700">Acted { formatWhen(send.converted_at) }</p> }
                  </td>
                </tr>
              )) }
            </tbody>
          </table>
        </div>
      ) }
      { pages > 1 && (
        <div className="flex items-center justify-end gap-2">
          <Button size="sm" variant="outline" disabled={ page <= 1 } onClick={ () => setPage(page - 1) }>
            Previous
          </Button>
          <span className="text-xs text-slate-500">
            { page } / { pages }
          </span>
          <Button size="sm" variant="outline" disabled={ page >= pages } onClick={ () => setPage(page + 1) }>
            Next
          </Button>
        </div>
      ) }
    </div>
  );
}

const HOURS = Array.from({ length: 24 }, (_, hour) => hour);

function RulesTab() {
  const query = useMessagingSettings();
  if (query.isError) return <QueryError error={ query.error } onRetry={ query.refetch } />;
  if (!query.data) return <Rows />;
  return <RulesForm key={ query.data.updated_at ?? "rules" } initial={ query.data } />;
}

function RulesForm({ initial }: { initial: MessagingSettings }) {
  const toast = useToast();
  const { has } = usePermissions();
  const canManage = has(PERMISSIONS.MESSAGING_MANAGE);
  const save = useSaveMessagingSettings();
  const [draft, setDraft] = useState<MessagingSettings>(initial);

  const set = <K extends keyof MessagingSettings>(key: K, value: MessagingSettings[K]) =>
    setDraft((current) => ({ ...current, [key]: value }));

  const handleSave = async () => {
    try {
      await save.mutateAsync({
        quiet_start_hour: draft.quiet_start_hour,
        quiet_end_hour: draft.quiet_end_hour,
        daily_cap_per_person: draft.daily_cap_per_person,
        sms_daily_limit: draft.sms_daily_limit,
        default_language: draft.default_language,
        email_requires_verified: draft.email_requires_verified,
      });
      toast.success("Rules saved.");
    } catch (error) {
      toast.error(error, "Could not save the rules.");
    }
  };

  const hourLabel = (hour: number) => `${String(hour).padStart(2, "0")}:00`;

  return (
    <div className="max-w-2xl space-y-5 rounded-xl border border-slate-200 bg-white p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Quiet from" hint="Reminders wait until morning. Dar es Salaam time.">
          <Select value={ draft.quiet_start_hour } disabled={ !canManage } onChange={ (event) => set("quiet_start_hour", Number(event.target.value)) }>
            { HOURS.map((hour) => <option key={ hour } value={ hour }>{ hourLabel(hour) }</option>) }
          </Select>
        </Field>
        <Field label="Quiet until">
          <Select value={ draft.quiet_end_hour } disabled={ !canManage } onChange={ (event) => set("quiet_end_hour", Number(event.target.value)) }>
            { HOURS.map((hour) => <option key={ hour } value={ hour }>{ hourLabel(hour) }</option>) }
          </Select>
        </Field>
        <Field label="Reminders per person per day" hint="Across all reminders. Campaigns don't count.">
          <Input
            type="number"
            min={ 1 }
            max={ 10 }
            value={ draft.daily_cap_per_person }
            disabled={ !canManage }
            onChange={ (event) => set("daily_cap_per_person", Math.min(10, Math.max(1, Number(event.target.value) || 1))) }
          />
        </Field>
        <Field label="SMS per day (whole platform)" hint="Protects the SMS budget. Tests don't count.">
          <Input
            type="number"
            min={ 0 }
            value={ draft.sms_daily_limit }
            disabled={ !canManage }
            onChange={ (event) => set("sms_daily_limit", Math.max(0, Number(event.target.value) || 0)) }
          />
        </Field>
        <Field label="Language when unknown">
          <Select value={ draft.default_language } disabled={ !canManage } onChange={ (event) => set("default_language", event.target.value as MessagingSettings["default_language"]) }>
            <option value="sw">Kiswahili</option>
            <option value="en">English</option>
          </Select>
        </Field>
        <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2">
          <div>
            <p className="text-xs font-semibold text-slate-700">Email only to verified addresses</p>
            <p className="text-xs text-slate-500">Keeps the sender reputation clean.</p>
          </div>
          <Switch
            checked={ draft.email_requires_verified }
            disabled={ !canManage }
            onCheckedChange={ (on) => set("email_requires_verified", on) }
            aria-label="Email only to verified addresses"
          />
        </div>
      </div>
      <p className="text-xs text-slate-500">Test accounts never get reminders or campaigns.</p>
      { canManage && (
        <div className="flex justify-end">
          <Button size="sm" disabled={ save.isPending } onClick={ handleSave }>
            { save.isPending ? "Saving…" : "Save rules" }
          </Button>
        </div>
      ) }
    </div>
  );
}
