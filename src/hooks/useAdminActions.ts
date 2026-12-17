/**
 * Admin action mutations for the operations dashboard.
 * Wraps driver, ride, route, document, payout and user-management service
 * calls in React Query mutations with shared toast feedback and cache
 * invalidation. Collaborates with queryKeys, the toast context and the
 * adminActions/documents/payouts service modules.
 */
import {
  useMutation,
  useQueryClient,
  type QueryKey,
} from "@tanstack/react-query";
import { useToast } from "../components/toastContext";
import { queryKeys } from "../lib/queryKeys";
import {
  cancelRide,
  cancelRoute,
  deactivateUser,
  deleteUser,
  reactivateUser,
  rejectDriver,
  setDriverLicence,
  setUserRole,
  setVehicleChassisNumber,
  submitDriverToLatra,
  submitTripToLatra,
  submitVehicleToLatra,
  suspendDriver,
  unsuspendDriver,
  verifyDriver,
} from "../services/adminActions";
import { approveDocument, rejectDocument } from "../services/documents";
import { approvePayout, rejectPayout, retryPayout } from "../services/payouts";

const DRIVER_CACHE = [queryKeys.drivers.all, queryKeys.dashboard.all];
const RIDE_CACHE = [queryKeys.rides.all, queryKeys.dashboard.all];
const PAYOUT_CACHE = [queryKeys.payouts.all, queryKeys.dashboard.all];
const USER_CACHE = [
  queryKeys.customers.lists(),
  queryKeys.customers.stats,
  queryKeys.staff.lists(),
  queryKeys.me.all,
  queryKeys.dashboard.all,
];

type ActionConfig<TVariables> = {
  mutationFn: (variables: TVariables) => Promise<unknown>;
  successMessage: string | ((variables: TVariables) => string);
  invalidate?: QueryKey[];
};

/**
 * Shared mutation factory for simple admin actions.
 *
 * `TVariables` is inferred from the supplied `mutationFn` so callers get typed
 * `mutate`/`mutateAsync` signatures instead of needing casts at the call site.
 * Invalidates only the caches supplied by each action. Errors surface through
 * the toast context.
 */
const useAction = <TVariables>({
  mutationFn,
  successMessage,
  invalidate = [],
}: ActionConfig<TVariables>) => {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation<unknown, Error, TVariables>({
    mutationFn,

    onSuccess: (_data, variables) => {
      toast.success(
        typeof successMessage === "function"
          ? successMessage(variables)
          : successMessage,
      );

      invalidate.forEach((queryKey) => {
        queryClient.invalidateQueries({ queryKey });
      });
    },

    onError: (error) => {
      toast.error(error?.message ?? "The action could not be completed.");
    },
  });
};

/**
 * Verifies a pending driver application.
 *
 * Variables: `{ driverId }`. Invalidates the shared admin caches via
 * `useAction` and shows a confirmation toast.
 *
 * @returns A React Query mutation; call `mutate({ driverId })`.
 */
export const useVerifyDriver = () =>
  useAction({
    mutationFn: ({ driverId }: { driverId: string | number }) =>
      verifyDriver(driverId),
    successMessage: "Driver verified.",
    invalidate: DRIVER_CACHE,
  });

/**
 * Rejects a pending driver application with a reason.
 *
 * Variables: `{ driverId, reason }`. Invalidates the shared admin caches and
 * shows a confirmation toast.
 *
 * @returns A React Query mutation; call `mutate({ driverId, reason })`.
 */
export const useRejectDriver = () =>
  useAction({
    mutationFn: ({
      driverId,
      reason,
    }: {
      driverId: string | number;
      reason: string;
    }) => rejectDriver(driverId, reason),
    successMessage: "Driver application rejected.",
    invalidate: DRIVER_CACHE,
  });

/**
 * Suspends an active driver with a reason.
 *
 * Variables: `{ driverId, reason }`. Invalidates the shared admin caches and
 * shows a confirmation toast.
 *
 * @returns A React Query mutation; call `mutate({ driverId, reason })`.
 */
export const useSuspendDriver = () =>
  useAction({
    mutationFn: ({
      driverId,
      reason,
    }: {
      driverId: string | number;
      reason: string;
    }) => suspendDriver(driverId, reason),
    successMessage: "Driver suspended.",
    invalidate: DRIVER_CACHE,
  });

/**
 * Reinstates a suspended driver.
 *
 * Variables: `{ driverId }`. Invalidates the shared admin caches and shows a
 * confirmation toast.
 *
 * @returns A React Query mutation; call `mutate({ driverId })`.
 */
