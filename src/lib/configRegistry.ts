// Configuration registry for the platform settings screens. Maps backend config
// records to typed field specs, drives the draft -> diff -> updates flow, and
// organizes fields into pricing tabs, feature flags and operations sections.
// Value keys let a field read/write a named property inside a record's value
// object, and unit metadata drives display formatting.

import type {
  ConfigRecord,
  ConfigUpdate,
  ConfigValue,
  FieldErrors,
} from "@/types/platformConfig";

/** Input control rendered for a config field. */
export type ConfigFieldType = "number" | "text" | "switch" | "select";

/** Unit used to format and label a config field's value. */
export type ConfigFieldUnit =
  | "money"
  | "percent"
  | "multiplier"
  | "ratio"
  | "minutes"
  | "seconds"
  | "meters"
  | "km"
  | "count";

/**
 * Declarative spec for one config field.
 *
 * `key` is the config record key; `valueKey` names the property to read/write
 * inside the record's value object (defaults to "value" or "enabled").
 * `pattern` optionally constrains text values before saving.
 */
export type ConfigFieldSpec = {
  key: string;
  label: string;
  type: "number" | "text" | "switch" | "select" | "json" | "phones";
  unit?: ConfigFieldUnit;
  hint?: string;
  min?: number;
  max?: number;
  step?: number;
  pattern?: RegExp;
  patternMessage?: string;
  placeholder?: string;
  options?: Array<{ label: string; value: string }>;
  valueKey?: string;
  order?: number;
  readOnly?: boolean;
  alwaysEditable?: boolean;
};
export type ConfigSectionSpec = {
  id: string;
  title: string;
  description?: string;
  fields: ConfigFieldSpec[];
};

export const fieldDraftKey = (spec: ConfigFieldSpec, composite = false) =>
  composite && spec.valueKey ? `${spec.key}::${spec.valueKey}` : spec.key;

export const fieldRecordKey = (fieldKey: string) => fieldKey.split("::", 1)[0];

/** Identifier for each pricing tab. */
export type PricingTabId = "duo" | "private" | "public";

/** A pricing tab with its grouped sections. */
export type PricingTabSpec = {
  id: PricingTabId;
  label: string;
  description: string;
  sections: ConfigSectionSpec[];
};

/** Editable draft state: config key to its string or boolean value. */
export type ConfigDraft = Record<string, string | boolean>;

// Identity helper that keeps field-spec literals type-checked.
const field = (spec: ConfigFieldSpec): ConfigFieldSpec => spec;

// Shorthands for common number field specs.
const money = (
  key: string,
  label: string,
  hint?: string,
  extra: Partial<ConfigFieldSpec> = {},
) => field({ key, label, type: "number", unit: "money", hint, ...extra });

const percent = (
  key: string,
  label: string,
  hint?: string,
  extra: Partial<ConfigFieldSpec> = {},
) => field({ key, label, type: "number", unit: "percent", hint, ...extra });

const multiplier = (
  key: string,
  label: string,
  hint?: string,
  extra: Partial<ConfigFieldSpec> = {},
) =>
  field({
    key,
    label,
    type: "number",
    unit: "multiplier",
    step: 0.1,
    hint,
    ...extra,
  });

// Feature-flag field spec; toggles read and write the "enabled" value key.
const toggle = (key: string, label: string, hint?: string) =>
  field({ key, label, type: "switch", valueKey: "enabled", hint });

/**
 * Field specs for known config keys, keyed by config key. Records without an
 * entry fall back to a spec inferred from their value (see fieldSpecFor).
 */
