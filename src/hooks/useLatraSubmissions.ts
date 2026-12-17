import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { queryKeys } from "../lib/queryKeys";
import { polledQueryOptions } from "../lib/queryClient";
import {
  getLatraSubmissionStats,
  listLatraSubmissions,
} from "../services/latraSubmissions";

export function useLatraSubmissions(params: {
  submissionType?: string;
  vehicleType?: string;
}) {
  return useQuery({
    queryKey: queryKeys.latra.submissions(params),
    queryFn: ({ signal }) => listLatraSubmissions({ ...params, signal }),
    placeholderData: keepPreviousData,
    ...polledQueryOptions,
    refetchInterval: 30_000,
  });
}

export function useLatraSubmissionStats(days: number, vehicleType?: string) {
  return useQuery({
    queryKey: queryKeys.latra.submissionStats(days, vehicleType),
    queryFn: ({ signal }) =>
      getLatraSubmissionStats({ days, vehicleType, signal }),
    ...polledQueryOptions,
    refetchInterval: 60_000,
  });
}