export const useUnsuspendDriver = () =>
  useAction({
    mutationFn: ({ driverId }: { driverId: string | number }) =>
      unsuspendDriver(driverId),
    successMessage: "Driver reinstated.",
    invalidate: DRIVER_CACHE,
  });

/**
 * Saves a vehicle's chassis number and refreshes the driver caches.
 *
 * @returns A React Query mutation; call `mutate({ vehicleId, chassisNumber })`.
 */
export const useSetVehicleChassisNumber = () =>
  useAction({
    mutationFn: ({
      vehicleId,
      chassisNumber,
    }: {
      vehicleId: string | number;
      chassisNumber: string | null;
    }) => setVehicleChassisNumber(vehicleId, chassisNumber),
    successMessage: "Chassis number saved.",
    invalidate: DRIVER_CACHE,
  });

/**
 * Saves a driver's licence number and class and refreshes the driver caches.
 *
 * @returns A React Query mutation; call
 * `mutate({ driverId, licenceNumber, licenceCategory })`.
 */
export const useSetDriverLicence = () =>
  useAction({
    mutationFn: ({
      driverId,
      licenceNumber,
      licenceCategory,
    }: {
      driverId: string | number;
      licenceNumber: string | null;
      licenceCategory: string | null;
    }) => setDriverLicence(driverId, licenceNumber, licenceCategory),
    successMessage: "Licence saved.",
    invalidate: DRIVER_CACHE,
  });

type SubmitVehicleToLatraVariables = {
  driverId: string | number;
  vehicleId: string | number;
};

/**
 * Submits a vehicle to LATRA and refreshes the driver caches.
 *
 * Variables: `{ driverId, vehicleId }`. Invalidates the driver detail query
 * plus the shared driver caches so the latest submission status is refetched.
 *
 * @returns A React Query mutation; call `mutate({ driverId, vehicleId })`.
 */
export const useSubmitVehicleToLatra = () => {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation<unknown, Error, SubmitVehicleToLatraVariables>({
    mutationFn: ({ vehicleId }) => submitVehicleToLatra(vehicleId),
    onSuccess: (_data, variables) => {
      toast.success("Vehicle submitted to LATRA.");
      queryClient.invalidateQueries({
        queryKey: queryKeys.drivers.detail(variables.driverId),
      });
      DRIVER_CACHE.forEach((queryKey) => {
        queryClient.invalidateQueries({ queryKey });
      });
    },
    onError: (error) => {
      toast.error(
        error?.message ?? "Vehicle submission could not be completed.",
      );
    },
  });
};

type SubmitDriverToLatraVariables = {
  driverId: string | number;
};

export const useSubmitDriverToLatra = () => {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation<unknown, Error, SubmitDriverToLatraVariables>({
    mutationFn: ({ driverId }) => submitDriverToLatra(driverId),
    onSuccess: (_data, variables) => {
      toast.success("Driver submitted to LATRA.");
      queryClient.invalidateQueries({
        queryKey: queryKeys.drivers.detail(variables.driverId),
      });
      DRIVER_CACHE.forEach((queryKey) => {
        queryClient.invalidateQueries({ queryKey });
      });
    },
    onError: (error) => {
      toast.error(
        error?.message ?? "Driver submission could not be completed.",
      );
    },
  });
};

/**
 * Cancels a ride, optionally with a reason and refund.
 *
 * Variables: `{ rideId, reason, refund }`. Invalidates `rides.all` in addition
 * to the shared admin caches.
 *
 * @returns A React Query mutation; call `mutate({ rideId, reason, refund })`.
 */
type SubmitTripToLatraVariables = {
  rideId: string | number;
};

export const useSubmitTripToLatra = () => {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation<unknown, Error, SubmitTripToLatraVariables>({
    mutationFn: ({ rideId }) => submitTripToLatra(rideId),
    onSuccess: (_data, variables) => {
      toast.success("Trip submitted to LATRA.");
      queryClient.invalidateQueries({
        queryKey: queryKeys.rides.all,
      });
      RIDE_CACHE.forEach((queryKey) => {
        queryClient.invalidateQueries({ queryKey });
      });
    },
    onError: (error) => {
      toast.error(error?.message ?? "Trip submission could not be completed.");
    },
  });
};

/**
 * Cancels a ride, optionally with a reason and refund.
 */
type SubmitTripsToLatraVariables = {
  rideIds: Array<string | number>;
};