const CONFIG_FIELD_LIST: ConfigFieldSpec[] = [
  // DUO - commission and revenue.
  field({
    key: "duo.commission_type",
    label: "Commission model",
    type: "text",
    valueKey: "type",
    hint: "Model used to split DUO commission between host and co-riders.",
  }),
  percent(
    "commission.duo_ride",
    "DUO ride commission",
    "Share of the host fare.",
  ),
  percent(
    "commission.duo_additional_rate",
    "Additional co-rider commission",
    "Applied to each extra co-rider.",
  ),
  toggle(
    "commission.duo_additional_exempt",
    "Exempt additional co-rider commission",
    "Do not charge commission on extra co-riders.",
  ),
  toggle(
    "duo.two_stream_commission",
    "Two-stream commission",
    "Charge commission separately for the host and co-rider streams.",
  ),
  percent(
    "duo.revenue_pool_split",
    "Revenue pool split",
    "Share of the fare placed in the shared revenue pool.",
  ),
  percent("duo.revenue_pool_split", "Driver share", undefined, {
    valueKey: "driver_percent",
  }),
  percent("duo.revenue_pool_split", "Platform share", undefined, {
    valueKey: "platform_percent",
  }),
  field({
    key: "duo.revenue_pool_split",
    label: "Revenue pool value",
    type: "number",
    unit: "percent",
    valueKey: "value",
  }),
  percent(
    "duo.contribution_split",
    "Contribution split",
    "How the shared revenue pool is divided between participants.",
  ),
  percent("duo.contribution_split", "Revenue pool share", undefined, {
    valueKey: "revenue_pool_percent",
  }),
  percent("duo.contribution_split", "Host discount share", undefined, {
    valueKey: "host_discount_percent",
  }),
  field({
    key: "duo.min_total_revenue_ratio",
    label: "Minimum revenue ratio",
    type: "number",
    unit: "ratio",
    step: 0.01,
    hint: "Floor for total DUO revenue relative to a solo ride.",
  }),

  // DUO - discounts and subsidies.
  percent(
    "duo.host_max_discount",
    "Host maximum discount",
    "Cap on the host discount.",
  ),
  percent(
    "duo.host_upfront_discount",
    "Host upfront discount",
    "Discount shown to the host before matching.",
  ),
  percent(
    "duo.corider_base_discount",
    "DUO discount",
    "Discount applied to the co-rider fare when riders share a DUO ride.",
    { min: 0, max: 50 },
  ),
  money("duo.corider_base_fare.bajaji", "Bajaji co-rider base fare"),
  money("duo.corider_base_fare.boda", "Boda co-rider base fare"),
  money("duo.corider_base_fare.car", "Car co-rider base fare"),
  money("duo.corider_base_fare.xl", "XL co-rider base fare"),
  money("duo.corider_min_fare", "Minimum co-rider fare"),
  field({
    key: "duo.corider_max_fare_ratio",
    label: "Co-rider max fare ratio",
    type: "number",
    unit: "ratio",
    step: 0.01,
    hint: "Highest co-rider fare as a ratio of the host fare.",
  }),
  percent(
    "duo.corider_overlap_bonus",
    "Co-rider overlap bonus",
    "Bonus when the co-rider route overlaps the host route.",
  ),
  money(
    "duo.driver_min_earning_protection",
    "Driver minimum earning protection",
    "Guaranteed minimum earning for DUO drivers.",
  ),
  toggle(
    "duo.raut_subsidizes_unmatched",
    "Raut subsidises unmatched rides",
    "Cover the discount when no co-rider is matched.",
  ),

  // DUO - matching.
  field({
    key: "duo.max_coriders",
    label: "Maximum co-riders",
    type: "number",
    unit: "count",
    min: 1,
    step: 1,
  }),
  field({
    key: "duo.search_radius_km",
    label: "Matching search radius",
    type: "number",
    unit: "km",
    min: 0,
    step: 0.5,
  }),
  toggle(
    "duo.corider_pickup_wait",
    "Co-rider pickup wait",
    "Limit how long a driver waits for a co-rider pickup.",
  ),
  field({
    key: "duo.corider_pickup_wait",
    label: "Maximum co-rider pickup wait",
    type: "number",
    unit: "minutes",
    valueKey: "max_minutes",
    min: 0,
    step: 1,
  }),
  toggle(
    "feature.multiple_riders",
    "DUO rides",
    "Let riders share a single trip at a reduced fare.",
  ),

  // Private (car / XL) and shared pricing.
  money(
    "pricing.base_fare.car",
    "Base fare",
    "Starting fare charged for every private ride.",
    { min: 500, max: 10000 },
  ),
  money(
    "pricing.base_fare.xl",
    "XL base fare",
    "Starting fare charged for every XL ride.",
    { min: 500, max: 10000 },
  ),
  money(
    "pricing.per_km_rate.car",
    "Price per kilometre",
    "Distance-based component of a private fare.",
    { min: 100, max: 5000 },
  ),
  money(
    "pricing.per_km_rate.xl",
    "XL price per kilometre",
    "Distance-based component of an XL fare.",
    { min: 100, max: 5000 },
  ),
  percent(
    "pricing.commission_default",
    "Platform fee",
    "Commission the platform keeps from each completed fare.",
    { min: 0, max: 50 },
  ),
  percent("commission.private_ride", "Private ride commission"),
  money("pricing.min_fare", "Minimum fare"),
  money("pricing.rounding_increment", "Rounding increment"),

  // Surge.
  field({
    key: "surge.peak_hours",
    label: "Peak hours",
    type: "text",
    valueKey: "hours",
    placeholder: "7-9,17-19",
    hint: "Schedule used to apply the peak-hour surge.",
  }),
  multiplier(
    "surge.peak_hours_multiplier",
    "Peak hour surge",
    "Extra charge during peak hours, stored as a multiplier (1.2 = +20%).",
  ),
  field({
    key: "surge.high_demand_threshold",
    label: "High demand threshold",
    type: "number",
    unit: "count",
    min: 0,
    step: 1,
    hint: "Active requests before the high-demand multiplier applies.",
  }),
  multiplier("surge.high_demand_multiplier", "High demand multiplier"),
  field({
    key: "surge.very_high_demand_threshold",
    label: "Very high demand threshold",
    type: "number",
    unit: "count",
    min: 0,
    step: 1,
  }),
  multiplier(
    "surge.very_high_demand_multiplier",
    "Very high demand multiplier",
  ),
  multiplier("surge.max_multiplier", "Maximum surge multiplier"),

  // Public (boda / bajaji).
  money("pricing.base_fare.boda", "Boda base fare"),
  money("pricing.base_fare.bajaji", "Bajaji base fare"),
  money("pricing.per_km_rate.boda", "Boda price per km"),
  money("pricing.per_km_rate.bajaji", "Bajaji price per km"),
  percent("commission.public_ride", "Public ride commission"),

  // Quoting.
  field({
    key: "quote.expiry_seconds",
    label: "Quote expiry",
    type: "number",
    unit: "seconds",
    min: 0,
    step: 1,
  }),
  field({
    key: "quote.join_expiry_seconds",
    label: "Join quote expiry",
    type: "number",
    unit: "seconds",
    min: 0,
    step: 1,
  }),
  field({
    key: "quote.recalculation_threshold_m",
    label: "Recalculation threshold",
    type: "number",
    unit: "meters",
    min: 0,
    step: 10,
  }),
  percent(
    "quote.surge_revalidate_threshold_percent",
    "Surge revalidation threshold",
  ),

  // Ride rules.
  money(
    "ride.after_accept_cancellation_fee_tzs",
    "After-accept cancellation fee",
  ),
  field({
    key: "ride.driver_late_free_cancel_threshold_minutes",
    label: "Driver late free-cancel threshold",
    type: "number",
    unit: "minutes",
    min: 0,
    step: 1,
  }),
  field({
    key: "ride.max_free_waiting_minutes",
    label: "Maximum free waiting time",
    type: "number",
    unit: "minutes",
    min: 0,
    step: 1,
  }),
  field({
    key: "ride.max_join_walk_distance_m",
    label: "Maximum join walk distance",
    type: "number",
    unit: "meters",
    min: 0,
    step: 10,
  }),
  money("ride.no_show_cancellation_fee_tzs", "No-show cancellation fee"),
  money("ride.waiting_charge_per_minute_tzs", "Waiting charge per minute"),
  toggle("ride.cancellation_fee", "Cancellation fee"),
  money("ride.cancellation_fee", "Cancellation fee amount", undefined, {
    valueKey: "tzs",
  }),
  field({
    key: "ride.cancellation_fee",
    label: "Driver-late free-cancel window",
    type: "number",
    unit: "minutes",
    valueKey: "driver_late_free_minutes",
    min: 0,
    step: 1,
  }),
  toggle("ride.no_show_fee", "No-show fee"),
  money("ride.no_show_fee", "No-show fee amount", undefined, {
    valueKey: "tzs",
  }),
  toggle("ride.pickup_wait", "Pickup wait charges"),
  field({
    key: "ride.pickup_wait",
    label: "Free wait time",
    type: "number",
    unit: "minutes",
    valueKey: "free_minutes",
    min: 0,
    step: 1,
  }),
  field({
    key: "ride.pickup_wait",
    label: "Wait charge interval",
    type: "number",
    unit: "minutes",
    valueKey: "step_minutes",
    min: 0,
    step: 1,
  }),
  money("ride.pickup_wait", "Wait charge per interval", undefined, {
    valueKey: "step_tzs",
  }),
  money("ride.pickup_wait", "Maximum wait charge", undefined, {
    valueKey: "max_tzs",
  }),
  field({
    key: "ride.pickup_wait",
    label: "Driver can cancel after",
    type: "number",
    unit: "minutes",
    valueKey: "driver_can_cancel_after_minutes",
    min: 0,
    step: 1,
  }),
  toggle("ride.trip_stops", "Trip stop charges"),
  field({
    key: "ride.trip_stops",
    label: "Stop detection after",
    type: "number",
    unit: "minutes",
    valueKey: "detect_after_minutes",
    min: 0,
    step: 1,
  }),
  field({
    key: "ride.trip_stops",
    label: "Free stop time",
    type: "number",
    unit: "minutes",
    valueKey: "free_minutes",
    min: 0,
    step: 1,
  }),
  field({
    key: "ride.trip_stops",
    label: "Stop charge interval",
    type: "number",
    unit: "minutes",
    valueKey: "step_minutes",
    min: 0,
    step: 1,
  }),
  money("ride.trip_stops", "Stop charge per interval", undefined, {
    valueKey: "step_tzs",
  }),
  money("ride.trip_stops", "Maximum stop charge", undefined, {
    valueKey: "max_tzs",
  }),
  toggle("ride.trip_trail", "Trip trail recording"),
  field({
    key: "ride.trip_trail",
    label: "Keep trail for",
    type: "number",
    unit: "count",
    valueKey: "keep_days",
    min: 0,
    step: 1,
    hint: "Number of days to retain recorded trail points.",
  }),
  field({
    key: "ride.trip_trail",
    label: "Minimum movement",
    type: "number",
    unit: "meters",
    valueKey: "min_move_m",
    min: 0,
    step: 1,
  }),
  field({
    key: "ride.trip_trail",
    label: "Minimum interval",
    type: "number",
    unit: "seconds",
    valueKey: "min_interval_s",
    min: 0,
    step: 1,
  }),

  // App updates.
  field({
    key: "app_update.driver.android",
    label: "Driver app - Minimum supported build",
    type: "number",
    unit: "count",
    valueKey: "min_build",
    min: 0,
    step: 1,
  }),
  field({
    key: "app_update.driver.android",
    label: "Driver app - Latest build",
    type: "number",
    unit: "count",
    valueKey: "latest_build",
    min: 0,
    step: 1,
  }),
  field({
    key: "app_update.driver.android",
    label: "Driver app - Update message",
    type: "text",
    valueKey: "message",
  }),
  field({
    key: "app_update.driver.android",
    label: "Driver app - Force update message",
    type: "text",
    valueKey: "force_message",
  }),
  field({
    key: "app_update.rider.android",
    label: "Rider app - Minimum supported build",
    type: "number",
    unit: "count",
    valueKey: "min_build",
    min: 0,
    step: 1,
  }),
  field({
    key: "app_update.rider.android",
    label: "Rider app - Latest build",
    type: "number",
    unit: "count",
    valueKey: "latest_build",
    min: 0,
    step: 1,
  }),
  field({
    key: "app_update.rider.android",
    label: "Rider app - Update message",
    type: "text",
    valueKey: "message",
  }),
  field({
    key: "app_update.rider.android",
    label: "Rider app - Force update message",
    type: "text",
    valueKey: "force_message",
  }),

  // Payments.
  field({
    key: "payment.provider",
    label: "Active payment provider",
    type: "select",
    valueKey: "provider",
    options: [
      { label: "PamoPay", value: "pamopay" },
      { label: "Selcom", value: "selcom" },
      { label: "WobblePay", value: "wobblepay" },
    ],
  }),

  // Features.
  toggle(
    "feature.promo_codes",
    "Promo codes",
    "Allow customers to redeem promo codes.",
  ),
  toggle(
    "feature.ratings",
    "Ratings",
    "Collect a rating after each completed trip.",
  ),
  toggle(
    "feature.scheduled_routes",
    "Scheduled rides",
    "Let customers book a ride in advance.",
  ),
  toggle(
    "feature.surge_pricing",
    "Surge pricing",
    "Apply demand-based surge multipliers.",
  ),
  toggle(
    "latra.auto_submit_daily_report",
    "Automatic daily report",
    "Submit daily reports to LATRA CeTS automatically (runs at 00:05 EAT).",
  ),
  toggle(
    "latra.auto_submit_trips",
    "Automatic trip submission",
    "Submit completed trips to LATRA CeTS automatically.",
  ),
  field({
    key: "latra.cets_base_url",
    label: "CeTS base URL",
    type: "text",
    valueKey: "url",
    hint: "Change this if CeTS provides a new endpoint URL.",
    placeholder: "https://cets.example.com/api/v1/ticket-engine",
    pattern: /^https?:\/\/[^\s]+$/i,
    patternMessage: "Enter a valid http(s) URL",
  }),
  field({
    key: "latra.jwt_expiry_minutes",
    label: "JWT expiry",
    type: "number",
    valueKey: "minutes",
    unit: "minutes",
    min: 1,
    max: 1440,
    step: 1,
    hint: "How long our JWT tokens remain valid.",
  }),
];

