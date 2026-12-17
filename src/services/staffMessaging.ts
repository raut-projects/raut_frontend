import { API_ROUTES } from "@/lib/config";
import { apiGet, apiPatch, apiPost, buildQuery } from "./api";

export type SendAudience = "rider" | "driver" | "staff" | "driver_and_rider" | "all";
export type SendChannel = "push" | "inapp" | "sms" | "email";

export type PickedUser = {
  id: string;
  name: string;
  phone: string | null;
  isDriver: boolean;
};

export type SendResult = {
  success: boolean;
  status: "completed" | "partial" | "failed" | "skipped" | "pending" | "no_recipients";
  message: string;
  selected_count: number;
  delivery_counts: {
    accepted: number;
    stored: number;
    failed: number;
    skipped: number;
    queued: number;
  };
  recipients: {
    user_id: string;
    deliveries: { channel: string | null; status: string; reason: string | null }[];
  }[];
};

export async function searchUsers(search: string): Promise<PickedUser[]> {
  const data = (await apiGet(API_ROUTES.users, {
    params: { search, page: 1, page_size: 8 },
  })) as { items?: Record<string, unknown>[] };
  return (data.items ?? []).map((item) => ({
    id: String(item.id),
    name:
      String(item.full_name ?? "").trim() ||
      String(item.email ?? "").trim() ||
      "No name",
    phone: (item.phone as string) ?? null,
    isDriver: Boolean(item.is_driver),
  }));
}

export async function sendNotification({
  audience,
  channel,
  userIds,
  title,
  body,
}: {
  audience: SendAudience;
  channel: SendChannel;
  userIds?: string[];
  title: string;
  body: string;
}) {
  const path = `${API_ROUTES.notificationsSend}${buildQuery({ audience, channel })}`;
  return (await apiPost(path, {
    ...(userIds?.length ? { user_ids: userIds } : {}),
    title,
    body,
  })) as SendResult;
}

export type EmailTheme = { style: "light" | "dark"; brand_color: string };

export type EmailTemplate = {
  id: string;
  template_key: string;
  name: string;
  description: string | null;
  subject_template: string;
  html_template: string;
  text_template: string | null;
  variables: string[];
  theme: EmailTheme;
  is_active: boolean;
  updated_at: string;
};

export async function listEmailTemplates(): Promise<EmailTemplate[]> {
  const data = (await apiGet(API_ROUTES.emailTemplates, {
    params: { page: 1, page_size: 100 },
  })) as { items?: EmailTemplate[] };
  return data.items ?? [];
}

export type EmailTemplatePatch = Partial<
  Pick<
    EmailTemplate,
    | "name"
    | "description"
    | "subject_template"
    | "html_template"
    | "text_template"
    | "variables"
    | "theme"
    | "is_active"
  >
>;

export const updateEmailTemplate = async (key: string, patch: EmailTemplatePatch) =>
  (await apiPatch(API_ROUTES.emailTemplate(key), patch)) as EmailTemplate;

export const previewEmailTemplate = async (
  key: string,
  variables: Record<string, string>,
  theme?: EmailTheme,
) =>
  (await apiPost(API_ROUTES.emailTemplatePreview(key), {
    variables,
    ...(theme ? { theme } : {}),
  })) as { subject: string; html: string; text: string };