export const useSubmitTripsToLatra = () => {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation<
    { submitted: number; failed: number },
    Error,
    SubmitTripsToLatraVariables
  >({
    mutationFn: async ({ rideIds }) => {
      let submitted = 0;
      let failed = 0;

      for (const rideId of rideIds) {
        try {
          await submitTripToLatra(rideId);
          submitted += 1;
        } catch {
          failed += 1;
        }
      }

      return { submitted, failed };
    },
    onSuccess: ({ submitted, failed }) => {
      RIDE_CACHE.forEach((queryKey) => {
        queryClient.invalidateQueries({ queryKey });
      });

      if (failed > 0) {
        toast.error(
          `${submitted} trip${submitted === 1 ? "" : "s"} submitted to LATRA. ${failed} failed and need review.`,
        );
      } else {
        toast.success(
          `${submitted} trip${submitted === 1 ? "" : "s"} submitted to LATRA.`,
        );
      }
    },
    onError: (error) => {
      toast.error(error?.message ?? "Trip submission could not be completed.");
    },
  });
};

export const useCancelRide = () =>
  useAction({
    mutationFn: ({
      rideId,
      reason,
      refund,
    }: {
      rideId: string | number;
      reason: string;
      refund: boolean;
    }) => cancelRide(rideId, reason, refund),
    successMessage: "Ride cancelled.",
    invalidate: RIDE_CACHE,
  });

/**
 * Cancels a route and optionally its affected rides.
 *
 * Variables: `{ routeId, reason, cancelRides }`. Invalidates `routes.all` and
 * `rides.all` in addition to the shared admin caches.
 *
 * @returns A React Query mutation; call `mutate({ routeId, reason, cancelRides })`.
 */
export const useCancelRoute = () =>
  useAction({
    mutationFn: ({
      routeId,
      reason,
      cancelRides,
    }: {
      routeId: string | number;
      reason: string;
      cancelRides: boolean;
    }) => cancelRoute(routeId, reason, cancelRides),
    successMessage: "Route cancelled.",
    invalidate: [queryKeys.routes.all, ...RIDE_CACHE],
  });

/**
 * Approves a driver document with optional notes.
 *
 * Variables: `{ documentId, notes }`. Invalidates `documents.all` in addition
 * to the shared admin caches.
 *
 * @returns A React Query mutation; call `mutate({ documentId, notes })`.
 */
export const useApproveDocument = () =>
  useAction({
    mutationFn: ({
      documentId,
      review,
    }: {
      documentId: string | number;
      review?: Record<string, unknown>;
    }) => approveDocument(documentId, review),
    successMessage: "Document approved.",
    invalidate: [queryKeys.documents.all, ...DRIVER_CACHE],
  });

/**
 * Rejects a driver document with a reason.
 *
 * Variables: `{ documentId, reason }`. Invalidates `documents.all` in addition
 * to the shared admin caches.
 *
 * @returns A React Query mutation; call `mutate({ documentId, reason })`.
 */
export const useRejectDocument = () =>
  useAction({
    mutationFn: ({
      documentId,
      reason,
      review,
    }: {
      documentId: string | number;
      reason: string;
      review?: Record<string, unknown>;
    }) => rejectDocument(documentId, reason, review),
    successMessage: "Document rejected.",
    invalidate: [queryKeys.documents.all, ...DRIVER_CACHE],
  });

/**
 * Approves a single payout with optional notes.
 *
 * Variables: `{ payoutId, notes }`. Invalidates `payouts.all` in addition to
 * the shared admin caches.
 *
 * @returns A React Query mutation; call `mutate({ payoutId, notes })`.
 */
export const useApprovePayout = () =>
  useAction({
    mutationFn: ({
      payoutId,
      notes,
    }: {
      payoutId: string | number;
      notes?: string;
    }) => approvePayout(payoutId, notes),
    successMessage: "Payout approved.",
    invalidate: PAYOUT_CACHE,
  });

type BatchPayout = {
  id: string | number;
  driverName: string;
  amount: number;
};

type BatchPayoutResult = {
  payoutId: string | number;
  status: "approved" | "failed";
  message?: string;
};

type BatchPayoutProgress =
  | BatchPayoutResult
  | {
      payoutId: string | number;
      status: "processing";
    };

type ApprovePayoutBatchVariables = {
  payouts: BatchPayout[];
  onProgress?: (progress: BatchPayoutProgress) => void;
};

/**
 * Approves payouts sequentially so one failure does not abort the batch.
 *
 * Variables: `{ payouts, onProgress? }`. Each payout reports `processing` and
 * then `approved` or `failed` through `onProgress`. The mutation resolves with
 * a result per payout, invalidates `payouts.all` and `dashboard.all`, and
 * shows a partial-success toast when any approval failed.
 *
 * @returns A React Query mutation exposing the per-payout results to callers.
 */