export const CONFIG_FIELDS: Record<string, ConfigFieldSpec> =
  Object.fromEntries(CONFIG_FIELD_LIST.map((spec) => [spec.key, spec]));

const CONFIG_FIELD_SPECS: Record<string, ConfigFieldSpec[]> = (() => {
  const grouped: Record<string, ConfigFieldSpec[]> = {};
  for (const spec of CONFIG_FIELD_LIST) {
    (grouped[spec.key] ??= []).push(spec);
  }
  return grouped;
})();

/** Pricing tabs (DUO, private, public) with their grouped field sections. */
export const PRICING_TABS: PricingTabSpec[] = [
  {
    id: "duo",
    label: "DUO ride",
    description:
      "Commission, discounts and matching rules for shared DUO rides.",
    sections: [
      {
        id: "duo-commission",
        title: "Commission & revenue",
        description:
          "How DUO fares are split between the platform and drivers.",
        fields: [
          CONFIG_FIELDS["duo.commission_type"],
          CONFIG_FIELDS["commission.duo_ride"],
          CONFIG_FIELDS["commission.duo_additional_rate"],
          CONFIG_FIELDS["commission.duo_additional_exempt"],
          CONFIG_FIELDS["duo.two_stream_commission"],
          CONFIG_FIELDS["duo.revenue_pool_split"],
          CONFIG_FIELDS["duo.contribution_split"],
          CONFIG_FIELDS["duo.min_total_revenue_ratio"],
        ],
      },
      {
        id: "duo-discounts",
        title: "Discounts & subsidies",
        description: "Discount caps and driver earning protection.",
        fields: [
          CONFIG_FIELDS["duo.host_max_discount"],
          CONFIG_FIELDS["duo.host_upfront_discount"],
          CONFIG_FIELDS["duo.corider_base_discount"],
          CONFIG_FIELDS["duo.corider_max_fare_ratio"],
          CONFIG_FIELDS["duo.corider_overlap_bonus"],
          CONFIG_FIELDS["duo.driver_min_earning_protection"],
          CONFIG_FIELDS["duo.raut_subsidizes_unmatched"],
        ],
      },
      {
        id: "duo-matching",
        title: "Matching",
        description: "Limits applied when pairing a host with co-riders.",
        fields: [
          CONFIG_FIELDS["duo.max_coriders"],
          CONFIG_FIELDS["duo.search_radius_km"],
        ],
      },
      {
        id: "duo-availability",
        title: "Availability",
        description: "Turn the DUO product on or off for new requests.",
        fields: [CONFIG_FIELDS["feature.multiple_riders"]],
      },
    ],
  },
  {
    id: "private",
    label: "Private ride",
    description: "Fares, commission and surge for car and XL rides.",
    sections: [
      {
        id: "private-fare",
        title: "Fare configuration",
        description: "Base fare, distance rate and platform fee for car rides.",
        fields: [
          CONFIG_FIELDS["pricing.base_fare.car"],
          CONFIG_FIELDS["pricing.per_km_rate.car"],
          CONFIG_FIELDS["pricing.commission_default"],
        ],
      },
      {
        id: "private-xl",
        title: "XL fares",
        description: "Base fare and distance rate for XL rides.",
        fields: [
          CONFIG_FIELDS["pricing.base_fare.xl"],
          CONFIG_FIELDS["pricing.per_km_rate.xl"],
        ],
      },
      {
        id: "private-surge",
        title: "Peak hours & surge",
        description: "Demand-based multipliers applied to private fares.",
        fields: [
          CONFIG_FIELDS["surge.peak_hours_multiplier"],
          CONFIG_FIELDS["surge.high_demand_threshold"],
          CONFIG_FIELDS["surge.high_demand_multiplier"],
          CONFIG_FIELDS["surge.very_high_demand_threshold"],
          CONFIG_FIELDS["surge.very_high_demand_multiplier"],
          CONFIG_FIELDS["surge.max_multiplier"],
        ],
      },
      {
        id: "private-rules",
        title: "Fare rules",
        description: "Applied after the fare is calculated.",
        fields: [
          CONFIG_FIELDS["pricing.min_fare"],
          CONFIG_FIELDS["pricing.rounding_increment"],
        ],
      },
      {
        id: "private-commission",
        title: "Commission",
        description: "Commission held on private rides.",
        fields: [CONFIG_FIELDS["commission.private_ride"]],
      },
    ],
  },
  {
    id: "public",
    label: "Public ride",
    description: "Fares and commission for boda and bajaji rides.",
    sections: [
      {
        id: "public-base",
        title: "Base fares",
        fields: [
          CONFIG_FIELDS["pricing.base_fare.boda"],
          CONFIG_FIELDS["pricing.base_fare.bajaji"],
        ],
      },
      {
        id: "public-distance",
        title: "Distance rates",
        fields: [
          CONFIG_FIELDS["pricing.per_km_rate.boda"],
          CONFIG_FIELDS["pricing.per_km_rate.bajaji"],
        ],
      },
      {
        id: "public-commission",
        title: "Commission",
        fields: [CONFIG_FIELDS["commission.public_ride"]],
      },
    ],
  },
];

