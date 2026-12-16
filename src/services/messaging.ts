import { API_ROUTES } from "@/lib/config";
import type {
  AudienceCount,
  Automation,
  AutomationAudience,
  AutomationStep,
  Campaign,
  Catalog,
  Channel,
  Language,
  MessageTemplate,
  MessagingSettings,
  Overview,
  Preview,
  SendsPage,
  TemplateContent,
} from "@/lib/messaging";
import { apiDelete, apiGet, apiPatch, apiPost, apiPut } from "./api";

function asList<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

export const getCatalog = async () =>
  (await apiGet(API_ROUTES.messagingCatalog)) as Catalog;

export const getOverview = async () =>
  (await apiGet(API_ROUTES.messagingOverview)) as Overview;

export const listTemplates = async () =>
  asList<MessageTemplate>(await apiGet(API_ROUTES.messagingTemplates));

export type TemplatePayload = {
  template_key?: string;
  name?: string;
  description?: string | null;
  category?: MessageTemplate["category"];
  content?: TemplateContent;
  is_active?: boolean;
};

export const createTemplate = async (payload: TemplatePayload) =>
  (await apiPost(API_ROUTES.messagingTemplates, payload)) as MessageTemplate;

export const updateTemplate = async (key: string, payload: TemplatePayload) =>
  (await apiPatch(API_ROUTES.messagingTemplate(key), payload)) as MessageTemplate;

export const previewTemplate = async (
  key: string,
  content: TemplateContent,
  language: Language,
) =>
  (await apiPost(API_ROUTES.messagingTemplatePreview(key), {
    content,
    language,
  })) as Preview;

export const testTemplate = async (
  key: string,
  body: { channels: Channel[]; language: Language; content?: TemplateContent },
) =>
  (await apiPost(API_ROUTES.messagingTemplateTest(key), body)) as {
    results: Record<string, { status: string; reason: string | null }>;
  };

export const listAutomations = async () =>
  asList<Automation>(await apiGet(API_ROUTES.messagingAutomations));

export type AutomationPayload = {
  name?: string;
  description?: string | null;
  trigger_key?: string;
  steps?: AutomationStep[];
  include_existing?: boolean;
  is_active?: boolean;
};

export const createAutomation = async (payload: AutomationPayload) =>
  (await apiPost(API_ROUTES.messagingAutomations, payload)) as Automation;

export const updateAutomation = async (id: string, payload: AutomationPayload) =>
  (await apiPatch(API_ROUTES.messagingAutomation(id), payload)) as Automation;

export const deleteAutomation = async (id: string) =>
  apiDelete(API_ROUTES.messagingAutomation(id));

export const getAutomationAudience = async (id: string) =>
  (await apiGet(API_ROUTES.messagingAutomationAudience(id))) as AutomationAudience;

export const listCampaigns = async () =>
  asList<Campaign>(await apiGet(API_ROUTES.messagingCampaigns));

export type CampaignPayload = {
  name: string;
  template_key: string;
  audience: string;
  channels: Channel[];
  scheduled_at?: string | null;
};

export const createCampaign = async (payload: CampaignPayload) =>
  (await apiPost(API_ROUTES.messagingCampaigns, payload)) as Campaign;

export const updateCampaign = async (
  id: string,
  payload: Partial<CampaignPayload>,
) => (await apiPatch(API_ROUTES.messagingCampaign(id), payload)) as Campaign;

export const cancelCampaign = async (id: string) =>
  (await apiPost(API_ROUTES.messagingCampaignCancel(id))) as Campaign;

export const getAudienceCount = async (audience: string) =>
  (await apiGet(API_ROUTES.messagingAudienceCount, {
    params: { audience },
  })) as AudienceCount;

export type SendsParams = {
  page?: number;
  page_size?: number;
  source_type?: string;
  channel?: string;
  status?: string;
};

export const listSends = async (params: SendsParams): Promise<SendsPage> => {
  const data = (await apiGet(API_ROUTES.messagingSends, { params })) as {
    items?: SendsPage["items"];
    pagination?: { total_items?: number; page?: number; page_size?: number };
  };
  return {
    items: asList(data.items),
    total: Number(data.pagination?.total_items ?? 0),
    page: Number(data.pagination?.page ?? params.page ?? 1),
    page_size: Number(data.pagination?.page_size ?? params.page_size ?? 50),
  };
};

export const getSettings = async () =>
  (await apiGet(API_ROUTES.messagingSettings)) as MessagingSettings;

export const updateSettings = async (payload: Partial<MessagingSettings>) =>
  (await apiPut(API_ROUTES.messagingSettings, payload)) as MessagingSettings;
