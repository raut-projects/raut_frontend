import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useToast } from "@/components/toastContext";
import {
  createBandoPlan,
  listBandoPlans,
  updateBandoPlan,
} from "@/services/bando";
import { queryKeys } from "@/lib/queryKeys";
import { polledQueryOptions } from "@/lib/queryClient";
import type { BandoPlanInput, BandoPlanUpdateInput } from "@/types/bando";

export function useBandoPlans() {
  return useQuery({
    queryKey: queryKeys.bando.plans(),
    queryFn: ({ signal }) => listBandoPlans({ signal }),
    staleTime: 60_000,
    ...polledQueryOptions,
    refetchInterval: 60_000,
  });
}

export function useCreateBandoPlan() {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (payload: BandoPlanInput) => createBandoPlan(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.bando.plans() });
      toast.success("Bando plan created.");
    },
    onError: (error: Error) => {
      toast.error(error, "The Bando plan could not be created.");
    },
  });
}

export function useUpdateBandoPlan() {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: ({
      planId,
      payload,
    }: {
      planId: string;
      payload: BandoPlanUpdateInput;
    }) => updateBandoPlan(planId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.bando.plans() });
      toast.success("Bando plan updated.");
    },
    onError: (error: Error) => {
      toast.error(error, "The Bando plan could not be updated.");
    },
  });
}