/** Feature-flags section shared by the config screens. */
export const FEATURE_SECTION: ConfigSectionSpec = {
  id: "features",
  title: "Feature flags",
  description:
    "Turn platform capabilities on or off. Changes apply to new requests after saving.",
  fields: [
    CONFIG_FIELDS["feature.multiple_riders"],
    CONFIG_FIELDS["feature.promo_codes"],
    CONFIG_FIELDS["feature.ratings"],
    CONFIG_FIELDS["feature.scheduled_routes"],
    CONFIG_FIELDS["feature.surge_pricing"],
  ],
};

/** Operations sections covering quoting limits and ride rules. */
export const OPERATIONS_SECTIONS: ConfigSectionSpec[] = [
  {
    id: "operations-quoting",
    title: "Quoting",
    description: "Limits applied while a fare quote is being prepared.",
    fields: [
      CONFIG_FIELDS["quote.expiry_seconds"],
      CONFIG_FIELDS["quote.join_expiry_seconds"],
      CONFIG_FIELDS["quote.recalculation_threshold_m"],
      CONFIG_FIELDS["quote.surge_revalidate_threshold_percent"],
    ],
  },
  {
    id: "operations-rides",
    title: "Ride rules",
    description: "Cancellation fees and waiting limits.",
    fields: [
      CONFIG_FIELDS["ride.after_accept_cancellation_fee_tzs"],
      CONFIG_FIELDS["ride.driver_late_free_cancel_threshold_minutes"],
      CONFIG_FIELDS["ride.max_free_waiting_minutes"],
      CONFIG_FIELDS["ride.max_join_walk_distance_m"],
      CONFIG_FIELDS["ride.no_show_cancellation_fee_tzs"],
      CONFIG_FIELDS["ride.waiting_charge_per_minute_tzs"],
    ],
  },
  {
    id: "operations-app-updates",
    title: "App updates",
    description: "Minimum and latest supported mobile app builds.",
    fields: [],
  },
  {
    id: "operations-payments",
    title: "Payments",
    description: "Payment provider and related operational settings.",
    fields: [],
  },
];

