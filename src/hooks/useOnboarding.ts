import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { getOnboardingStats, getOnboardingUsers } from "@/services/onboarding";
import { queryKeys } from "@/lib/queryKeys";
import { polledQueryOptions } from "@/lib/queryClient";
import type { GetOnboardingUsersParams } from "@/services/onboarding";

// onboarding statistics hook
export function useOnboardingStats() {
  return useQuery({
    queryKey: queryKeys.onboarding.stats(),
    queryFn: ({ signal }) => getOnboardingStats({ signal }),
    staleTime: 60_000, // 1 minute
    gcTime: 5 * 60_000, // 5 minutes
    ...polledQueryOptions,
    refetchInterval: 60_000,
  });
}

// onboarding users statistics hook
export function useOnboardingUsers(params: GetOnboardingUsersParams) {
  return useQuery({
    queryKey: queryKeys.onboarding.usersList(params),
    queryFn: ({ signal }) => getOnboardingUsers(params, { signal }),
    placeholderData: keepPreviousData,
    staleTime: 60_000, // 1 minute
    gcTime: 5 * 60_000, // 5 minutes
    ...polledQueryOptions,
    refetchInterval: 60_000,
  });
}