"use client";

import {
  VEHICLE_TYPES,
  VEHICLE_TYPE_LABELS,
  type VehicleTypeFilterValue,
} from "@/lib/vehicleTypes";

type VehicleTypeFilterProps = {
  value: string;
  onChange: (value: VehicleTypeFilterValue) => void;
  variant?: "select" | "pills";
  className?: string;
};

const selectClass =
  "h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100";

export default function VehicleTypeFilter({
  value,
  onChange,
  variant = "select",
  className = "",
}: VehicleTypeFilterProps) {
  const current = (value || "all") as VehicleTypeFilterValue;

  if (variant === "pills") {
    return (
      <div
        role="group"
        aria-label="Vehicle type"
        className={`inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1 ${className}`}
      >
        {(["all", ...VEHICLE_TYPES] as VehicleTypeFilterValue[]).map((item) => {
          const active = current === item;
          return (
            <button
              key={item}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(item)}
              className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                active
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {item === "all" ? "All" : VEHICLE_TYPE_LABELS[item]}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <label className={`grid gap-1 ${className}`}>
      <span className="text-xs font-semibold text-slate-600">Vehicle type</span>
      <select
        value={current}
        onChange={(event) =>
          onChange(event.target.value as VehicleTypeFilterValue)
        }
        aria-label="Filter by vehicle type"
        className={selectClass}
      >
        <option value="all">All vehicles</option>
        {VEHICLE_TYPES.map((item) => (
          <option key={item} value={item}>
            {VEHICLE_TYPE_LABELS[item]}
          </option>
        ))}
      </select>
    </label>
  );
}