export const LATRA_SECTION: ConfigSectionSpec = {
  id: "latra",
  title: "LATRA compliance",
  description: "Configure LATRA CeTS submissions and connection settings.",
  fields: [
    CONFIG_FIELDS["latra.auto_submit_daily_report"],
    CONFIG_FIELDS["latra.auto_submit_trips"],
    CONFIG_FIELDS["latra.cets_base_url"],
    CONFIG_FIELDS["latra.jwt_expiry_minutes"],
  ],
};

export const isLATRAConfig = (record: ConfigRecord) =>
  record.key.startsWith("latra.");

// Keys belonging to the public (boda/bajaji) pricing tab.
const PUBLIC_KEYS = new Set([
  "pricing.base_fare.boda",
  "pricing.base_fare.bajaji",
  "pricing.per_km_rate.boda",
  "pricing.per_km_rate.bajaji",
  "commission.public_ride",
]);

// DUO tab keys, derived from the first pricing tab's sections.
const DUO_KEYS = new Set([
  ...PRICING_TABS[0].sections.flatMap((section) =>
    section.fields.map((spec) => spec.key),
  ),
]);

// Private tab keys, derived from the second pricing tab's sections.
const PRIVATE_KEYS = new Set([
  ...PRICING_TABS[1].sections.flatMap((section) =>
    section.fields.map((spec) => spec.key),
  ),
]);

/**
 * Returns the pricing tab a config key belongs to, or null when it is not a
 * pricing key. Explicit key sets are checked first, then prefix heuristics.
 */
export function pricingTabForKey(key: string): PricingTabId | null {
  if (PUBLIC_KEYS.has(key)) return "public";
  if (DUO_KEYS.has(key)) return "duo";
  if (PRIVATE_KEYS.has(key)) return "private";
  if (key.startsWith("duo.") || key.startsWith("commission.duo_")) return "duo";
  if (key === "commission.public_ride") return "public";
  if (
    key.startsWith("pricing.") ||
    key.startsWith("surge.") ||
    key === "commission.private_ride"
  ) {
    return "private";
  }

  return null;
}

/** True when a record is a feature flag (by type or "feature." key). */
export const isFeatureConfig = (record: ConfigRecord) =>
  !isLATRAConfig(record) &&
  (record.type === "feature_flag" || record.key.startsWith("feature."));

/** True when a record is a quoting or ride-rule config. */
export const isOperationsConfig = (record: ConfigRecord) =>
  !isLATRAConfig(record) &&
  !isPricingConfigRecord(record) &&
  (record.type === "operational" ||
    record.key.startsWith("quote.") ||
    record.key.startsWith("ride.") ||
    record.key.startsWith("app_update.") ||
    record.key.startsWith("payment."));

const isPricingConfigRecord = (record: ConfigRecord) =>
  pricingTabForKey(record.key) !== null;

/** True when a record belongs to one of the pricing tabs. */
export const isPricingConfig = (record: ConfigRecord) =>
  !isLATRAConfig(record) && isPricingConfigRecord(record);

// Fallback spec inferred from the first value's runtime type.
const inferFieldSpec = (record: ConfigRecord): ConfigFieldSpec => {
  const sample = Object.values(record.value ?? {})[0];

  if (typeof sample === "boolean") {
    return {
      key: record.key,
      label: humanizeKey(record.key),
      type: "switch",
      valueKey: Object.keys(record.value ?? {})[0] ?? "enabled",
    };
  }

  if (typeof sample === "number") {
    return {
      key: record.key,
      label: humanizeKey(record.key),
      type: "number",
      valueKey: Object.keys(record.value ?? {})[0] ?? "value",
    };
  }

  return {
    key: record.key,
    label: humanizeKey(record.key),
    type: "text",
    valueKey: Object.keys(record.value ?? {})[0] ?? "value",
  };
};

/**
 * Turns a config key into a readable label.
 *
 * Uses the last dot-segment, drops "_tzs"/"_percent" suffixes and underscores,
 * and title-cases the result; returns "Setting" when nothing remains.
 */
export function humanizeKey(key: string) {
  const name = String(key ?? "")
    .split(".")
    .pop()
    ?.replace(/_tzs$/, "")
    .replace(/_percent$/, "")
    .replace(/_/g, " ")
    .trim();

  return name ? name.charAt(0).toUpperCase() + name.slice(1) : "Setting";
}

