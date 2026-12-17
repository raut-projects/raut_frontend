export const VEHICLE_TYPES = ["boda", "bajaji", "car", "xl"] as const;

export type VehicleType = (typeof VEHICLE_TYPES)[number];

export type VehicleTypeFilterValue = VehicleType | "all";

export const VEHICLE_TYPE_LABELS: Record<VehicleType, string> = {
  boda: "Boda",
  bajaji: "Bajaji",
  car: "Car",
  xl: "XL",
};

export function isVehicleType(value: unknown): value is VehicleType {
  return (
    typeof value === "string" &&
    (VEHICLE_TYPES as readonly string[]).includes(value)
  );
}

export function vehicleTypeParam(
  value: string | null | undefined,
): VehicleType | undefined {
  const normalized = String(value ?? "").toLowerCase();
  return isVehicleType(normalized) ? normalized : undefined;
}

export function vehicleTypeLabel(value: string | null | undefined): string {
  const normalized = String(value ?? "").toLowerCase();
  return isVehicleType(normalized)
    ? VEHICLE_TYPE_LABELS[normalized]
    : normalized
      ? normalized.charAt(0).toUpperCase() + normalized.slice(1)
      : "-";
}
