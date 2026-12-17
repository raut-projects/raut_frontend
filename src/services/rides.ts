// Ride listing and summary service.
// Lists rides with filters and derives summary counts from pagination totals.
// All calls go through `./api`, so failures reject with ApiError.

import { API_ROUTES } from "../lib/config";
import { apiGet } from "./api";
import { mapRide, mapRideDetail } from "./mappers";

// Every summary card is a single status count, so each one is read from
// pagination.total_items instead of paging through the whole book of rides.
const SUMMARY_STATUSES = ["requested", "completed", "cancelled"];

const countRides = async (
  status?: string,
  { signal }: { signal?: AbortSignal } = {},
) => {
  const params: Record<string, string | number> = { page: 1, page_size: 1 };

  if (status) params.status = status;

  const data = await apiGet(API_ROUTES.rides, { params, signal });

  return data?.pagination?.total_items ?? 0;
};

export async function listRides({
  status = "all",
  driverId = "",
  hasDispute = "",
  from = "",
  to = "",
  vehicleType = "all",
  page = 1,
  limit = 10,
} = {}, { signal }: { signal?: AbortSignal } = {}) {
  const params: Record<string, string | number> = {
    page,
    page_size: limit,
    sort_by: "created_at",
    sort_order: "desc",
  };

  if (status && status !== "all") params.status = String(status).toLowerCase();
  if (driverId) params.driver_id = driverId;
  if (hasDispute) params.has_dispute = "true";
  if (vehicleType && vehicleType !== "all") params.vehicle_type = vehicleType;
  if (from) params.start_date = from;
  if (to) params.end_date = to;

  const data = await apiGet(API_ROUTES.rides, { params, signal });
  const items = (data?.items ?? []).map(mapRide);

  return {
    items,
    total: data?.pagination?.total_items ?? items.length,
    page,
    limit,
  };
}

export async function getRideSummary({
  signal,
}: { signal?: AbortSignal } = {}) {
  const [total, pending, delivered, cancelled] = await Promise.all([
    countRides(undefined, { signal }),
    ...SUMMARY_STATUSES.map((status) => countRides(status, { signal })),
  ]);

  return { total, pending, delivered, cancelled };
}

export async function getRideDetail(
  rideId: string,
  { signal }: { signal?: AbortSignal } = {},
) {
  const data = await apiGet(API_ROUTES.rideDetail(rideId), { signal });
  const ride = data?.ride ?? data?.item ?? data;

  return mapRideDetail(ride);
}