const normalizeUnit = (unit?: string | null): ConfigFieldUnit | undefined => {
  const value = String(unit ?? "")
    .toLowerCase()
    .trim();
  if (!value) return undefined;
  if (["money", "tzs", "currency"].includes(value)) return "money";
  if (["percent", "percentage", "%"].includes(value)) return "percent";
  if (["multiplier", "x"].includes(value)) return "multiplier";
  if (["ratio"].includes(value)) return "ratio";
  if (["minutes", "minute", "min"].includes(value)) return "minutes";
  if (["seconds", "second", "s", "sec"].includes(value)) return "seconds";
  if (["meters", "meter", "m"].includes(value)) return "meters";
  if (["km", "kilometer", "kilometers"].includes(value)) return "km";
  if (["count", "integer", "number"].includes(value)) return "count";
  return undefined;
};

const inferUnitFor = (
  key: string,
  valueKey: string,
  type: ConfigFieldSpec["type"],
): ConfigFieldUnit | undefined => {
  if (type !== "number") return undefined;
  const name = `${key}.${valueKey}`.toLowerCase();
  if (/(tzs|money|amount|fare|fee|price|charge)/.test(name)) return "money";
  if (/(percent|pct)/.test(name)) return "percent";
  if (/(ratio)/.test(name)) return "ratio";
  if (/(minute|min)/.test(name)) return "minutes";
  if (/(second|sec|interval_s)/.test(name)) return "seconds";
  if (/(meter|distance_m|_m$|\.m$)/.test(name)) return "meters";
  if (/(km|kilometer|radius)/.test(name)) return "km";
  return "count";
};

const inferFieldType = (value: unknown): ConfigFieldSpec["type"] => {
  if (typeof value === "boolean") return "switch";
  if (typeof value === "number") return "number";
  if (value && typeof value === "object") return "json";
  return "text";
};

const TESTER_FEATURE_KEY = "feature.multiple_riders";

const defaultValueKey = (record: ConfigRecord) =>
  Object.keys(record.value ?? {})[0] ?? "value";

/** Returns the registered spec for a record, or an inferred fallback. */
export const fieldSpecFor = (record: ConfigRecord): ConfigFieldSpec =>
  fieldSpecsFor(record)[0] ?? {
    key: record.key,
    label: humanizeKey(record.key),
    type: "text",
    valueKey: defaultValueKey(record),
  };

