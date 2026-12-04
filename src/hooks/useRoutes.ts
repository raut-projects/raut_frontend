/**
 * Route list and summary hooks with 30s/60s polling and keep-previous data.
 * Collaborates with routes service and queryKeys.
 */
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { queryKeys } from "../lib/queryKeys";
import { polledQueryOptions } from "../lib/queryClient";
import {
  getRouteDetail,
  getRouteSummary,
  listRoutes,
} from "../services/routes";

/**
 * useRoutes hook.
 */
export function useRoutes(params) {
  return useQuery({
    queryKey: queryKeys.routes.list(params),
    queryFn: ({ signal }) => listRoutes(params, { signal }),
    placeholderData: keepPreviousData,
    ...polledQueryOptions,
    refetchInterval: 30_000,
  });
}

/**
 * Fetches a single route from the route detail endpoint.
 *
 * Query key: `routes.detail(routeId)`. Disabled until an id is supplied and
 * polls every 30 seconds so status and activity stay current.
 *
 * @param routeId - Route identifier.
 * @returns A React Query result containing the mapped route.
 */
export function useRouteDetail(routeId?: string | null) {
  return useQuery({
    queryKey: queryKeys.routes.detail(String(routeId ?? "")),
    queryFn: ({ signal }) => getRouteDetail(String(routeId), { signal }),
    enabled: Boolean(routeId),
    ...polledQueryOptions,
    refetchInterval: 30_000,
  });
}

/**
 * useRouteSummary hook.
 */
export function useRouteSummary() {
  return useQuery({
    queryKey: queryKeys.routes.summary,
    queryFn: ({ signal }) => getRouteSummary({ signal }),
    ...polledQueryOptions,
    refetchInterval: 60_000,
  });
}
