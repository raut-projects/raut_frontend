import { useQuery } from "@tanstack/react-query";

import { getOnboardingStats, getOnboardingUsers } from "@/services/onboarding";
import { queryKeys } from "@/lib/queryKeys";
import type { GetOnboardingUsersParams } from "@/services/onboarding";

// onboarding statistics hook
export function useOnboardingStats() {
  return useQuery({
    queryKey: queryKeys.onboarding.stats(),
    queryFn: getOnboardingStats,
    staleTime: 60_000, // 1 minute
    gcTime: 5 * 60_000, // 5 minutes
  });
}

// onboarding users statistics hook
export function useOnboardingUsers(params: GetOnboardingUsersParams) {
  return useQuery({
    queryKey: queryKeys.onboarding.usersList(params),
    queryFn: () => getOnboardingUsers(params),
    staleTime: 60_000, // 1 minute
    gcTime: 5 * 60_000, // 5 minutes
  });
}