export const fieldSpecsFor = (record: ConfigRecord): ConfigFieldSpec[] => {
  const value = (record.value ?? {}) as Record<string, unknown>;
  const valueKeys = Object.keys(value);
  const known = CONFIG_FIELD_SPECS[record.key];

  const specs = (valueKeys.length ? valueKeys : [defaultValueKey(record)]).map(
    (valueKey) => {
      const raw = value[valueKey];
      const knownSpec =
        known?.find((spec) => (spec.valueKey ?? "value") === valueKey) ??
        (valueKeys.length <= 1 ? known?.[0] : undefined);
      const explicitType = String(record.fieldType ?? "").toLowerCase();
      const fallbackType = knownSpec?.type ?? inferFieldType(raw);
      const type =
        explicitType === "boolean" || explicitType === "switch"
          ? "switch"
          : explicitType === "number" ||
              explicitType === "integer" ||
              explicitType === "float"
            ? "number"
            : explicitType === "json" ||
                explicitType === "object" ||
                explicitType === "array"
              ? "json"
              : explicitType === "select" || explicitType === "enum"
                ? "select"
                : explicitType === "text" || explicitType === "string"
                  ? "text"
                  : fallbackType;
      const options = record.options ?? knownSpec?.options;
      const labelBase = String(
        record.label ?? knownSpec?.label ?? humanizeKey(record.key),
      );
      const label =
        valueKeys.length > 1 && !knownSpec
          ? `${labelBase} - ${humanizeKey(valueKey)}`
          : labelBase;

      return {
        key: record.key,
        label,
        type: options && type !== "switch" && type !== "json" ? "select" : type,
        unit:
          normalizeUnit(record.unit) ??
          knownSpec?.unit ??
          inferUnitFor(record.key, valueKey, type),
        hint:
          knownSpec?.hint ??
          (valueKeys.length <= 1
            ? String(record.description ?? "") || undefined
            : undefined),
        min:
          (typeof record.min === "number" ? record.min : undefined) ??
          knownSpec?.min,
        max:
          (typeof record.max === "number" ? record.max : undefined) ??
          knownSpec?.max,
        step:
          (typeof record.step === "number" ? record.step : undefined) ??
          knownSpec?.step,
        pattern: knownSpec?.pattern,
        patternMessage: knownSpec?.patternMessage,
        placeholder: record.placeholder ?? knownSpec?.placeholder,
        options: options ?? undefined,
        valueKey,
        order: record.order ?? knownSpec?.order,
        readOnly: record.readOnly ?? knownSpec?.readOnly,
      } satisfies ConfigFieldSpec;
    },
  );

  const testerSpec: ConfigFieldSpec = {
    key: record.key,
    label: "Tester phones",
    type: "phones",
    valueKey: "tester_phones",
    alwaysEditable: true,
    placeholder: "0712345678\n0755123456",
    hint: "While this is switched off, these phone numbers can still use it. One per line or separated by commas.",
  };
  const withTesters =
    record.key === TESTER_FEATURE_KEY
      ? [...specs.filter((spec) => spec.valueKey !== "tester_phones"), testerSpec]
      : specs;
  const ordered = [
    ...withTesters.filter((spec) => spec.valueKey === "enabled"),
    ...withTesters.filter((spec) => spec.valueKey !== "enabled"),
  ];
  const seen = new Set<string>();
  const unique = ordered.filter((spec) => {
    const id = `${spec.key}::${spec.valueKey ?? "value"}`;
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
  const composite = unique.length > 1;
  return unique.map((spec) => ({
    ...spec,
    key: fieldDraftKey(spec, composite),
  }));
};

export const specsByRecordKey = (specs: ConfigFieldSpec[]) => {
  const groups = new Map<string, ConfigFieldSpec[]>();
  for (const spec of specs) {
    const key = fieldRecordKey(spec.key);
    const list = groups.get(key);
    if (list) list.push(spec);
    else groups.set(key, [spec]);
  }
  return groups;
};
/**
 * Reads a field's value from a config value.
 *
 * Returns the value as-is when it is not an object, and undefined for null or
 * undefined input. For objects, tries the spec's valueKey, then "value", then
 * the object's own keys.
 */
export function readFieldValue(value: ConfigValue, spec: ConfigFieldSpec) {
  if (value === null || value === undefined) return undefined;
  if (spec.type === "phones") {
    return typeof value === "object" && !Array.isArray(value)
      ? value[spec.valueKey ?? "tester_phones"]
      : undefined;
  }
  if (typeof value !== "object") return value;

  const candidates = [spec.valueKey, "value", ...Object.keys(value)].filter(
    (candidate): candidate is string => Boolean(candidate),
  );

  for (const candidate of candidates) {
    if (candidate in value) return value[candidate];
  }

  return undefined;
}

/**
 * Returns a copy of a config value object with the field set to `next`.
 *
 * Chooses the target property from the spec's valueKey, an existing "value"
 * property, or the sole existing key; defaults to "value". Non-object values
 * are replaced with a fresh object.
 */
export function writeFieldValue(
  value: ConfigValue,
  spec: ConfigFieldSpec,
  next: string | number | boolean,
): ConfigValue {
  const base =
    value && typeof value === "object" && !Array.isArray(value)
      ? { ...value }
      : {};
  const keys = Object.keys(base);

  let target = spec.valueKey ?? "value";

  if (spec.valueKey && spec.valueKey in base) {
    target = spec.valueKey;
  } else if ("value" in base) {
    target = "value";
  } else if (keys.length === 1) {
    target = keys[0];
  }

  base[target] = next;

  return base;
}

const draftFromRaw = (spec: ConfigFieldSpec, raw: unknown): string | boolean => {
  if (spec.type === "switch") return Boolean(raw);
  if (spec.type === "phones") {
    return Array.isArray(raw) ? raw.map(String).join("\n") : "";
  }
  return raw === undefined || raw === null ? "" : String(raw);
};

const PHONE_SPLIT = /[\s,;]+/;
const PHONE_SHAPE = /^\+?\d{9,15}$/;

const parsePhones = (text: string) =>
  text
    .split(PHONE_SPLIT)
    .map((item) => item.trim())
    .filter(Boolean);

/** Converts a record's value to its draft form: boolean for switches, string otherwise. */
export function toDraftValue(record: ConfigRecord): string | boolean {
  const spec = fieldSpecFor(record);
  const raw = readFieldValue(record.value, spec);

  if (spec.type === "switch") return Boolean(raw);

  return raw === undefined || raw === null ? "" : String(raw);
}

/** Builds a draft map (config key to editable value) from the given records. */
export function buildConfigDraft(records: ConfigRecord[]): ConfigDraft {
  return records.reduce<ConfigDraft>((draft, record) => {
    for (const spec of fieldSpecsFor(record)) {
      const raw = readFieldValue(record.value, spec);
      draft[spec.key] = draftFromRaw(spec, raw);
    }
    return draft;
  }, {});
}

/**
 * Diffs a draft against the records and returns the changed config updates.
 *
 * Unchanged, undefined or non-numeric number values are skipped; values are
 * coerced to match the field type before being written back.
 */
export function draftToUpdates(
  records: ConfigRecord[],
  draft: ConfigDraft,
): ConfigUpdate[] {
  const updates: ConfigUpdate[] = [];

  for (const record of records) {
    const specs = fieldSpecsFor(record);
    const nextValue = specs.reduce<ConfigValue>(
      (value, spec) => {
        const raw = draft[spec.key];
        if (raw === undefined) return value;
        const original = readFieldValue(record.value, spec);
        const originalDraft = draftFromRaw(spec, original);
        if (raw === originalDraft) return value;

        if (spec.type === "phones") {
          return {
            ...(value as Record<string, unknown>),
            [spec.valueKey ?? "tester_phones"]: parsePhones(String(raw)),
          } as ConfigValue;
        }

        let parsed: unknown = String(raw).trim();
        if (spec.type === "switch") parsed = Boolean(raw);
        else if (spec.type === "number") {
          parsed = Number(raw);
          if (!Number.isFinite(parsed as number)) return value;
        } else if (spec.type === "json") {
          const text = String(raw).trim();
          if (!text) parsed = null;
          else {
            try {
              parsed = JSON.parse(text);
            } catch {
              return value;
            }
          }
        }

        return writeFieldValue(
          value,
          spec,
          parsed as string | number | boolean,
        );
      },
      (record.value &&
      typeof record.value === "object" &&
      !Array.isArray(record.value)
        ? { ...record.value }
        : {}) as ConfigValue,
    );

    if (JSON.stringify(nextValue) !== JSON.stringify(record.value ?? {})) {
      updates.push({ key: record.key, value: nextValue });
    }
  }

  return updates;
}

/**
 * Validates fields in a draft, returning errors keyed by config key.
 *
 * Number fields are checked for required, finite, and min/max bounds; text
 * fields with a pattern must match it.
 */
export function validateConfigDraft(
  records: ConfigRecord[],
  draft: ConfigDraft,
): FieldErrors {
  const errors: FieldErrors = {};

  for (const record of records) {
    const specs = fieldSpecsFor(record);
    const enabledSpec = specs.find(
      (spec) => spec.valueKey === "enabled" && spec.type === "switch",
    );
    const enabled =
      !enabledSpec || specs.length === 1
        ? true
        : Boolean(draft[enabledSpec.key]);

    for (const spec of specs) {
      if (
        enabledSpec &&
        spec.key !== enabledSpec.key &&
        !enabled &&
        !spec.alwaysEditable
      )
        continue;
      const raw = draft[spec.key];
      const text = raw === undefined || raw === null ? "" : String(raw).trim();

      if (spec.type === "phones") {
        const bad = parsePhones(text).find(
          (phone) => !PHONE_SHAPE.test(phone.replace(/[()-]/g, "")),
        );
        if (bad) errors[spec.key] = `"${bad}" is not a valid phone number`;
        continue;
      }

      if (spec.pattern && !spec.pattern.test(text)) {
        errors[spec.key] = spec.patternMessage ?? `${spec.label} is invalid`;
        continue;
      }

      if (spec.type === "json") {
        if (text) {
          try {
            JSON.parse(text);
          } catch {
            errors[spec.key] = `${spec.label} must be valid JSON`;
          }
        }
        continue;
      }
      if (spec.type !== "number") continue;
      if (!text) {
        errors[spec.key] = `${spec.label} is required`;
        continue;
      }
      const amount = Number(text);
      if (!Number.isFinite(amount)) {
        errors[spec.key] = `${spec.label} must be a number`;
        continue;
      }
      if (spec.min !== undefined && amount < spec.min) {
        errors[spec.key] = `${spec.label} must be at least ${spec.min}`;
        continue;
      }
      if (spec.max !== undefined && amount > spec.max) {
        errors[spec.key] = `${spec.label} must be at most ${spec.max}`;
      }
    }
  }

  return errors;
}

// Shared number formatter: at most two decimal places.
const numberFormat = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 2,
});

