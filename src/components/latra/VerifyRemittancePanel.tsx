"use client";

import { CheckCircle2, LoaderCircle, ShieldCheck } from "lucide-react";
import SidePanel from "@/components/SidePanel";
import { Button } from "@/components/ui/button";
import { useVerifyLatraRemittance } from "@/hooks/useLatraLevies";
import {
  formatLevyDate,
  formatLevyTzs,
  paymentMethodLabel,
} from "@/lib/latraLevies";
import type { LatraRemittance } from "@/types/latra";
import { RemittanceStatusBadge } from "./RemittanceStatusBadge";

export function VerifyRemittancePanel({
  open,
  remittance,
  onClose,
}: {
  open: boolean;
  remittance: LatraRemittance | null;
  onClose: () => void;
}) {
  const verifyRemittance = useVerifyLatraRemittance();

  const onVerify = async () => {
    if (!remittance?.remittanceId) return;

    try {
      await verifyRemittance.mutateAsync(remittance.remittanceId);
      onClose();
    } catch {
      return;
    }
  };

  return (
    <SidePanel
      open={ open }
      onClose={ onClose }
      title="Verify remittance"
      description="Close the loop once LATRA acknowledges the payment."
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={ onClose }
            disabled={ verifyRemittance.isPending }
            className="border-slate-200 bg-white"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={ onVerify }
            disabled={ verifyRemittance.isPending || !remittance?.remittanceId }
          >
            { verifyRemittance.isPending ? (
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <ShieldCheck className="size-4" aria-hidden="true" />
            ) }
            { verifyRemittance.isPending ? "Verifying..." : "Verify remittance" }
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-slate-500">Batch</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                { remittance?.reference ??
                  remittance?.remittanceId ??
                  "Unknown batch" }
              </p>
              <p className="mt-1 text-xs text-slate-500">
                { remittance?.periodStart || remittance?.periodEnd
                  ? `${formatLevyDate(remittance?.periodStart)} – ${formatLevyDate(remittance?.periodEnd)}`
                  : "Period not reported" }
              </p>
            </div>
            { remittance ? (
              <RemittanceStatusBadge status={ remittance.status } />
            ) : null }
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-wide text-slate-400">
                Total levy
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                { formatLevyTzs(remittance?.totalLevyTzs, "TZS 0") }
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wide text-slate-400">
                Payment method
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                { paymentMethodLabel(remittance?.paymentMethod) }
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wide text-slate-400">
                Payment reference
              </p>
              <p className="mt-1 truncate text-sm font-semibold text-slate-900">
                { remittance?.paymentReference ?? "—" }
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wide text-slate-400">
                Paid on
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                { formatLevyDate(remittance?.paidAt) }
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 p-4">
          <div className="flex items-start gap-3">
            <CheckCircle2
              className="mt-0.5 size-4 shrink-0 text-emerald-600"
              aria-hidden="true"
            />
            <div>
              <p className="text-xs font-semibold text-emerald-800">
                Verify only after LATRA acknowledgement
              </p>
              <p className="mt-1 text-xs leading-5 text-emerald-700">
                This marks the batch as verified in Raut. It does not submit
                anything to LATRA, so confirm the acknowledgement in the LATRA
                portal or from their remittance response first.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 p-4">
          <p className="text-xs font-semibold text-slate-700">What changes?</p>
          <ul className="mt-2 space-y-1.5 text-xs leading-5 text-slate-500">
            <li>The batch status moves from Paid to Verified.</li>
            <li>The verified timestamp is recorded on the remittance.</li>
            <li>The batch is removed from the outstanding remittance queue.</li>
          </ul>
        </div>
      </div>
    </SidePanel>
  );
}
