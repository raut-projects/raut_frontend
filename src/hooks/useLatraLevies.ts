import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useToast } from "../components/toastContext";
import { queryKeys } from "../lib/queryKeys";
import { polledQueryOptions } from "../lib/queryClient";
import type { LatraLevyPeriod, LatraRemittance } from "../types/latra";
import {
  createLatraRemittance,
  getLatraLevyByPeriod,
  getLatraLevyOutstanding,
  getLatraLevyQuarterlyCurrent,
  getLatraLevyQuarterlyHistory,
  getLatraRemittanceDetail,
  listLatraRemittances,
  markLatraRemittancePaid,
  verifyLatraRemittance,
} from "../services/latraLevies";

export function useLatraLevyOutstanding() {
  return useQuery({
    queryKey: queryKeys.latra.levy.outstanding,
    queryFn: ({ signal }) => getLatraLevyOutstanding({ signal }),
    ...polledQueryOptions,
    refetchInterval: 60_000,
  });
}

export function useLatraLevyByPeriod({
  period,
  limit,
}: {
  period: LatraLevyPeriod;
  limit: number;
}) {
  return useQuery({
    queryKey: queryKeys.latra.levy.byPeriod({ period, limit }),
    queryFn: ({ signal }) => getLatraLevyByPeriod({ period, limit, signal }),
    placeholderData: keepPreviousData,
    ...polledQueryOptions,
    refetchInterval: 300_000,
  });
}

export function useLatraLevyQuarterlyCurrent() {
  return useQuery({
    queryKey: queryKeys.latra.levy.quarterlyCurrent,
    queryFn: ({ signal }) => getLatraLevyQuarterlyCurrent({ signal }),
    ...polledQueryOptions,
    refetchInterval: 60_000,
  });
}

export function useLatraLevyQuarterlyHistory({ limit }: { limit: number }) {
  return useQuery({
    queryKey: queryKeys.latra.levy.quarterlyHistory({ limit }),
    queryFn: ({ signal }) => getLatraLevyQuarterlyHistory({ limit, signal }),
    placeholderData: keepPreviousData,
    ...polledQueryOptions,
    refetchInterval: 300_000,
  });
}

export function useLatraRemittances({
  status,
  limit,
}: {
  status: string;
  limit: number;
}) {
  return useQuery({
    queryKey: queryKeys.latra.levy.remittances({ status, limit }),
    queryFn: ({ signal }) => listLatraRemittances({ status, limit, signal }),
    placeholderData: keepPreviousData,
    ...polledQueryOptions,
    refetchInterval: 30_000,
  });
}

export function useLatraRemittanceDetail(remittanceId: string | null) {
  return useQuery({
    queryKey: queryKeys.latra.levy.remittanceDetail(remittanceId),
    queryFn: ({ signal }) =>
      getLatraRemittanceDetail(remittanceId as string, { signal }),
    enabled: Boolean(remittanceId),
    ...polledQueryOptions,
    refetchInterval: 30_000,
  });
}

function useLevyInvalidation() {
  const queryClient = useQueryClient();

  return () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.latra.levy.all });
  };
}

export function useCreateLatraRemittance() {
  const toast = useToast();
  const invalidate = useLevyInvalidation();

  return useMutation<
    LatraRemittance | null,
    Error,
    { startDate: string; endDate: string; notes?: string }
  >({
    mutationFn: (input) => createLatraRemittance(input),
    onSuccess: () => {
      toast.success("Remittance batch created.");
      invalidate();
    },
    onError: (error) => {
      toast.error(
        error?.message ?? "The remittance batch could not be created.",
      );
    },
  });
}

export function useMarkLatraRemittancePaid() {
  const toast = useToast();
  const invalidate = useLevyInvalidation();

  return useMutation<
    unknown,
    Error,
    {
      remittanceId: string;
      paymentReference: string;
      paymentMethod: string;
      receiptUrl?: string;
    }
  >({
    mutationFn: (input) => markLatraRemittancePaid(input),
    onSuccess: () => {
      toast.success("Remittance marked as paid.");
      invalidate();
    },
    onError: (error) => {
      toast.error(error?.message ?? "The remittance could not be updated.");
    },
  });
}

export function useVerifyLatraRemittance() {
  const toast = useToast();
  const invalidate = useLevyInvalidation();

  return useMutation<unknown, Error, string>({
    mutationFn: (remittanceId) => verifyLatraRemittance(remittanceId),
    onSuccess: () => {
      toast.success("Remittance verified.");
      invalidate();
    },
    onError: (error) => {
      toast.error(error?.message ?? "The remittance could not be verified.");
    },
  });
}