/**
 * Formats a config value for display according to its unit.
 *
 * Booleans become Enabled/Disabled, empty values become "—", and numbers are
 * rendered with unit suffixes (TZS, %, ×, min, s, km/m, or a plain count).
 */
export function formatConfigValue(
  value: string | number | boolean | null | undefined,
  spec: ConfigFieldSpec,
) {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Enabled" : "Disabled";

  const amount = Number(value);

  if (!Number.isFinite(amount)) return String(value);

  switch (spec.unit) {
    case "money":
      return `TZS ${numberFormat.format(amount)}`;
    case "percent":
      return `${numberFormat.format(amount)}%`;
    case "multiplier":
      return `${numberFormat.format(amount)}×`;
    case "minutes":
      return `${numberFormat.format(amount)} min`;
    case "seconds":
      return `${numberFormat.format(amount)} s`;
    case "meters":
      return amount >= 1000
        ? `${numberFormat.format(amount / 1000)} km`
        : `${numberFormat.format(amount)} m`;
    case "km":
      return `${numberFormat.format(amount)} km`;
    case "count":
      return numberFormat.format(amount);
    default:
      return numberFormat.format(amount);
  }
}

const sectionLabelForKey = (key: string) => {
  const prefix = String(key ?? "").split(".")[0] ?? "settings";
  if (prefix === "app_update") return "App updates";
  if (prefix === "payment") return "Payments";
  return humanizeKey(prefix);
};

const targetSectionId = (record: ConfigRecord, sections: ConfigSectionSpec[]) => {
  const key = record.key;
  const has = (id: string) => sections.some((section) => section.id === id);

  if (key.startsWith("quote.")) return "operations-quoting";
  if (key.startsWith("ride.")) return "operations-rides";
  if (key.startsWith("app_update.")) return "operations-app-updates";
  if (key.startsWith("payment.")) return "operations-payments";

  if (key.startsWith("surge.")) return "private-surge";
  if (key === "pricing.min_fare" || key === "pricing.rounding_increment")
    return "private-rules";
  if (key.startsWith("commission.")) {
    if (key.includes("public")) return "public-commission";
    if (key.includes("private")) return "private-commission";
    return "duo-commission";
  }
  if (key.startsWith("pricing.base_fare.")) {
    if (/\.boda$|\.bajaji$/.test(key)) return "public-base";
    if (/\.xl$/.test(key)) return "private-xl";
    return "private-fare";
  }
  if (key.startsWith("pricing.per_km_rate.")) {
    if (/\.boda$|\.bajaji$/.test(key)) return "public-distance";
    if (/\.xl$/.test(key)) return "private-xl";
    return "private-fare";
  }
  if (key.startsWith("duo.")) {
    if (/(discount|max_fare_ratio|overlap_bonus|subsid|earning_protection|min_fare|base_fare)/.test(key))
      return "duo-discounts";
    if (/(max_coriders|search_radius|pickup_wait|matching)/.test(key))
      return "duo-matching";
    return "duo-commission";
  }

  const prefix = key.split(".")[0];
  const prefixed = sections.find((section) =>
    section.fields.some((field) => fieldRecordKey(field.key).startsWith(`${prefix}.`)),
  );
  if (prefixed) return prefixed.id;
  if (sections.length === 1) return sections[0].id;
  return has("operations-rides") ? "operations-rides" : sections[0]?.id ?? "settings";
};

/**
 * Filters sections to the fields present in `records` and appends any leftover
 * config keys into a matching section. Sections with no fields are dropped.
 */
export function sectionsForRecords(
  sections: ConfigSectionSpec[],
  records: ConfigRecord[],
): ConfigSectionSpec[] {
  const recordByKey = new Map(records.map((record) => [record.key, record]));
  const covered = new Set<string>();

  const resolved = sections
    .map((section) => {
      const fields = section.fields.flatMap((spec) => {
        const record = recordByKey.get(spec.key);
        if (!record) return [];
        return fieldSpecsFor(record);
      });

      fields.forEach((spec) => covered.add(fieldRecordKey(spec.key)));

      return { ...section, fields };
    });

  const extra = records.filter(
    (record) => !record.hidden && !covered.has(record.key),
  );

  for (const record of extra) {
    const sectionId = targetSectionId(record, resolved);
    let section = resolved.find((item) => item.id === sectionId);
    if (!section) {
      section = {
        id: sectionId,
        title: sectionLabelForKey(record.key),
        description: "Configuration settings returned by the API.",
        fields: [],
      };
      resolved.push(section);
    }
    section.fields.push(...fieldSpecsFor(record));
    covered.add(record.key);
  }

  return resolved
    .map((section) => ({
      ...section,
      fields: section.fields.sort(
        (a, b) =>
          (a.order ?? 10_000) - (b.order ?? 10_000) ||
          a.label.localeCompare(b.label),
      ),
    }))
    .filter((section) => section.fields.length > 0);
}
