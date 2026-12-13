import { API_ROUTES } from "../lib/config";
import { apiGet, apiPatch, apiPost } from "./api";
import { mapBandoPlan, mapBandoPlans } from "./mappers";
import type {
  BandoPlan,
  BandoPlanInput,
  BandoPlanUpdateInput,
} from "@/types/bando";

export async function listBandoPlans({
  signal,
}: { signal?: AbortSignal } = {}): Promise<BandoPlan[]> {
  const data = await apiGet(API_ROUTES.bando, { signal });
  return mapBandoPlans(data) as BandoPlan[];
}

export async function createBandoPlan(
  payload: BandoPlanInput,
  { signal }: { signal?: AbortSignal } = {},
) {
  return apiPost(API_ROUTES.bando, payload, { signal });
}

export async function updateBandoPlan(
  planId: string,
  payload: BandoPlanUpdateInput,
  { signal }: { signal?: AbortSignal } = {},
) {
  return apiPatch(API_ROUTES.bandoPlan(planId), payload, { signal });
}
