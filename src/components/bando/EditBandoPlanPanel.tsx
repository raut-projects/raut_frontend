"use client";

import { useId, useState } from "react";

import SidePanel from "@/components/SidePanel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useUpdateBandoPlan } from "@/hooks/useBando";
import type { BandoPlan, BandoPlanUpdateInput } from "@/types/bando";

type EditBandoPlanPanelProps = {
  open: boolean;
  plan: BandoPlan | null;
  onClose: () => void;
};

const labelClass = "mb-1.5 block text-xs font-semibold text-slate-600";
const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500";

const toAmount = (value: string) => {
  const parsed = Number(value === "" ? 0 : value);
  return Number.isFinite(parsed) ? parsed : NaN;
};

export function EditBandoPlanPanel({
  open,
  plan,
  onClose,
}: EditBandoPlanPanelProps) {
  const formId = `edit-bando-plan-${useId()}`;
  const activeFieldId = `bando-active-${useId()}`;
  const updateMutation = useUpdateBandoPlan();

  const [name, setName] = useState(plan?.name ?? "");
  const [description, setDescription] = useState(plan?.description ?? "");
  const [durationHours, setDurationHours] = useState(
    String(plan?.duration_hours ?? 0),
  );
  const [priceTzs, setPriceTzs] = useState(String(plan?.price_tzs ?? 0));
  const [dailyCommissionCapTzs, setDailyCommissionCapTzs] = useState(
    String(plan?.daily_commission_cap_tzs ?? 0),
  );
  const [isActive, setIsActive] = useState(plan?.is_active ?? true);
  const [displayOrder, setDisplayOrder] = useState(
    String(plan?.display_order ?? 0),
  );
  const [error, setError] = useState("");

  const close = () => {
    if (updateMutation.isPending) return;
    updateMutation.reset();
    onClose();
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (updateMutation.isPending) return;

    if (!plan?.id) {
      setError("This plan cannot be updated because it has no id.");
      return;
    }

    const trimmedName = name.trim();

    if (!trimmedName) {
      setError("Enter a name for this plan.");
      return;
    }

    const duration = toAmount(durationHours);
    const price = toAmount(priceTzs);
    const commissionCap = toAmount(dailyCommissionCapTzs);
    const order = toAmount(displayOrder);

    if (
      [duration, price, commissionCap, order].some(
        (value) => !Number.isFinite(value) || value < 0,
      )
    ) {
      setError("Prices, duration and display order must be zero or more.");
      return;
    }

    const payload: BandoPlanUpdateInput = {
      name: trimmedName,
      description: description.trim(),
      duration_hours: duration,
      price_tzs: price,
      daily_commission_cap_tzs: commissionCap,
      is_active: isActive,
      display_order: Math.trunc(order),
    };

    setError("");
    updateMutation.mutate(
      { planId: plan.id, payload },
      {
        onSuccess: () => {
          updateMutation.reset();
          onClose();
        },
      },
    );
  };

  const mutationError = updateMutation.error;

  return (
    <SidePanel
      open={ open }
      onClose={ close }
      title="Edit Bando plan"
      description="Update pricing, commission and visibility for this plan."
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={ close }
            disabled={ updateMutation.isPending }
            className="h-auto border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form={ formId }
            disabled={ updateMutation.isPending || !plan?.id }
            className="h-auto px-4 py-2 text-sm font-semibold"
          >
            { updateMutation.isPending ? "Saving…" : "Save changes" }
          </Button>
        </>
      }
    >
      <form id={ formId } onSubmit={ handleSubmit } noValidate className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className={ labelClass }>Plan name</span>
            <Input
              value={ name }
              onChange={ (event) => {
                setName(event.target.value);
                setError("");
              } }
              placeholder="Daily Boda Plan"
              maxLength={ 120 }
              disabled={ updateMutation.isPending }
              className={ inputClass }
            />
          </label>

          <label className="block sm:col-span-2">
            <span className={ labelClass }>Description</span>
            <Textarea
              value={ description }
              onChange={ (event) => setDescription(event.target.value) }
              placeholder="What this plan covers for drivers."
              rows={ 3 }
              maxLength={ 500 }
              disabled={ updateMutation.isPending }
              className={ inputClass }
            />
          </label>

          <label className="block">
            <span className={ labelClass }>Duration (hours)</span>
            <Input
              type="number"
              min={ 0 }
              step={ 1 }
              value={ durationHours }
              onChange={ (event) => {
                setDurationHours(event.target.value);
                setError("");
              } }
              disabled={ updateMutation.isPending }
              className={ inputClass }
            />
          </label>

          <label className="block">
            <span className={ labelClass }>Display order</span>
            <Input
              type="number"
              min={ 0 }
              step={ 1 }
              value={ displayOrder }
              onChange={ (event) => {
                setDisplayOrder(event.target.value);
                setError("");
              } }
              disabled={ updateMutation.isPending }
              className={ inputClass }
            />
          </label>

          <label className="block">
            <span className={ labelClass }>Price (TZS)</span>
            <Input
              type="number"
              min={ 0 }
              step={ 1 }
              value={ priceTzs }
              onChange={ (event) => {
                setPriceTzs(event.target.value);
                setError("");
              } }
              placeholder="0"
              disabled={ updateMutation.isPending }
              className={ inputClass }
            />
          </label>

          <label className="block">
            <span className={ labelClass }>Daily commission cap (TZS)</span>
            <Input
              type="number"
              min={ 0 }
              step={ 1 }
              value={ dailyCommissionCapTzs }
              onChange={ (event) => {
                setDailyCommissionCapTzs(event.target.value);
                setError("");
              } }
              placeholder="0"
              disabled={ updateMutation.isPending }
              className={ inputClass }
            />
          </label>

          <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 sm:col-span-2">
            <div>
              <label htmlFor={ activeFieldId } className="text-sm font-medium text-slate-700">
                Active
              </label>
              <p className="text-xs text-slate-500">
                Active plans are available to drivers immediately.
              </p>
            </div>
            <Switch
              id={ activeFieldId }
              checked={ isActive }
              onCheckedChange={ setIsActive }
              disabled={ updateMutation.isPending }
            />
          </div>
        </div>

        { error || mutationError ? (
          <p className="text-sm font-medium text-rose-600">
            { error ||
              (mutationError instanceof Error
                ? mutationError.message
                : "The plan could not be updated.") }
          </p>
        ) : null }
      </form>
    </SidePanel>
  );
}

export default EditBandoPlanPanel;
