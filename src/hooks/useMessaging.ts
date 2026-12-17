import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { queryKeys } from "@/lib/queryKeys";
import type { Channel, Language, MessagingSettings, TemplateContent } from "@/lib/messaging";
import {
  type AutomationPayload,
  type CampaignPayload,
  type SendsParams,
  type TemplatePayload,
  cancelCampaign,
  createAutomation,
  createCampaign,
  createTemplate,
  deleteAutomation,
  getAudienceCount,
  getAutomationAudience,
  getCatalog,
  getOverview,
  getSettings,
  listAutomations,
  listCampaigns,
  listSends,
  listTemplates,
  testTemplate,
  updateAutomation,
  updateCampaign,
  updateSettings,
  updateTemplate,
} from "@/services/messaging";
import {
  type EmailTemplatePatch,
  type EmailTheme,
  listEmailTemplates,
  previewEmailTemplate,
  searchUsers,
  sendNotification,
  updateEmailTemplate,
} from "@/services/staffMessaging";

function useInvalidate() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: queryKeys.messaging.all });
}

export const useMessagingCatalog = () =>
  useQuery({
    queryKey: queryKeys.messaging.catalog(),
    queryFn: getCatalog,
    staleTime: 10 * 60_000,
  });

export const useMessagingOverview = () =>
  useQuery({ queryKey: queryKeys.messaging.overview(), queryFn: getOverview });

export const useMessageTemplates = () =>
  useQuery({ queryKey: queryKeys.messaging.templates(), queryFn: listTemplates });

export const useAutomations = () =>
  useQuery({
    queryKey: queryKeys.messaging.automations(),
    queryFn: listAutomations,
  });

export const useAutomationAudience = (id: string | null) =>
  useQuery({
    queryKey: queryKeys.messaging.audience(id ?? ""),
    queryFn: () => getAutomationAudience(id as string),
    enabled: Boolean(id),
  });

export const useCampaigns = () =>
  useQuery({
    queryKey: queryKeys.messaging.campaigns(),
    queryFn: listCampaigns,
    refetchInterval: 30_000,
  });

export const useAudienceCount = (audience: string) =>
  useQuery({
    queryKey: queryKeys.messaging.audienceCount(audience),
    queryFn: () => getAudienceCount(audience),
    enabled: Boolean(audience),
  });

export const useMessageSends = (params: SendsParams) =>
  useQuery({
    queryKey: queryKeys.messaging.sends(params),
    queryFn: () => listSends(params),
    placeholderData: keepPreviousData,
  });

export const useMessagingSettings = () =>
  useQuery({ queryKey: queryKeys.messaging.settings(), queryFn: getSettings });

export function useSaveTemplate() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ key, payload }: { key: string | null; payload: TemplatePayload }) =>
      key ? updateTemplate(key, payload) : createTemplate(payload),
    onSuccess: invalidate,
  });
}

export function useTestTemplate() {
  return useMutation({
    mutationFn: ({
      key,
      channels,
      language,
      content,
    }: {
      key: string;
      channels: Channel[];
      language: Language;
      content?: TemplateContent;
    }) => testTemplate(key, { channels, language, content }),
  });
}

export function useSaveAutomation() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string | null; payload: AutomationPayload }) =>
      id ? updateAutomation(id, payload) : createAutomation(payload),
    onSuccess: invalidate,
  });
}

export function useDeleteAutomation() {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: deleteAutomation, onSuccess: invalidate });
}

export function useSaveCampaign() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string | null; payload: CampaignPayload }) =>
      id ? updateCampaign(id, payload) : createCampaign(payload),
    onSuccess: invalidate,
  });
}

export function useCancelCampaign() {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: cancelCampaign, onSuccess: invalidate });
}

export function useSaveMessagingSettings() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (payload: Partial<MessagingSettings>) => updateSettings(payload),
    onSuccess: invalidate,
  });
}

export const useUserSearch = (search: string) =>
  useQuery({
    queryKey: queryKeys.messaging.userSearch(search),
    queryFn: () => searchUsers(search),
    enabled: search.trim().length >= 2,
    placeholderData: keepPreviousData,
  });

export function useSendNotification() {
  return useMutation({ mutationFn: sendNotification });
}

export const useEmailTemplates = (enabled = true) =>
  useQuery({
    queryKey: queryKeys.messaging.emailTemplates(),
    queryFn: listEmailTemplates,
    enabled,
  });

export function useSaveEmailTemplate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ key, patch }: { key: string; patch: EmailTemplatePatch }) =>
      updateEmailTemplate(key, patch),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: queryKeys.messaging.emailTemplates(),
      }),
  });
}

export function usePreviewEmailTemplate() {
  return useMutation({
    mutationFn: ({
      key,
      variables,
      theme,
    }: {
      key: string;
      variables: Record<string, string>;
      theme?: EmailTheme;
    }) => previewEmailTemplate(key, variables, theme),
  });
}
