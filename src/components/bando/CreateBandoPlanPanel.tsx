"use client";

import { useId, useState } from "react";

import SidePanel from "@/components/SidePanel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useCreateBandoPlan } from "@/hooks/useBando";
import type { BandoPlanInput } from "@/types/bando";

type CreateBandoPlanPanelProps = {
  open: boolean;
  onClose: () => void;
};

const labelClass = "mb-1.5 block text-xs font-semibold text-slate-600";
const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500";

const PERIOD_OPTIONS = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
];

const VEHICLE_OPTIONS = [
  { value: "boda", label: "Bodaboda" },
  { value: "car", label: "Car" },
  { value: "bajaji", label: "Bajaji" },
];

const CODE_CHARS = "abcdefghijklmnopqrstuvwxyz0123456789";

// Generates a plan code in the same shape as existing plans
// (e.g. "fzmuzebnvtro91_e7"). The backend has no documented auto-generate, so
// the UI creates a code and sends it with the create request.
function generateBandoCode() {
  const randomBlock = (length: number) => {
    let out = "";
    for (let index = 0; index < length; index += 1) {
      out += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
    }
    return out;
  };

  return `${randomBlock(14)}_${randomBlock(2)}`;
}

const toAmount = (value: string) => {
  const parsed = Number(value === "" ? 0 : value);
  return Number.isFinite(parsed) ? parsed : NaN;
};

export function CreateBandoPlanPanel({
  open,
  onClose,
}: CreateBandoPlanPanelProps) {
  const formId = `create-bando-plan-${useId()}`;
  const activeFieldId = `bando-active-${useId()}`;
  const createMutation = useCreateBandoPlan();

  const [code, setCode] = useState(generateBandoCode);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [period, setPeriod] = useState("daily");
  const [durationHours, setDurationHours] = useState("0");
  const [priceTzs, setPriceTzs] = useState("");
  const [vehicleType, setVehicleType] = useState("boda");
  const [dailyCommissionCapTzs, setDailyCommissionCapTzs] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [displayOrder, setDisplayOrder] = useState("0");
  const [error, setError] = useState("");

  const resetForm = () => {
    setCode(generateBandoCode());
    setName("");
    setDescription("");
    setPeriod("daily");
    setDurationHours("0");
    setPriceTzs("");
    setVehicleType("boda");
    setDailyCommissionCapTzs("");
    setIsActive(true);
    setDisplayOrder("0");
    setError("");
  };

  const close = () => {
    if (createMutation.isPending) return;
    createMutation.reset();
    resetForm();
    onClose();
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (createMutation.isPending) return;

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

    const payload: BandoPlanInput = {
      code,
      name: trimmedName,
      description: description.trim(),
      period,
      duration_hours: duration,
      price_tzs: price,
      vehicle_type: vehicleType,
      daily_commission_cap_tzs: commissionCap,
      is_active: isActive,
      display_order: Math.trunc(order),
    };

    setError("");
    createMutation.mutate(payload, {
      onSuccess: () => {
        createMutation.reset();
        resetForm();
        onClose();
      },
    });
  };

  const mutationError = createMutation.error;

  return (
    <SidePanel
      open={ open }
      onClose={ close }
      title="Create Bando plan"
      description="Add a subscription plan that covers driver commission."
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={ close }
            disabled={ createMutation.isPending }
            className="h-auto border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form={ formId }
            disabled={ createMutation.isPending }
            className="h-auto px-4 py-2 text-sm font-semibold"
          >
            { createMutation.isPending ? "Creating…" : "Create plan" }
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
              placeholder="Daily Bando Plan"
              maxLength={ 120 }
              disabled={ createMutation.isPending }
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
              disabled={ createMutation.isPending }
              className={ inputClass }
            />
          </label>

          <label className="block">
            <span className={ labelClass }>Period</span>
            <select
              value={ period }
              onChange={ (event) => {
                setPeriod(event.target.value);
                setError("");
              } }
              disabled={ createMutation.isPending }
              className={ inputClass }
            >
              { PERIOD_OPTIONS.map((option) => (
                <option key={ option.value } value={ option.value }>
                  { option.label }
                </option>
              )) }
            </select>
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
              disabled={ createMutation.isPending }
              className={ inputClass }
            />
          </label>

          <label className="block">
            <span className={ labelClass }>Vehicle type</span>
            <select
              value={ vehicleType }
              onChange={ (event) => {
                setVehicleType(event.target.value);
                setError("");
              } }
              disabled={ createMutation.isPending }
              className={ inputClass }
            >
              { VEHICLE_OPTIONS.map((option) => (
                <option key={ option.value } value={ option.value }>
                  { option.label }
                </option>
              )) }
            </select>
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
              disabled={ createMutation.isPending }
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
              disabled={ createMutation.isPending }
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
              disabled={ createMutation.isPending }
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
              disabled={ createMutation.isPending }
            />
          </div>
        </div>

        <p className="text-xs text-slate-400">
          Plan code: <span className="font-mono text-slate-500">{ code }</span>
        </p>

        { error || mutationError ? (
          <p className="text-sm font-medium text-rose-600">
            { error ||
              (mutationError instanceof Error
                ? mutationError.message
                : "The plan could not be created.") }
          </p>
        ) : null }
      </form>
    </SidePanel>
  );
}

export default CreateBandoPlanPanel;