export function useApprovePayoutBatch() {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation<BatchPayoutResult[], Error, ApprovePayoutBatchVariables>({
    mutationFn: async ({ payouts, onProgress }) => {
      const results = [];

      // Sequential on purpose: the backend approves one payout at a time and
      // progress callbacks must preserve the caller's ordering.
      for (const payout of payouts) {
        onProgress?.({
          payoutId: payout.id,
          status: "processing" as const,
        });

        try {
          await approvePayout(payout.id, "Batch approval");
          const result: BatchPayoutResult = {
            payoutId: payout.id,
            status: "approved",
          };
          results.push(result);
          onProgress?.(result);
        } catch (error) {
          const result: BatchPayoutResult = {
            payoutId: payout.id,
            status: "failed",
            message: error?.message ?? "Approval failed.",
          };
          results.push(result);
          onProgress?.(result);
        }
      }

      return results;
    },
    onSuccess: (results) => {
      PAYOUT_CACHE.forEach((queryKey) => {
        queryClient.invalidateQueries({ queryKey });
      });

      const approved = results.filter(
        (result) => result.status === "approved",
      ).length;
      const failed = results.length - approved;

      if (failed > 0) {
        toast.error(
          `${approved} payout${approved === 1 ? "" : "s"} approved. ${failed} failed and need review.`,
        );
      } else {
        toast.success(
          `${approved} payout${approved === 1 ? "" : "s"} approved.`,
        );
      }
    },
  });
}

/**
 * Rejects a payout with a reason.
 *
 * Variables: `{ payoutId, reason }`. Invalidates `payouts.all` in addition to
 * the shared admin caches.
 *
 * @returns A React Query mutation; call `mutate({ payoutId, reason })`.
 */
export const useRejectPayout = () =>
  useAction({
    mutationFn: ({
      payoutId,
      reason,
    }: {
      payoutId: string | number;
      reason: string;
    }) => rejectPayout(payoutId, reason),
    successMessage: "Payout rejected.",
    invalidate: PAYOUT_CACHE,
  });

/**
 * Queues a failed payout for another processing attempt.
 *
 * Variables: `{ payoutId }`. Invalidates `payouts.all` in addition to the
 * shared admin caches.
 *
 * @returns A React Query mutation; call `mutate({ payoutId })`.
 */
export const useRetryPayout = () =>
  useAction({
    mutationFn: ({ payoutId }: { payoutId: string | number }) =>
      retryPayout(payoutId),
    successMessage: "Payout queued for another attempt.",
    invalidate: PAYOUT_CACHE,
  });

/**
 * Changes a user's platform role.
 *
 * Variables: `{ userId, role }`. The success toast formats the returned role
 * name. Invalidates the shared admin caches.
 *
 * @returns A React Query mutation; call `mutate({ userId, role })`.
 */
export const useSetUserRole = () =>
  useAction({
    mutationFn: ({ userId, role }: { userId: string | number; role: string }) =>
      setUserRole(userId, role),
    successMessage: ({ role }) => `Role changed to ${role.replace("_", " ")}.`,
    invalidate: USER_CACHE,
  });

/**
 * Deactivates a user account with an optional reason.
 *
 * Variables: `{ userId, reason }`. Invalidates the shared admin caches.
 *
 * @returns A React Query mutation; call `mutate({ userId, reason })`.
 */
export const useDeactivateUser = () =>
  useAction({
    mutationFn: ({
      userId,
      reason,
    }: {
      userId: string | number;
      reason: string;
    }) => deactivateUser(userId, reason),
    successMessage: "Account deactivated.",
    invalidate: USER_CACHE,
  });

/**
 * Reactivates a previously deactivated user account.
 *
 * Variables: `{ userId }`. Invalidates the shared admin caches.
 *
 * @returns A React Query mutation; call `mutate({ userId })`.
 */
export const useReactivateUser = () =>
  useAction({
    mutationFn: ({ userId }: { userId: string | number }) =>
      reactivateUser(userId),
    successMessage: "Account reactivated.",
    invalidate: USER_CACHE,
  });

/**
 * Permanently deletes a user account.
 *
 * Variables: `{ userId }`. Invalidates the shared admin caches.
 *
 * @returns A React Query mutation; call `mutate({ userId })`.
 */
export const useDeleteUser = () =>
  useAction({
    mutationFn: ({ userId }: { userId: string | number }) => deleteUser(userId),
    successMessage: "Account deleted.",
    invalidate: USER_CACHE,
  });
