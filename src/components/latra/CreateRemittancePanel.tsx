"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { CalendarDays, LoaderCircle } from "lucide-react";
import SidePanel from "@/components/SidePanel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCreateLatraRemittance } from "@/hooks/useLatraLevies";
import {
  currentMonthRange,
  remittanceRangePresets,
} from "@/lib/latraLevies";
import {
  createRemittanceSchema,
  type CreateRemittanceFormValues,
} from "@/schemas/latraLevySchemas";
import { LevyFormField } from "./LevyFormField";

const fieldClass =
  "h-10 bg-white text-sm text-slate-700 focus-visible:border-brand-400 focus-visible:ring-brand-100";

export function CreateRemittancePanel({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const createRemittance = useCreateLatraRemittance();
  const defaultRange = currentMonthRange();
  const presets = remittanceRangePresets();
  const form = useForm<CreateRemittanceFormValues>({
    resolver: zodResolver(createRemittanceSchema),
    defaultValues: {
      startDate: defaultRange.start,
      endDate: defaultRange.end,
      notes: "",
    },
  });

  useEffect(() => {
    if (!open) return;

    form.reset({
      startDate: currentMonthRange().start,
      endDate: currentMonthRange().end,
      notes: "",
    });
  }, [form, open]);

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await createRemittance.mutateAsync({
        startDate: values.startDate,
        endDate: values.endDate,
        notes: values.notes?.trim() || undefined,
      });
      onClose();
    } catch {
      return;
    }
  });

  const errors = form.formState.errors;

  return (
    <SidePanel
      open={open}
      onClose={onClose}
      title="Create remittance batch"
      description="Build a levy batch from completed rides in a period."
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={createRemittance.isPending}
            className="border-slate-200 bg-white"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="create-remittance-form"
            disabled={createRemittance.isPending}
          >
            {createRemittance.isPending ? (
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <CalendarDays className="size-4" aria-hidden="true" />
            )}
            {createRemittance.isPending ? "Creating..." : "Create batch"}
          </Button>
        </>
      }
    >
      <form id="create-remittance-form" onSubmit={onSubmit} className="space-y-5">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs font-semibold text-slate-700">Quick ranges</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {presets.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  form.setValue("startDate", preset.start, {
                    shouldValidate: true,
                  });
                  form.setValue("endDate", preset.end, { shouldValidate: true });
                }}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-slate-300 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <LevyFormField
            label="Period start"
            htmlFor="remittance-start-date"
            error={errors.startDate?.message}
          >
            <Input
              id="remittance-start-date"
              type="date"
              className={fieldClass}
              {...form.register("startDate")}
            />
          </LevyFormField>

          <LevyFormField
            label="Period end"
            htmlFor="remittance-end-date"
            error={errors.endDate?.message}
          >
            <Input
              id="remittance-end-date"
              type="date"
              className={fieldClass}
              {...form.register("endDate")}
            />
          </LevyFormField>
        </div>

        <LevyFormField
          label="Notes"
          htmlFor="remittance-notes"
          hint="Optional. Add context for the finance or compliance team."
          error={errors.notes?.message}
        >
          <Textarea
            id="remittance-notes"
            rows={4}
            placeholder="e.g. November mobile-money and cash levy"
            className="resize-none bg-white text-sm text-slate-700 focus-visible:border-brand-400 focus-visible:ring-brand-100"
            {...form.register("notes")}
          />
        </LevyFormField>
      </form>
    </SidePanel>
  );
}
