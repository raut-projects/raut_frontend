export type Channel = "push" | "sms" | "email";
export type Language = "en" | "sw";

export const CHANNELS: Channel[] = ["push", "sms", "email"];
export const LANGUAGES: Language[] = ["sw", "en"];

export const CHANNEL_LABELS: Record<Channel, string> = {
  push: "Push",
  sms: "SMS",
  email: "Email",
};

export const LANGUAGE_LABELS: Record<Language, string> = {
  sw: "Kiswahili",
  en: "English",
};

export type TextField =
  | "push_title"
  | "push_body"
  | "sms"
  | "email_subject"
  | "email_body";

export const CHANNEL_FIELDS: Record<
  Channel,
  { field: TextField; label: string; multiline: boolean }[]
> = {
  push: [
    { field: "push_title", label: "Title", multiline: false },
    { field: "push_body", label: "Message", multiline: true },
  ],
  sms: [{ field: "sms", label: "SMS text", multiline: true }],
  email: [
    { field: "email_subject", label: "Subject", multiline: false },
    { field: "email_body", label: "Body", multiline: true },
  ],
};

export type LanguageContent = Record<TextField, string>;
export type TemplateContent = Record<Language, LanguageContent>;

export const emptyLanguage = (): LanguageContent => ({
  push_title: "",
  push_body: "",
  sms: "",
  email_subject: "",
  email_body: "",
});

export const emptyContent = (): TemplateContent => ({
  en: emptyLanguage(),
  sw: emptyLanguage(),
});

export type MessageTemplate = {
  id: string;
  template_key: string;
  name: string;
  description: string | null;
  category: "reminder" | "campaign" | "announcement";
  content: TemplateContent;
  is_active: boolean;
  used_by_reminders?: number;
  updated_at: string;
};

export type Trigger = {
  key: string;
  label: string;
  description: string;
  audience: string;
  channels: Channel[];
  variables: string[];
  anchor_label: string;
  negative_delays: boolean;
};

export type Catalog = {
  triggers: Trigger[];
  variables: { name: string; description: string }[];
  audiences: { key: string; label: string }[];
  channels: Channel[];
  limits: Record<TextField, number>;
};

export type AutomationStep = {
  delay_minutes: number;
  template_key: string;
  channels: Channel[];
};

export type Automation = {
  id: string;
  name: string;
  description: string | null;
  trigger_key: string;
  steps: AutomationStep[];
  is_active: boolean;
  include_existing: boolean;
  activated_at: string | null;
  last_run_at: string | null;
  trigger: Trigger | null;
  stats: {
    people_reached: number;
    sent: number;
    failed: number;
    converted: number;
    sent_7d: number;
  };
};

export type AutomationAudience = {
  matching: number;
  due_now: number;
  due_by_step: number[];
  sample: { name: string | null; phone: string | null; step: number; since: string }[];
  note: string | null;
};

export type CampaignStatus = "scheduled" | "sending" | "sent" | "cancelled" | "failed";

export type Campaign = {
  id: string;
  name: string;
  template_key: string;
  audience: string;
  channels: Channel[];
  scheduled_at: string;
  status: CampaignStatus;
  recipient_count: number;
  sent_count: number;
  failed_count: number;
  skipped_count: number;
  error_message: string | null;
  finished_at: string | null;
};

export type AudienceCount = {
  audience: string;
  count: number;
  with_push: number;
  with_phone: number;
  with_verified_email: number;
};

export type MessageSend = {
  id: string;
  source_type: "automation" | "campaign" | "test";
  source_name: string | null;
  step_index: number;
  full_name: string | null;
  phone: string | null;
  template_key: string;
  channel: Channel;
  language: Language;
  status: "sent" | "failed" | "skipped";
  reason: string | null;
  body_preview: string | null;
  converted_at: string | null;
  created_at: string;
};

export type SendsPage = {
  items: MessageSend[];
  total: number;
  page: number;
  page_size: number;
};

export type MessagingSettings = {
  quiet_start_hour: number;
  quiet_end_hour: number;
  daily_cap_per_person: number;
  sms_daily_limit: number;
  default_language: Language;
  email_requires_verified: boolean;
  updated_at?: string;
};

export type Overview = {
  sent_24h: number;
  sent_7d: number;
  failed_7d: number;
  sms_today: number;
  converted_30d: number;
};

export type Preview = {
  language: Language;
  texts: LanguageContent;
  channels: Record<Channel, boolean>;
  sms_segments: number;
};

const MINUTES_PER = { minutes: 1, hours: 60, days: 1440 } as const;
export type DelayUnit = keyof typeof MINUTES_PER;

export function splitDelay(minutes: number): {
  amount: number;
  unit: DelayUnit;
  before: boolean;
} {
  const before = minutes < 0;
  const value = Math.abs(minutes);
  if (value !== 0 && value % 1440 === 0) {
    return { amount: value / 1440, unit: "days", before };
  }
  if (value !== 0 && value % 60 === 0) {
    return { amount: value / 60, unit: "hours", before };
  }
  return { amount: value, unit: "minutes", before };
}

export function joinDelay(amount: number, unit: DelayUnit, before: boolean) {
  const minutes = Math.round(Math.max(0, amount) * MINUTES_PER[unit]);
  return before ? -minutes : minutes;
}

export function describeDelay(minutes: number, anchor: string) {
  const { amount, unit, before } = splitDelay(minutes);
  if (amount === 0) return `At ${anchor}`;
  const label = amount === 1 ? unit.replace(/s$/, "") : unit;
  return `${amount} ${label} ${before ? "before" : "after"} ${anchor}`;
}

const PLACEHOLDER = /\{([a-zA-Z_][a-zA-Z0-9_]*)\}/g;

export function unknownPlaceholders(text: string, allowed: string[]) {
  const found = new Set<string>();
  for (const match of text.matchAll(PLACEHOLDER)) {
    if (!allowed.includes(match[1])) found.add(match[1]);
  }
  return [...found];
}

export function smsSegments(text: string) {
  if (!text) return 0;
  const ascii = /^[\x00-\x7F]*$/.test(text);
  const single = ascii ? 160 : 70;
  const multi = ascii ? 153 : 67;
  return text.length <= single ? 1 : Math.ceil(text.length / multi);
}

export const REASON_LABELS: Record<string, string> = {
  no_push_token: "No app installed",
  no_account: "No account yet",
  phone_missing: "No phone",
  email_missing: "No email",
  email_unverified: "Email not verified",
  sms_daily_limit: "SMS limit reached",
  sms_provider_unavailable: "SMS not set up",
  no_text_for_channel: "No text for this channel",
  superseded: "Replaced by a later step",
  provider_rejected: "Provider rejected",
};

export function reasonLabel(reason: string | null) {
  if (!reason) return "";
  return REASON_LABELS[reason] ?? reason;
}
