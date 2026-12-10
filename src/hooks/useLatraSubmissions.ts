import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { queryKeys } from "../lib/queryKeys";
import { polledQueryOptions } from "../lib/queryClient";
import {
  getLatraSubmissionStats,
  listLatraSubmissions,
} from "../services/latraSubmissions";

export function useLatraSubmissions(params: {
  submissionType?: string;
}) {
  return useQuery({
    queryKey: queryKeys.latra.submissions(params),
    queryFn: ({ signal }) => listLatraSubmissions({ ...params, signal }),
    placeholderData: keepPreviousData,
    ...polledQueryOptions,
    refetchInterval: 30_000,
  });
}

export function useLatraSubmissionStats(days: number) {
  return useQuery({
    queryKey: queryKeys.latra.submissionStats(days),
    queryFn: ({ signal }) => getLatraSubmissionStats({ days, signal }),
    ...polledQueryOptions,
    refetchInterval: 60_000,
  });
}
