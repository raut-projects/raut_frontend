"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Check, LoaderCircle } from "lucide-react";
import SidePanel from "@/components/SidePanel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useMarkLatraRemittancePaid } from "@/hooks/useLatraLevies";
import {
  formatLevyDate,
  formatLevyTzs,
  PAYMENT_METHOD_OPTIONS,
} from "@/lib/latraLevies";
import {
  markRemittancePaidSchema,
  type MarkRemittancePaidFormValues,
} from "@/schemas/latraLevySchemas";
import type { LatraRemittance } from "@/types/latra";
import { LevyFormField } from "./LevyFormField";
import { RemittanceStatusBadge } from "./RemittanceStatusBadge";

const fieldClass =
  "h-10 bg-white text-sm text-slate-700 focus-visible:border-brand-400 focus-visible:ring-brand-100";

export function MarkRemittancePaidPanel({
  open,
  remittance,
  onClose,
}: {
  open: boolean;
  remittance: LatraRemittance | null;
  onClose: () => void;
}) {
  const markPaid = useMarkLatraRemittancePaid();
  const form = useForm<MarkRemittancePaidFormValues>({
    resolver: zodResolver(markRemittancePaidSchema),
    defaultValues: {
      paymentReference: "",
      paymentMethod: "bank_transfer",
      receiptUrl: "",
    },
  });

  useEffect(() => {
    if (!open) return;

    form.reset({
      paymentReference: remittance?.paymentReference ?? "",
      paymentMethod: remittance?.paymentMethod ?? "bank_transfer",
      receiptUrl: remittance?.receiptUrl ?? "",
    });
  }, [form, open, remittance]);

  const onSubmit = form.handleSubmit(async (values) => {
    if (!remittance?.remittanceId) return;

    try {
      await markPaid.mutateAsync({
        remittanceId: remittance.remittanceId,
        paymentReference: values.paymentReference,
        paymentMethod: values.paymentMethod,
        receiptUrl: values.receiptUrl?.trim() || undefined,
      });
      onClose();
    } catch {
      return;
    }
  });

  const errors = form.formState.errors;

  return (
    <SidePanel
      open={ open }
      onClose={ onClose }
      title="Mark remittance as paid"
      description="Record the payment against this levy batch."
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={ onClose }
            disabled={ markPaid.isPending }
            className="border-slate-200 bg-white"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="mark-remittance-paid-form"
            disabled={ markPaid.isPending || !remittance?.remittanceId }
          >
            { markPaid.isPending ? (
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Check className="size-4" aria-hidden="true" />
            ) }
            { markPaid.isPending ? "Saving..." : "Mark as paid" }
          </Button>
        </>
      }
    >
      <form
        id="mark-remittance-paid-form"
        onSubmit={ onSubmit }
        className="space-y-5"
      >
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
                Rides
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                { remittance?.ridesCount ?? 0 }
              </p>
            </div>
          </div>
        </div>

        <LevyFormField
          label="Payment reference"
          htmlFor="payment-reference"
          hint="Bank reference, mobile-money transaction ID, or receipt number."
          error={ errors.paymentReference?.message }
        >
          <Input
            id="payment-reference"
            placeholder="e.g. LATRA-2026-000184"
            className={ fieldClass }
            { ...form.register("paymentReference") }
          />
        </LevyFormField>

        <LevyFormField
          label="Payment method"
          htmlFor="payment-method"
          error={ errors.paymentMethod?.message }
        >
          <select
            id="payment-method"
            className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
            { ...form.register("paymentMethod") }
          >
            { PAYMENT_METHOD_OPTIONS.map((option) => (
              <option key={ option.value } value={ option.value }>
                { option.label }
              </option>
            )) }
          </select>
        </LevyFormField>

        <LevyFormField
          label="Receipt URL"
          htmlFor="receipt-url"
          hint="Optional. Paste a link to the payment receipt or bank confirmation."
          error={ errors.receiptUrl?.message }
        >
          <Input
            id="receipt-url"
            type="url"
            placeholder="https://..."
            className={ fieldClass }
            { ...form.register("receiptUrl") }
          />
        </LevyFormField>

        <div className="rounded-xl border border-amber-100 bg-amber-50/70 p-4">
          <p className="text-xs font-semibold text-amber-800">
            Before you continue
          </p>
          <p className="mt-1 text-xs leading-5 text-amber-700">
            Confirm the payment has actually left the Raut account. This records
            the remittance as paid but does not verify it with LATRA.
          </p>
        </div>
      </form>
    </SidePanel>
  );
}
