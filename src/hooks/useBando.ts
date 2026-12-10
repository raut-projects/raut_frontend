import { useQuery } from "@tanstack/react-query";

import { listBandoPlans } from "@/services/bando";
import { queryKeys } from "@/lib/queryKeys";
import { polledQueryOptions } from "@/lib/queryClient";

export function useBandoPlans() {
  return useQuery({
    queryKey: queryKeys.bando.plans(),
    queryFn: ({ signal }) => listBandoPlans({ signal }),
    staleTime: 60_000,
    ...polledQueryOptions,
    refetchInterval: 60_000,
  });
}
