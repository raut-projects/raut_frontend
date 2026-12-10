// The admin API returns raw domain values (numbers, ISO timestamps, enums).
// Everything the screens display is formatted here so the pages stay free of
// data shaping.

import {
  DISPUTE_COMPLAINT_LABELS,
  DISPUTE_CURRENCY,
  type DisputeDecision,
  type DisputeStatus,
  type FareBreakdown,
  type RideDispute,
} from "../lib/rideDisputes";
import {
  suggestRefund,
  type DisputeIssueType,
  type RefundMethod,
} from "../lib/refundCalculator";
import type {
  RbacCatalogPermission,
  RbacCatalogRole,
  RbacRegion,
  RbacRolePermission,
} from "../types/rbac";
import type { StaffAssignment, StaffMember } from "../types/staff";
import type {
  LatraLevyOutstanding,
  LatraLevyPeriodPoint,
  LatraLevyQuarterlyHistory,
  LatraLevyQuarterlySummary,
  LatraQuarterlyBreakdown,
  LatraRemittance,
  LatraRemittanceDetail,
  LatraRemittanceRide,
  LatraSubmission,
  LatraSubmissionType,
} from "../types/latra";
import { fiscalQuarterForDate } from "../lib/latraLevies";

export const EMPTY = "—";

const numberFormat = new Intl.NumberFormat("en-US");

export const formatCount = (value) => {
  const amount = Number(value);

  return Number.isFinite(amount) ? numberFormat.format(amount) : EMPTY;
};

export const formatMoney = (value) => {
  const amount = Number(value);

  if (!Number.isFinite(amount)) return EMPTY;

  return `TZS ${numberFormat.format(amount)}`;
};

const compactFormat = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

// Axis labels need short values so the chart plot area is not squeezed.
export const formatCompact = (value) => {
  const amount = Number(value);

  return Number.isFinite(amount) ? compactFormat.format(amount) : EMPTY;
};

export const formatCompactMoney = (value) => {
  const amount = Number(value);

  if (!Number.isFinite(amount)) return EMPTY;

  return `TZS ${compactFormat.format(amount)}`;
};

const FILE_SIZE_UNITS = ["B", "KB", "MB", "GB"];

export const formatFileSize = (value) => {
  const bytes = Number(value);

  if (!Number.isFinite(bytes) || bytes <= 0) return EMPTY;

  let size = bytes;
  let unit = 0;

  while (size >= 1024 && unit < FILE_SIZE_UNITS.length - 1) {
    size /= 1024;
    unit += 1;
  }

  const rounded =
    unit === 0 || size >= 10 ? Math.round(size) : Math.round(size * 10) / 10;

  return `${rounded} ${FILE_SIZE_UNITS[unit]}`;
};

export const formatDistance = (value) => {
  if (value === null || value === undefined || value === "") return EMPTY;

  const meters = Number(value);

  if (!Number.isFinite(meters) || meters < 0) return EMPTY;
  if (meters < 1000) return `${Math.round(meters)} m`;

  return `${(meters / 1000).toFixed(1)} km`;
};

export const formatDuration = (value) => {
  if (value === null || value === undefined || value === "") return EMPTY;

  const seconds = Number(value);

  if (!Number.isFinite(seconds) || seconds < 0) return EMPTY;
  if (seconds < 60) return `${Math.round(seconds)} sec`;

  const totalMinutes = Math.round(seconds / 60);

  if (totalMinutes < 60) return `${totalMinutes} min`;

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return minutes ? `${hours} hr ${minutes} min` : `${hours} hr`;
};

export const formatDate = (value) => {
  if (!value) return EMPTY;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return EMPTY;

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
};

export const formatDateTime = (value) => {
  if (!value) return EMPTY;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return EMPTY;

  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  });
};

export const formatRelative = (value) => {
  if (!value) return EMPTY;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return EMPTY;

  const seconds = Math.round((Date.now() - date.getTime()) / 1000);

  if (seconds < 60) return "Just now";

  const minutes = Math.round(seconds / 60);

  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.round(minutes / 60);

  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;

  const days = Math.round(hours / 24);

  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;

  return formatDate(value);
};

// Percentage change between two periods, ready for the stat cards.
export const formatDelta = (current, previous) => {
  const now = Number(current) || 0;
  const before = Number(previous) || 0;

  if (!before) return now ? "New activity" : "No change";

  const change = ((now - before) / before) * 100;

  return `${change >= 0 ? "+" : ""}${change.toFixed(1)}%`;
};

export const shortId = (value, prefix = "RID") => {
  const id = String(value ?? "").replace(/-/g, "");

  if (!id) return EMPTY;

  return `#${prefix}-${id.slice(0, 8).toUpperCase()}`;
};

export const DRIVER_STATUS_LABELS = {
  none: "Not a driver",
  incomplete: "Incomplete",
  pending: "Pending",
  verified: "Verified",
  rejected: "Rejected",
  suspended: "Suspended",
  blocked: "Blocked",
};

export const DOCUMENT_TYPE_LABELS = {
  license: "Driving licence",
  registration: "Vehicle registration",
  inspection: "Inspection certificate",
  insurance: "Insurance",
  profile_photo: "Profile photo",
  certificate_of_authorization: "Certificate of authorization",
  sticker_photo: "Sticker photo",
  vehicle_photo: "Vehicle photo",
};

export const DOCUMENT_STATUS_LABELS = {
  pending: "Pending review",
  approved: "Approved",
  verified: "Approved",
  rejected: "Rejected",
  expired: "Expired",
};

// The backend marks a reviewed document as approved, but a verified spelling
// is accepted as well so an unexpected value still reads correctly.
const APPROVED_DOCUMENT_STATUSES = ["approved", "verified"];

export const RIDE_STATUS_LABELS = {
  requested: "Pending",
  searching: "Pending",
  joined: "In transit",
  accepted: "In transit",
  picked_up: "In transit",
  in_progress: "In transit",
  completed: "Delivered",
  cancelled: "Cancelled",
  rejected: "Cancelled",
  expired: "Cancelled",
};

export const ROUTE_STATUS_LABELS = {
  scheduled: "Scheduled",
  active: "Active",
  in_progress: "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
  expired: "Expired",
};

const ROUTE_CANCELLABLE_STATUSES = ["scheduled", "active", "in_progress"];

const NOTIFICATION_TYPES = {
  ride_completed: "success",
  ride_cancelled: "error",
  payment_received: "success",
  payment_failed: "error",
  driver_approved: "success",
  driver_rejected: "error",
  document_expiring: "warning",
  new_ride: "info",
  account_update: "info",
};

const titleCase = (value) =>
  String(value ?? "")
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");

export const mapCustomer = (user) => ({
  id: user?.id ?? null,
  name: user?.full_name?.trim() || user?.email?.trim() || "Unnamed account",
  email: user?.email ?? EMPTY,
  phone: user?.phone ?? EMPTY,
  orders: Number(user?.total_rides ?? 0),
  joined: formatDate(user?.created_at),
  status: user?.is_active === false ? "Inactive" : "Active",
  statusKey: user?.is_active === false ? "inactive" : "active",
  role: user?.role ?? "user",
  isDriver: Boolean(user?.is_driver),
  isActive: user?.is_active !== false,
  createdAt: user?.created_at ?? null,
});

export const mapDriver = (driver) => {
  const statusKey = driver?.driver_status ?? "none";
  const profile = driver?.profile ?? {};
  const activity = profile?.activity ?? driver?.activity ?? {};
  const personal =
    profile?.personal_information ??
    profile?.personal ??
    profile?.account ??
    {};
  const vehicleValue =
    driver?.vehicle ??
    driver?.vehicle_info ??
    profile?.vehicle ??
    profile?.vehicle_info ??
    profile?.vehicle_details ??
    {};
  const vehicle = Array.isArray(vehicleValue)
    ? (vehicleValue[0] ?? {})
    : vehicleValue;
  const firstDriverValue = (sources, keys) => {
    for (const source of sources) {
      const value = firstOf(source, keys);
      if (value !== null && value !== undefined && value !== "") return value;
    }
    return null;
  };
  const rawIssues = firstDriverValue(
    [driver, profile, activity],
    [
      "has_issues",
      "active_issues",
      "open_issues",
      "current_issues",
      "flags",
      "issue_count",
    ],
  );
  const rawIssueNumber = Number(rawIssues);
  const hasIssues =
    rawIssues === null
      ? null
      : typeof rawIssues === "boolean"
        ? rawIssues
        : typeof rawIssues === "number"
          ? rawIssues > 0
          : Array.isArray(rawIssues)
            ? rawIssues.length > 0
            : typeof rawIssues === "object"
              ? Object.keys(rawIssues).length > 0
              : Number.isFinite(rawIssueNumber) &&
                  String(rawIssues).trim() !== ""
                ? rawIssueNumber > 0
                : !["false", "no", "none"].includes(
                    String(rawIssues).toLowerCase(),
                  );
  const vehicleMake = firstDriverValue(
    [vehicle, driver, profile],
    ["make", "manufacturer", "vehicle_make"],
  );
  const vehicleModel = firstDriverValue(
    [vehicle, driver, profile],
    ["model", "vehicle_model"],
  );
  const vehicleType = firstDriverValue(
    [vehicle, driver, profile],
    ["vehicle_type", "type"],
  );
  const vehicleName = [vehicleMake, vehicleModel].filter(Boolean).join(" ");
  const vehicleLabel =
    vehicleName ||
    (typeof vehicleValue === "string" ? vehicleValue : null) ||
    vehicleType ||
    null;
  const rawOnline = firstDriverValue(
    [driver, profile, personal, activity],
    ["is_online", "online", "online_status", "availability_status"],
  );
  const online =
    typeof rawOnline === "boolean"
      ? rawOnline
      : rawOnline === null
        ? null
        : ["online", "available", "active", "true", "1"].includes(
              String(rawOnline).toLowerCase(),
            )
          ? true
          : ["offline", "unavailable", "inactive", "false", "0"].includes(
                String(rawOnline).toLowerCase(),
              )
            ? false
            : null;

  return {
    id: driver?.id ?? null,
    name:
      driver?.full_name?.trim() || driver?.email?.trim() || "Unnamed driver",
    phone: driver?.phone ?? EMPTY,
    email: driver?.email ?? EMPTY,
    profilePhotoUrl: firstDriverValue(
      [driver, profile],
      ["profile_photo_url", "photo_url", "avatar_url"],
    ),
    status: DRIVER_STATUS_LABELS[statusKey] ?? titleCase(statusKey),
    statusKey,
    rides: Number(driver?.total_rides ?? 0),
    totalDrives: Number(driver?.total_drives ?? 0),
    rating: Number(driver?.rating_avg ?? 0) || 0,
    ratingCount: Number(driver?.rating_count ?? 0),
    isActive: driver?.is_active !== false,
    joined: formatDate(driver?.created_at),
    createdAt: driver?.created_at ?? personal?.created_at ?? null,
    pendingSince: firstDriverValue(
      [driver, profile, activity],
      [
        "application_submitted_at",
        "driver_status_updated_at",
        "status_changed_at",
        "submitted_at",
        "created_at",
      ],
    ),
    vehicle: vehicleLabel,
    vehicleMake: vehicleMake,
    vehicleModel: vehicleModel,
    vehicleType: vehicleType,
    vehicleYear: firstDriverValue(
      [vehicle, driver, profile],
      ["year", "model_year"],
    ),
    vehicleColor: firstDriverValue(
      [vehicle, driver, profile],
      ["color", "vehicle_color"],
    ),
    vehicleInsuranceExpiry: firstDriverValue(
      [vehicle, driver, profile],
      ["insurance_expiry", "insurance_expires_at", "insurance_expiry_date"],
    ),
    vehicleInsuranceValid: firstDriverValue(
      [vehicle, driver, profile],
      ["insurance_valid", "is_insurance_valid"],
    ),
    vehiclePlateVerified: firstDriverValue(
      [vehicle, driver, profile],
      ["plate_verified", "vehicle_verified"],
    ),
    plateNumber:
      firstDriverValue(
        [vehicle, driver, profile],
        ["plate_number", "license_plate", "registration_number", "plate"],
      ) ?? null,
    online,
    hasIssues,
    verifiedAt: formatDate(driver?.driver_verified_at),
  };
};

const IMAGE_EXTENSIONS = [
  "jpg",
  "jpeg",
  "png",
  "webp",
  "gif",
  "bmp",
  "heic",
  "heif",
  "avif",
];

const documentFormat = (contentType, fileName) => {
  const type = String(contentType ?? "").toLowerCase();
  const [mediaType, subtype = ""] = type.split("/");
  const extension =
    /\.([a-z0-9]+)$/i.exec(String(fileName ?? ""))?.[1]?.toLowerCase() ?? "";
  const isImage = mediaType === "image" || IMAGE_EXTENSIONS.includes(extension);

  if (subtype) {
    return {
      isImage,
      formatLabel: subtype === "svg+xml" ? "SVG" : subtype.toUpperCase(),
    };
  }

  return { isImage, formatLabel: extension ? extension.toUpperCase() : EMPTY };
};

export const mapDocument = (document) => {
  const statusKey = document?.status ?? "pending";
  const typeKey = document?.doc_type ?? "";
  const { isImage, formatLabel } = documentFormat(
    document?.content_type,
    document?.file_name,
  );

  return {
    id: document?.id ?? null,
    type: typeKey,
    typeLabel:
      DOCUMENT_TYPE_LABELS[typeKey] ?? (typeKey ? titleCase(typeKey) : EMPTY),
    status: DOCUMENT_STATUS_LABELS[statusKey] ?? titleCase(statusKey),
    statusKey,
    fileName: document?.file_name ?? EMPTY,
    fileUrl: document?.file_url ?? null,
    contentType: document?.content_type ?? null,
    fileSize: Number(document?.file_size) || 0,
    fileSizeLabel: formatFileSize(document?.file_size),
    fileFormatLabel: formatLabel,
    isImage,
    vehicleId: document?.vehicle_id ?? null,
    expiresAt: document?.expires_at ?? null,
    expiry: document?.expires_at
      ? formatDate(document.expires_at)
      : "No expiry",
    uploadedAt: formatDate(document?.created_at),
    reviewedAt: document?.reviewed_at ? formatDate(document.reviewed_at) : null,
    reviewedById: document?.reviewed_by ?? null,
    reviewedBy:
      document?.reviewed_by_name ??
      document?.reviewer_name ??
      document?.admin_name ??
      null,
    reviewNotes:
      document?.review_notes ??
      document?.notes ??
      document?.admin_notes ??
      null,
    rejectionReason: document?.rejection_reason ?? null,
    isApproved: APPROVED_DOCUMENT_STATUSES.includes(statusKey),
    isRejected: statusKey === "rejected",
  };
};

export const PAYOUT_STATUS_LABELS = {
  pending: "Pending",
  requested: "Pending",
  scheduled: "Scheduled",
  processing: "Processing",
  approved: "Approved",
  paid: "Paid",
  completed: "Paid",
  settled: "Paid",
  transferred: "Paid",
  success: "Paid",
  failed: "Failed",
  error: "Failed",
  reversed: "Reversed",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

export const PAYOUT_METHOD_LABELS = {
  mobile_money: "Mobile money",
  mpesa: "M-Pesa",
  bank: "Bank transfer",
  bank_transfer: "Bank transfer",
  cash: "Cash",
  card: "Card",
};

// The status groups decide which actions the table offers.
export const PAYOUT_AWAITING_STATUSES = [
  "pending",
  "requested",
  "approved",
  "scheduled",
  "processing",
];

export const PAYOUT_SETTLED_STATUSES = [
  "paid",
  "completed",
  "settled",
  "transferred",
  "success",
];

export const PAYOUT_FAILED_STATUSES = ["failed", "error", "reversed"];

export const PAYOUT_APPROVABLE_STATUSES = [
  "pending",
  "requested",
  "approved",
  "scheduled",
];

// The payout endpoints have no declared response model, so every field is read
// through a list of candidates and the first match wins. The API is free to
// name a field differently than expected without breaking the screen.
const firstOf = (source, keys, fallback = null) => {
  if (!source || typeof source !== "object") return fallback;

  for (const key of keys) {
    const value = source[key];

    if (value !== undefined && value !== null && value !== "") return value;
  }

  return fallback;
};

const phoneVerificationValue = (value) => {
  if (typeof value === "boolean") return value;
  if (value === 1 || value === "1") return true;
  if (value === 0 || value === "0") return false;

  const normalized = String(value ?? "")
    .trim()
    .toLowerCase();
  if (["true", "verified", "confirmed"].includes(normalized)) return true;
  if (["false", "unverified", "unconfirmed"].includes(normalized)) return false;

  return null;
};

export const mapPayout = (payout) => {
  const statusKey = String(
    firstOf(payout, ["status", "payout_status"], "pending"),
  ).toLowerCase();
  const methodKey = String(
    firstOf(
      payout,
      ["method", "payout_method", "payment_method", "channel"],
      "",
    ),
  ).toLowerCase();
  const driver = payout?.driver ?? null;
  const rawPhoneVerification = firstOf(
    payout,
    ["driver_phone_verified", "phone_verified", "is_phone_verified"],
    firstOf(driver, ["phone_verified", "is_phone_verified"]),
  );
  const phoneVerifiedAt = firstOf(
    payout,
    ["driver_phone_verified_at", "phone_verified_at"],
    firstOf(driver, ["phone_verified_at"]),
  );

  const rawAmount = firstOf(
    payout,
    ["amount", "payout_amount", "total_amount", "net_amount", "gross_amount"],
    0,
  );
  const amount = Number(rawAmount);

  const driverName =
    firstOf(payout, ["driver_name", "driver_full_name"]) ??
    firstOf(driver, ["full_name", "name"]);

  return {
    id: firstOf(payout, ["id", "payout_id"]),
    driverId:
      firstOf(payout, ["driver_id"]) ?? firstOf(driver, ["id", "driver_id"]),
    driverName: driverName ?? EMPTY,
    driverPhone:
      firstOf(payout, ["driver_phone", "driver_phone_number"]) ??
      firstOf(driver, ["phone", "phone_number"]) ??
      EMPTY,
    phoneVerified:
      rawPhoneVerification === null
        ? phoneVerifiedAt
          ? true
          : null
        : phoneVerificationValue(rawPhoneVerification),
    previousFailureCount: Math.max(
      0,
      Number(
        firstOf(payout, [
          "previous_failure_count",
          "failed_attempts",
          "retry_count",
        ]) ?? 0,
      ) || 0,
    ),
    amount: Number.isFinite(amount) ? amount : 0,
    amountLabel: formatMoney(rawAmount),
    methodKey,
    method:
      PAYOUT_METHOD_LABELS[methodKey] ??
      (methodKey ? titleCase(methodKey) : EMPTY),
    methodDetails:
      firstOf(payout, [
        "phone_number",
        "mobile_money_number",
        "account_number",
        "bank_account",
        "destination_account",
      ]) ?? EMPTY,
    statusKey,
    status: PAYOUT_STATUS_LABELS[statusKey] ?? titleCase(statusKey),
    reference:
      firstOf(payout, [
        "reference",
        "transaction_reference",
        "external_reference",
        "payout_reference",
        "transaction_id",
      ]) ?? EMPTY,
    notes: firstOf(payout, ["notes", "admin_notes", "note"]) ?? EMPTY,
    rejectionReason: firstOf(payout, ["rejection_reason", "reason"]) ?? EMPTY,
    requestedAt: formatDateTime(
      firstOf(payout, [
        "created_at",
        "requested_at",
        "initiated_at",
        "requested_date",
      ]),
    ),
    processedAt: formatDateTime(
      firstOf(payout, [
        "processed_at",
        "approved_at",
        "paid_at",
        "completed_at",
        "paid_date",
      ]),
    ),
    periodStart: formatDate(
      firstOf(payout, [
        "period_start",
        "period_start_date",
        "start_date",
        "from_date",
      ]),
    ),
    periodEnd: formatDate(
      firstOf(payout, ["period_end", "period_end_date", "end_date", "to_date"]),
    ),
    isAwaiting: PAYOUT_AWAITING_STATUSES.includes(statusKey),
    isSettled: PAYOUT_SETTLED_STATUSES.includes(statusKey),
    isFailed: PAYOUT_FAILED_STATUSES.includes(statusKey),
    canApprove: PAYOUT_APPROVABLE_STATUSES.includes(statusKey),
    canRetry: PAYOUT_FAILED_STATUSES.includes(statusKey),
  };
};

const asRecord = (value: unknown): Record<string, unknown> | null =>
  value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;

const nullableNumber = (value: unknown) => {
  if (value === null || value === undefined || value === "") return null;
  const amount = Number(value);
  return Number.isFinite(amount) ? amount : null;
};

const nullableString = (value: unknown) => {
  if (value === null || value === undefined) return null;
  const text = String(value).trim();
  return text ? text : null;
};

const displayOrEmpty = (value: unknown) => {
  const text = nullableString(value);
  return text ?? EMPTY;
};

const titleize = (value: unknown, fallback = EMPTY) => {
  const text = nullableString(value);
  return text ? titleCase(text) : fallback;
};

export const mapRide = (ride) => {
  const statusKey = ride?.status ?? "requested";
  const pickup =
    ride?.pickup_name?.trim() || ride?.route_origin?.trim() || EMPTY;
  const dropoff =
    ride?.dropoff_name?.trim() || ride?.route_destination?.trim() || EMPTY;

  return {
    id: shortId(ride.id),
    rideId: ride.id ?? null,
    riderId: ride.rider_id ?? ride.riderId ?? null,
    customer: ride?.rider_name?.trim() || "Unknown customer",
    customerPhone: ride?.rider_phone ?? EMPTY,
    driverId: ride.driver_id ?? ride.driverId ?? null,
    driver: ride?.driver_name?.trim() || "Unassigned",
    driverPhone: ride?.driver_phone ?? EMPTY,
    vehiclePlate: ride?.vehicle_plate ?? ride?.vehiclePlate ?? EMPTY,
    vehicleType: ride?.vehicle_type ?? ride?.vehicleType ?? EMPTY,
    pickup,
    dropoff,
    zone: ride?.route_origin?.trim() || ride?.pickup_name?.trim() || EMPTY,
    route:
      pickup === EMPTY || dropoff === EMPTY ? pickup : `${pickup} → ${dropoff}`,
    amount: formatMoney(ride?.total_fare_tzs),
    fare: Number(ride?.total_fare_tzs ?? 0),
    platformFee: formatMoney(ride?.platform_fee),
    driverEarning: formatMoney(ride?.driver_earning),
    seats: Number(ride?.seats_requested ?? 0),
    mode: ride?.mode ?? EMPTY,
    isShared: Boolean(ride?.is_shared ?? ride?.isShared ?? false),
    status: RIDE_STATUS_LABELS[statusKey] ?? titleCase(statusKey),
    statusKey,
    date: formatDate(ride?.created_at),
    requestedAt: formatDateTime(ride?.created_at),
    createdAt: ride?.created_at ?? null,
    completedAt: ride?.completed_at
      ? formatDateTime(ride.completed_at)
      : "Not completed",
    hasDispute: Boolean(ride?.has_dispute ?? ride?.hasDispute ?? ride?.dispute),
    disputeStatus: ride?.dispute_status ?? ride?.disputeStatus ?? null,
    disputeId: ride?.dispute_id ?? ride?.disputeId ?? null,
    paymentMethod: ride?.payment_method ?? ride?.paymentMethod ?? EMPTY,
    paymentStatus: ride?.payment_status ?? ride?.paymentStatus ?? EMPTY,
    latraSubmitter: Boolean(
      ride.latra_submitter ?? ride?.latra_submitted ?? false,
    ),
  };
};

export const mapRideDetail = (raw: unknown) => {
  const ride = asRecord(raw) ?? {};
  const pricing = asRecord(ride.pricing_breakdown);
  const pricingBase = asRecord(pricing?.base_calculation);
  const pricingFinancial = asRecord(pricing?.financial_summary);
  const pricingReconciliation = asRecord(pricing?.reconciliation);

  const statusKey = String(ride.status ?? "requested").toLowerCase();
  const status = RIDE_STATUS_LABELS[statusKey] ?? titleCase(statusKey);
  const mode = String(ride.mode ?? "").toLowerCase();
  const modeLabel = mode ? titleCase(mode) : EMPTY;
  const rideId = nullableString(ride.id);
  const createdAt = nullableString(ride.created_at);
  const requestedAt = nullableString(ride.requested_at);

  const timelineSpecs = [
    { key: "requested", label: "Ride Requested", value: ride.requested_at },
    { key: "accepted", label: "Ride Accepted", value: ride.accepted_at },
    { key: "arrived", label: "Driver Arrived", value: ride.arrived_at },
    {
      key: "picked_up",
      label: "Passenger Picked Up",
      value: ride.picked_up_at,
    },
    {
      key: "dropped_off",
      label: "Passenger Dropped Off",
      value: ride.dropped_off_at,
    },
    { key: "completed", label: "Ride Completed", value: ride.completed_at },
    { key: "cancelled", label: "Ride Cancelled", value: ride.cancelled_at },
  ] as const;

  const timelineEvents = timelineSpecs.map((item) => {
    const at = nullableString(item.value);
    const atLabel = at ? formatDateTime(at) : "Unavailable";
    const cancelled = item.key === "cancelled";
    const state: "complete" | "pending" | "cancelled" | "unavailable" =
      cancelled
        ? statusKey === "cancelled" || Boolean(at)
          ? "cancelled"
          : "unavailable"
        : at
          ? "complete"
          : "pending";
    return {
      key: item.key,
      label: item.label,
      at,
      atLabel,
      state,
    };
  });

  const financial = {
    riderPayableTzs: nullableNumber(ride.rider_payable_tzs),
    driverEarningTzs: nullableNumber(ride.driver_earning_tzs),
    platformCommissionTzs: nullableNumber(ride.platform_commission_tzs),
    platformSubsidyTzs: nullableNumber(ride.platform_subsidy_tzs),
    promoDiscountTzs: nullableNumber(ride.promo_discount_tzs),
    latraLevyTzs: nullableNumber(ride.latra_levy_tzs),
  };

  return {
    overview: {
      id: rideId,
      displayId: shortId(rideId, "RID"),
      status,
      statusKey,
      mode,
      modeLabel,
      seatsRequested: Number(ride.seats_requested ?? 0) || 0,
      isShared: Boolean(ride.is_shared),
      createdAt,
      createdAtLabel: createdAt ? formatDateTime(createdAt) : EMPTY,
      requestedAt,
      requestedAtLabel: requestedAt ? formatDateTime(requestedAt) : EMPTY,
    },
    rider: {
      id: nullableString(ride.rider_id),
      name: displayOrEmpty(ride.rider_name),
      phone: displayOrEmpty(ride.rider_phone),
    },
    driver: {
      id: nullableString(ride.driver_id),
      assignedId: nullableString(ride.assigned_driver_id),
      name: nullableString(ride.driver_name),
      phone: nullableString(ride.driver_phone),
      isAssigned: Boolean(
        nullableString(ride.driver_id) ?? nullableString(ride.driver_name),
      ),
      vehicleId: nullableString(ride.vehicle_id),
      vehicleMake: nullableString(ride.vehicle_make),
      vehicleModel: nullableString(ride.vehicle_model),
      vehiclePlate: nullableString(ride.vehicle_plate),
      vehicleType: nullableString(ride.vehicle_type),
    },
    journey: {
      pickupName: displayOrEmpty(ride.pickup_name),
      dropoffName: displayOrEmpty(ride.dropoff_name),
      pickupLat: nullableNumber(ride.pickup_lat),
      pickupLng: nullableNumber(ride.pickup_lng),
      dropoffLat: nullableNumber(ride.dropoff_lat),
      dropoffLng: nullableNumber(ride.dropoff_lng),
      routeId: nullableString(ride.route_id),
      driverRoutePolyline: nullableString(ride.driver_route_polyline),
      driverRouteUpdatedAt: nullableString(ride.driver_route_updated_at),
    },
    financial,
    payment: {
      method: titleize(ride.payment_method),
      status: titleize(ride.payment_status),
    },
    pricingBreakdown: pricing
      ? {
          source: nullableString(pricing.source),
          quoteId: nullableString(pricing.quote_id),
          rideType: nullableString(pricing.ride_type),
          schemaVersion: nullableNumber(pricing.schema_version),
          calculationTimestamp: nullableString(pricing.calculation_timestamp),
          baseCalculation: pricingBase
            ? {
                vehicleType: nullableString(pricingBase.vehicle_type),
                fareAmountTzs: nullableNumber(pricingBase.fare_amount_tzs),
                platformFeeTzs: nullableNumber(pricingBase.platform_fee_tzs),
                driverEarningTzs: nullableNumber(
                  pricingBase.driver_earning_tzs,
                ),
                segmentDistanceM: nullableNumber(
                  pricingBase.segment_distance_m,
                ),
              }
            : null,
          financialSummary: pricingFinancial
            ? {
                riderPayableTzs: nullableNumber(
                  pricingFinancial.rider_payable_tzs,
                ),
                driverEarningTzs: nullableNumber(
                  pricingFinancial.driver_earning_tzs,
                ),
                platformCommissionTzs: nullableNumber(
                  pricingFinancial.platform_commission_tzs,
                ),
                platformSubsidyTzs: nullableNumber(
                  pricingFinancial.platform_subsidy_tzs,
                ),
                promoDiscountTzs: nullableNumber(
                  pricingFinancial.promo_discount_tzs,
                ),
                latraLevyTzs: nullableNumber(pricingFinancial.latra_levy_tzs),
              }
            : null,
          reconciliation: pricingReconciliation
            ? {
                balanced:
                  typeof pricingReconciliation.balanced === "boolean"
                    ? pricingReconciliation.balanced
                    : null,
                equation: nullableString(pricingReconciliation.equation),
                leftSide: nullableNumber(pricingReconciliation.left_side),
                rightSide: nullableNumber(pricingReconciliation.right_side),
              }
            : null,
          promotionsApplied: Array.isArray(pricing.promotions_applied)
            ? pricing.promotions_applied
            : [],
        }
      : null,
    timeline: {
      events: timelineEvents,
      cancelledBy: nullableString(ride.cancelled_by),
      cancellationReason: nullableString(ride.cancellation_reason),
    },
    compliance: {
      latraSubmitted:
        typeof ride.latra_submitted === "boolean" ? ride.latra_submitted : null,
      latraSubmittedAt: nullableString(ride.latra_submitted_at),
      latraSubmissionStatus: nullableString(ride.latra_submission_status),
      latraReferenceNumber: nullableString(ride.latra_reference_number),
      latraErrorMessage: nullableString(ride.latra_error_message),
    },
    technical: {
      quoteId: nullableString(ride.quote_id),
      parentRideId: nullableString(ride.parent_ride_id),
      shareCode: nullableString(ride.share_code),
      coRiders: ride.co_riders ?? null,
      isShared: Boolean(ride.is_shared),
      seatsRequested: Number(ride.seats_requested ?? 0) || 0,
      routeId: nullableString(ride.route_id),
      driverRoutePolyline: nullableString(ride.driver_route_polyline),
      driverRouteUpdatedAt: nullableString(ride.driver_route_updated_at),
    },
    raw: ride,
  };
};

const DISPUTE_ISSUE_TYPES: DisputeIssueType[] = [
  "wrong_route",
  "overcharge",
  "driver_no_show",
  "late_arrival",
  "other",
];

const numberOrZero = (value) => {
  const amount = Number(value);

  return Number.isFinite(amount) ? amount : 0;
};

const mapDisputeIssueType = (value): DisputeIssueType => {
  const issue = String(value ?? "")
    .trim()
    .toLowerCase();

  return DISPUTE_ISSUE_TYPES.includes(issue as DisputeIssueType)
    ? (issue as DisputeIssueType)
    : "other";
};

// Dispute responses are not typed by the backend contract, so fields are read
// through aliases and coerced to the numeric/shape the dispute forms expect.
export const mapRideDispute = (raw, rideIdHint = ""): RideDispute => {
  const source = raw?.dispute ?? raw ?? {};
  const rawEvidence = source?.evidence ?? raw?.evidence ?? {};
  const rawFare =
    rawEvidence?.fare_breakdown ??
    rawEvidence?.fareBreakdown ??
    source?.fare_breakdown ??
    source?.fareBreakdown ??
    {};

  const rideId = String(
    firstOf(
      source,
      ["ride_id", "rideId"],
      firstOf(raw, ["ride_id", "rideId"], rideIdHint),
    ) ??
      rideIdHint ??
      "",
  );
  const complaint = mapDisputeIssueType(
    firstOf(source, ["complaint", "issue_type", "issueType", "reason"]),
  );
  const actualDistanceKm = numberOrZero(
    firstOf(rawEvidence, [
      "actual_distance_km",
      "actualDistanceKm",
      "actual_distance",
    ]),
  );
  const optimalDistanceKm = numberOrZero(
    firstOf(rawEvidence, [
      "optimal_distance_km",
      "optimalDistanceKm",
      "optimal_distance",
    ]),
  );
  const extraDistanceKm = numberOrZero(
    firstOf(
      rawEvidence,
      ["extra_distance_km", "extraDistanceKm", "extra_distance"],
      Math.max(0, actualDistanceKm - optimalDistanceKm),
    ),
  );
  const originalFare = numberOrZero(
    firstOf(
      rawEvidence,
      ["original_fare", "originalFare", "fare_amount", "fareAmount"],
      firstOf(source, ["original_fare", "fare_amount", "fare"]),
    ),
  );
  const suggestedRefundValue = firstOf(source, [
    "suggested_refund",
    "suggestedRefund",
  ]);
  const statusValue = String(
    firstOf(source, ["status", "dispute_status"], "open"),
  ).toLowerCase();
  const status: DisputeStatus = ["resolved", "closed", "completed"].includes(
    statusValue,
  )
    ? "resolved"
    : "open";
  const decisionValue = String(
    firstOf(source, ["decision", "resolution_decision"], ""),
  ).toLowerCase();
  const decision = ["rider", "driver", "split"].includes(decisionValue)
    ? (decisionValue as DisputeDecision)
    : undefined;
  const refundValue = firstOf(source, ["refund_amount", "refundAmount"]);
  const methodValue = String(
    firstOf(source, ["refund_method", "refundMethod"], ""),
  ).toLowerCase();
  const refundMethod = ["mpesa", "wallet", "next_ride_discount"].includes(
    methodValue,
  )
    ? (methodValue as RefundMethod)
    : undefined;
  const resolutionNote = firstOf(source, [
    "resolution_note",
    "resolutionNote",
    "note",
  ]);
  const filedAt = firstOf(source, [
    "filed_at",
    "filedAt",
    "created_at",
    "createdAt",
  ]);
  const resolvedAt = firstOf(source, ["resolved_at", "resolvedAt"]);
  const displayId =
    firstOf(source, ["display_id", "displayId"]) ?? shortId(rideId, "RD");
  const id =
    firstOf(source, ["id", "dispute_id", "disputeId"]) ??
    `DIS-${String(displayId).replace(/^#RD-/, "")}`;
  const fareBreakdown: FareBreakdown = {
    baseFare: numberOrZero(firstOf(rawFare, ["base_fare", "baseFare"])),
    distanceCharge: numberOrZero(
      firstOf(rawFare, ["distance_charge", "distanceCharge"]),
    ),
    timeCharge: numberOrZero(firstOf(rawFare, ["time_charge", "timeCharge"])),
    platformFee: numberOrZero(
      firstOf(rawFare, ["platform_fee", "platformFee"]),
    ),
    total: numberOrZero(firstOf(rawFare, ["total"], originalFare)),
  };

  return {
    id: String(id),
    rideId,
    displayId: String(displayId),
    status,
    disputingParty: String(
      firstOf(
        source,
        ["disputing_party", "disputingParty", "filed_by", "complainant"],
        EMPTY,
      ) ?? EMPTY,
    ),
    complaint,
    complaintLabel: DISPUTE_COMPLAINT_LABELS[complaint],
    filedAt: formatDateTime(filedAt),
    evidence: {
      actualDistanceKm,
      optimalDistanceKm,
      extraDistanceKm,
      originalFare,
      routeLabel:
        firstOf(rawEvidence, ["route_label", "routeLabel"]) ?? undefined,
      fareBreakdown,
    },
    suggestedRefund:
      suggestedRefundValue === null
        ? suggestRefund({
            issueType: complaint,
            originalFare,
            actualDistanceKm,
            extraDistanceKm,
          })
        : numberOrZero(suggestedRefundValue),
    currency: String(
      firstOf(source, ["currency"], DISPUTE_CURRENCY) ?? DISPUTE_CURRENCY,
    ),
    decision,
    refundAmount: refundValue === null ? undefined : numberOrZero(refundValue),
    refundMethod,
    resolutionNote:
      resolutionNote === null ? undefined : String(resolutionNote),
    resolvedAt: resolvedAt ? formatDateTime(resolvedAt) : undefined,
  };
};

export const mapRoute = (route) => {
  const statusKey = String(route?.status ?? "unknown").toLowerCase();
  const origin = route?.origin_name?.trim() || EMPTY;
  const destination = route?.dest_name?.trim() || EMPTY;
  const routePath =
    origin === EMPTY || destination === EMPTY
      ? origin || destination
      : `${origin} \u2192 ${destination}`;

  return {
    id: shortId(route?.id, "RTE"),
    routeId: route?.id ?? null,
    driverId: route?.driver_id ?? null,
    vehicleId: route?.vehicle_id ?? null,
    driver: route?.driver_name?.trim() || "Unassigned",
    driverPhone: route?.driver_phone ?? EMPTY,
    vehicle: route?.vehicle_info?.trim() || EMPTY,
    plateNumber: route?.plate_number ?? EMPTY,
    origin,
    destination,
    route: routePath,
    originLat: Number(route?.origin_lat),
    originLng: Number(route?.origin_lng),
    destLat: Number(route?.dest_lat),
    destLng: Number(route?.dest_lng),
    distanceM: Number(route?.route_distance_m ?? 0),
    distance: formatDistance(route?.route_distance_m),
    durationS: Number(route?.route_duration_s ?? 0),
    duration: formatDuration(route?.route_duration_s),
    seats: Number(route?.available_seats ?? 0),
    status: ROUTE_STATUS_LABELS[statusKey] ?? titleCase(statusKey),
    statusKey,
    scheduledFor: route?.scheduled_for
      ? formatDateTime(route.scheduled_for)
      : "Not scheduled",
    startedAt: route?.started_at
      ? formatDateTime(route.started_at)
      : "Not started",
    completedAt: route?.completed_at
      ? formatDateTime(route.completed_at)
      : "Not completed",
    createdAt: formatDateTime(route?.created_at),
    created: formatDate(route?.created_at),
    activeRides: Number(route?.active_rides_count ?? 0),
    totalRides: Number(route?.total_rides_count ?? 0),
    canCancel: ROUTE_CANCELLABLE_STATUSES.includes(statusKey),
  };
};

export const TRANSACTION_STATUS_LABELS = {
  pending: "Pending",
  processing: "Processing",
  completed: "Completed",
  successful: "Completed",
  paid: "Completed",
  settled: "Completed",
  success: "Completed",
  failed: "Failed",
  error: "Failed",
  cancelled: "Cancelled",
  refunded: "Refunded",
  reversed: "Reversed",
};

export const TRANSACTION_TYPE_LABELS = {
  payment: "Payment",
  ride_payment: "Ride Payment",
  ride_earning: "Ride Earning",
  fare: "Fare",
  payout: "Payout",
  withdrawal: "Withdrawal",
  refund: "Refund",
  commission: "Commission",
  fee: "Fee",
  top_up: "Top Up",
  deposit: "Deposit",
};

const TRANSACTION_AWAITING_STATUSES = ["pending", "processing"];
const TRANSACTION_COMPLETED_STATUSES = [
  "completed",
  "successful",
  "paid",
  "settled",
  "success",
];
const TRANSACTION_FAILED_STATUSES = [
  "failed",
  "error",
  "cancelled",
  "reversed",
];

export const mapTransaction = (transaction) => {
  const statusKey = String(transaction?.status ?? "pending").toLowerCase();
  const typeKey = String(transaction?.type ?? "").toLowerCase();
  const rawAmount = transaction?.amount ?? 0;
  const amount = Number(rawAmount);
  return {
    id: transaction?.id ?? null,
    reference: transaction?.external_ref ?? transaction?.id ?? EMPTY,
    userId: transaction?.user_id ?? null,
    userName: transaction?.user_name?.trim() || EMPTY,
    userPhone: transaction?.user_phone ?? EMPTY,
    typeKey,
    type:
      TRANSACTION_TYPE_LABELS[typeKey] ??
      (typeKey ? titleCase(typeKey) : EMPTY),
    amount: Number.isFinite(amount) ? amount : 0,
    amountLabel: formatMoney(rawAmount),
    currency: "TZS",
    statusKey,
    status: TRANSACTION_STATUS_LABELS[statusKey] ?? titleCase(statusKey),
    description: EMPTY,
    paymentMethod: EMPTY,
    rideId: transaction?.ride_id ?? null,
    routeId: null,
    payoutId: transaction?.payout_id ?? null,
    createdAt: formatDateTime(transaction?.created_at),
    updatedAt: formatDateTime(transaction?.completed_at),
    created: formatDate(transaction?.created_at),
    completedAt: formatDateTime(transaction?.completed_at),
    externalRef: transaction?.external_ref ?? null,
    isPending: TRANSACTION_AWAITING_STATUSES.includes(statusKey),
    isCompleted: TRANSACTION_COMPLETED_STATUSES.includes(statusKey),
    isFailed: TRANSACTION_FAILED_STATUSES.includes(statusKey),
  };
};

export const mapNotification = (notification) => ({
  id: notification?.id,
  type: NOTIFICATION_TYPES[notification?.type] ?? "info",
  title: notification?.title ?? "Update",
  message: notification?.body ?? "",
  time: formatRelative(notification?.created_at),
  read: Boolean(notification?.is_read),
  to: notification?.ride_id
    ? "/rides"
    : notification?.route_id
      ? "/routes"
      : null,
});

// Config values arrive as objects, null, strings or primitives. Objects pass
// through; null/undefined become {}; strings are JSON-parsed when possible (a
// parsed object wins, a parsed primitive is wrapped as { value }), and any
// unparseable string or primitive is wrapped as { value } so consumers always
// see a record.
const asConfigValue = (value) => {
  if (value && typeof value === "object" && !Array.isArray(value)) return value;
  if (value === null || value === undefined) return {};

  if (typeof value === "string") {
    const trimmed = value.trim();

    if (!trimmed) return {};

    try {
      const parsed = JSON.parse(trimmed);

      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return parsed;
      }

      return { value: parsed };
    } catch {
      return { value };
    }
  }

  return { value };
};

const toConfigNumber = (value) => {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
};

const toConfigOptions = (value) => {
  if (!Array.isArray(value)) return null;
  const options = value
    .map((option) => {
      if (typeof option === "string") {
        const text = option.trim();
        return text ? { label: text, value: text } : null;
      }
      if (option && typeof option === "object") {
        const rawValue = firstOf(option, ["value", "key", "id"]);
        if (rawValue === null || rawValue === undefined) return null;
        const label = firstOf(option, ["label", "name", "title"], rawValue);
        return { label: String(label ?? rawValue), value: String(rawValue) };
      }
      return null;
    })
    .filter(Boolean);
  return options.length ? options : null;
};

export const mapConfigRecord = (raw) => {
  const metadata =
    raw?.metadata &&
    typeof raw.metadata === "object" &&
    !Array.isArray(raw.metadata)
      ? raw.metadata
      : {};
  const source = { ...metadata, ...(raw ?? {}) };
  return {
    id: String(raw?.id ?? ""),
    key: String(raw?.config_key ?? raw?.key ?? ""),
    value: asConfigValue(raw?.config_value ?? raw?.value),
    type: String(raw?.config_type ?? raw?.type ?? ""),
    description: String(firstOf(source, ["description", "hint"], "") ?? ""),
    region: raw?.region ?? null,
    vehicleType: raw?.vehicle_type ?? raw?.vehicleType ?? null,
    version: Number(raw?.version ?? 0),
    activeFrom: raw?.active_from ?? raw?.activeFrom ?? null,
    activeUntil: raw?.active_until ?? raw?.activeUntil ?? null,
    updatedAt: raw?.updated_at ?? raw?.updatedAt ?? null,
    notes: raw?.notes ?? null,
    label: firstOf(source, ["label", "name", "title"], null),
    category: firstOf(source, ["category", "tab", "group"], null),
    section: firstOf(source, ["section", "section_id", "sectionId"], null),
    fieldType: firstOf(
      source,
      ["field_type", "fieldType", "input_type", "inputType"],
      null,
    ),
    unit: firstOf(source, ["unit", "units"], null),
    min: toConfigNumber(firstOf(source, ["min", "minimum"])),
    max: toConfigNumber(firstOf(source, ["max", "maximum"])),
    step: toConfigNumber(firstOf(source, ["step"])),
    options: toConfigOptions(firstOf(source, ["options", "choices"])),
    pattern: firstOf(source, ["pattern", "regex"], null),
    placeholder: firstOf(source, ["placeholder"], null),
    order: toConfigNumber(
      firstOf(source, ["order", "sort_order", "sortOrder"]),
    ),
    hidden: Boolean(
      firstOf(source, ["hidden", "is_hidden", "isHidden"], false),
    ),
    readOnly: Boolean(
      firstOf(
        source,
        ["read_only", "readOnly", "is_read_only", "isReadOnly"],
        false,
      ),
    ),
  };
};
export const mapConfigDetail = (raw) => {
  const source = raw?.config ?? raw ?? {};

  return {
    key: String(source?.key ?? source?.config_key ?? ""),
    value: asConfigValue(source?.value ?? source?.config_value),
    region: source?.region ?? null,
    vehicleType: source?.vehicle_type ?? source?.vehicleType ?? null,
  };
};

export const mapConfigHistoryEntry = (entry) => ({
  id: String(entry?.id ?? ""),
  version: Number(entry?.version ?? 0),
  previousVersionId:
    entry?.previous_version_id ?? entry?.previousVersionId ?? null,
  value: asConfigValue(entry?.config_value ?? entry?.value ?? entry?.new_value),
  changedAt:
    entry?.created_at ?? entry?.active_from ?? entry?.changed_at ?? null,
  changedBy:
    entry?.updated_by ??
    entry?.created_by ??
    entry?.changed_by ??
    entry?.admin_name ??
    null,
  notes: entry?.notes ?? entry?.note ?? null,
});

export const mapConfigHistory = (response) => {
  const history = Array.isArray(response?.history)
    ? response.history
    : Array.isArray(response?.items)
      ? response.items
      : [];

  return history.map(mapConfigHistoryEntry);
};

const roleAssignments = (value) => {
  if (!Array.isArray(value)) return [];

  return value
    .map((role) => ({
      assignmentId: firstOf(role, ["assignment_id", "assignmentId"]),
      key: String(firstOf(role, ["key", "name", "role"], "") ?? ""),
      scope: firstOf(role, ["scope", "scope_type", "scopeType"], "platform"),
      scopeId: firstOf(role, ["scope_id", "scopeId"]),
      expiresAt: firstOf(role, ["expires_at", "expiresAt"]),
    }))
    .filter((role) => role.key);
};

const normalizeAccessGrant = (code, raw) => {
  const source =
    raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  const requiredScopes = Array.isArray(
    firstOf(source, ["required_scopes", "requiredScopes"]),
  )
    ? (firstOf(source, ["required_scopes", "requiredScopes"]) as unknown[])
        .map((scope) => String(scope ?? "").trim())
        .filter(Boolean)
    : [];

  return {
    code,
    scope: String(
      firstOf(source, ["scope", "scope_type", "scopeType"], "platform") ??
        "platform",
    ),
    scopeId:
      firstOf(source, ["scope_id", "scopeId"], null) === undefined
        ? null
        : (firstOf(source, ["scope_id", "scopeId"], null) as string | null),
    requiredScopes,
    assignmentId:
      firstOf(source, ["assignment_id", "assignmentId"], null) === undefined
        ? null
        : (firstOf(source, ["assignment_id", "assignmentId"], null) as
            | string
            | null),
    constraints: rbacConstraints(
      firstOf(source, ["constraints", "conditions", "metadata"]),
    ),
  };
};

const addAccessGrant = (grantsByCode, code, raw) => {
  const normalizedCode = String(code ?? "").trim();
  if (!normalizedCode) return;

  const grant = normalizeAccessGrant(normalizedCode, raw);
  const existing = grantsByCode[normalizedCode] ?? [];
  grantsByCode[normalizedCode] = [...existing, grant];
};

const collectAccessGrants = (value) => {
  const grantsByCode: Record<
    string,
    ReturnType<typeof normalizeAccessGrant>[]
  > = {};

  if (Array.isArray(value)) {
    value.forEach((entry) => {
      if (typeof entry === "string") {
        addAccessGrant(grantsByCode, entry, null);
        return;
      }

      if (entry && typeof entry === "object") {
        const code = firstOf(entry, ["code", "permission", "key"]);
        if (typeof code === "string") addAccessGrant(grantsByCode, code, entry);
      }
    });

    return grantsByCode;
  }

  if (value && typeof value === "object") {
    Object.entries(value as Record<string, unknown>).forEach(
      ([code, rawGrant]) => {
        if (Array.isArray(rawGrant)) {
          rawGrant.forEach((entry) =>
            addAccessGrant(grantsByCode, code, entry),
          );
          return;
        }

        addAccessGrant(grantsByCode, code, rawGrant);
      },
    );
  }

  return grantsByCode;
};

export function mapRbacAccess(raw) {
  const data = raw && typeof raw === "object" && "data" in raw ? raw.data : raw;
  const source = data && typeof data === "object" ? data : {};
  const rawPermissions = firstOf(
    source,
    [
      "permissions",
      "permission_codes",
      "permissionCodes",
      "codes",
      "grants",
      "permission_grants",
      "permissionGrants",
      "scoped_permissions",
      "scopedPermissions",
      "effective_permissions",
      "effectivePermissions",
    ],
    Array.isArray(data) ? data : [],
  );
  const rawRoles = firstOf(source, [
    "roles",
    "role_assignments",
    "roleAssignments",
  ]);
  const grantsByCode = collectAccessGrants(rawPermissions);

  return {
    permissions: Object.keys(grantsByCode),
    grantsByCode,
    roles: roleAssignments(rawRoles),
  };
}

const rbacCollection = (source, keys) => {
  if (Array.isArray(source)) return source;

  for (const key of keys) {
    const value = firstOf(source, [key]);
    if (Array.isArray(value)) return value;
  }

  return [];
};

const rbacConstraints = (value) => {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }

  if (typeof value === "string" && value.trim()) {
    try {
      const parsed = JSON.parse(value);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
    } catch {
      return { value };
    }
  }

  return {};
};

export const mapRbacPermission = (raw): RbacCatalogPermission => {
  const source = raw && typeof raw === "object" ? raw : {};
  const code = String(
    firstOf(source, ["code", "permission_code", "permissionCode", "key"], "") ??
      "",
  );

  return {
    code,
    name: String(firstOf(source, ["name", "label", "title"], code) ?? code),
    description: String(firstOf(source, ["description", "desc"], "") ?? ""),
    module: String(
      firstOf(source, ["module", "group", "category"], "general") ?? "general",
    ),
    createdAt: firstOf(source, ["created_at", "createdAt"]),
  };
};

export const mapRbacPermissionCatalog = (raw): RbacCatalogPermission[] => {
  const data = raw && typeof raw === "object" && "data" in raw ? raw.data : raw;
  const items = rbacCollection(data, [
    "permissions",
    "items",
    "results",
    "data",
  ]);

  return items
    .map(mapRbacPermission)
    .filter((permission) => permission.code.trim());
};

export const mapRbacRolePermission = (raw): RbacRolePermission => {
  if (typeof raw === "string") {
    return { code: raw, scope: "platform", constraints: {} };
  }

  const source = raw && typeof raw === "object" ? raw : {};
  const code = String(
    firstOf(
      source,
      [
        "code",
        "permission",
        "permission_code",
        "permissionCode",
        "key",
        "name",
      ],
      "",
    ) ?? "",
  );

  return {
    code,
    scope: String(
      firstOf(source, ["scope", "scope_type", "scopeType"], "platform") ??
        "platform",
    ),
    constraints: rbacConstraints(
      firstOf(source, ["constraints", "conditions", "metadata"]),
    ),
  };
};

export const mapRbacCatalogRole = (raw): RbacCatalogRole => {
  const source = raw && typeof raw === "object" ? raw : {};
  const key = String(
    firstOf(source, ["key", "role_key", "roleKey", "name"], "") ?? "",
  );
  const permissions = rbacCollection(source, [
    "permissions",
    "permission_grants",
    "permissionGrants",
    "grants",
  ]);

  return {
    id: firstOf(source, ["id", "role_id", "roleId"]),
    key,
    name: String(firstOf(source, ["name", "label", "title"], key) ?? key),
    description: String(firstOf(source, ["description", "desc"], "") ?? ""),
    isSystem: Boolean(
      firstOf(source, ["is_system", "isSystem", "system"], false),
    ),
    createdAt: firstOf(source, ["created_at", "createdAt"]),
    updatedAt: firstOf(source, ["updated_at", "updatedAt"]),
    permissions: permissions
      .map(mapRbacRolePermission)
      .filter((permission) => permission.code.trim()),
  };
};

export const mapRbacRoleCatalog = (raw): RbacCatalogRole[] => {
  const data = raw && typeof raw === "object" && "data" in raw ? raw.data : raw;
  const items = rbacCollection(data, ["roles", "items", "results", "data"]);

  return items.map(mapRbacCatalogRole).filter((role) => role.key.trim());
};

export const mapRbacRegion = (raw): RbacRegion => {
  const source = raw && typeof raw === "object" ? raw : {};
  const code = String(firstOf(source, ["code", "region_code"], "") ?? "");
  const id = String(firstOf(source, ["id", "region_id"], code) ?? code);

  return {
    id,
    code,
    name: String(firstOf(source, ["name", "label"], code) ?? code),
    isActive: firstOf(source, ["is_active", "isActive"], true) !== false,
    createdAt: firstOf(source, ["created_at", "createdAt"]),
  };
};

export const mapRbacRegionCatalog = (raw): RbacRegion[] => {
  const data = raw && typeof raw === "object" && "data" in raw ? raw.data : raw;
  const items = rbacCollection(data, ["regions", "items", "results", "data"]);

  return items
    .map(mapRbacRegion)
    .filter((region) => region.id.trim() || region.code.trim());
};

const mapStaffAssignment = (raw): StaffAssignment => {
  const source = raw && typeof raw === "object" ? raw : {};
  const roleKey = String(
    firstOf(source, ["role_key", "roleKey", "key"], "") ?? "",
  );
  const roleName = String(
    firstOf(source, ["role_name", "roleName", "name", "role"], roleKey) ??
      roleKey,
  );
  const assignmentId = String(
    firstOf(source, ["assignment_id", "assignmentId", "id"], "") ?? "",
  );

  return {
    assignmentId,
    roleId: String(firstOf(source, ["role_id", "roleId"], "") ?? ""),
    roleKey,
    roleName,
    scope: String(
      firstOf(source, ["scope", "scope_type", "scopeType"], "platform") ??
        "platform",
    ),
    scopeId:
      firstOf(source, ["scope_id", "scopeId"]) === null
        ? null
        : String(firstOf(source, ["scope_id", "scopeId"], "") ?? "") || null,
    expiresAt:
      firstOf(source, ["expires_at", "expiresAt"]) === null
        ? null
        : String(firstOf(source, ["expires_at", "expiresAt"], "") ?? "") ||
          null,
    assignedAt:
      firstOf(source, ["assigned_at", "assignedAt"]) === null
        ? null
        : String(firstOf(source, ["assigned_at", "assignedAt"], "") ?? "") ||
          null,
  };
};

export const mapStaffMember = (raw): StaffMember => {
  const source = raw && typeof raw === "object" ? raw : {};
  const nested =
    source.staff && typeof source.staff === "object" ? source.staff : source;
  const name = String(
    firstOf(nested, ["full_name", "fullName", "name"], "") ?? "",
  );
  const email = String(firstOf(nested, ["email"], "") ?? "");
  const phone = String(
    firstOf(nested, ["phone", "phone_number", "phoneNumber"], "") ?? "",
  );
  const isActive = firstOf(nested, ["is_active", "isActive"], true) !== false;
  const rawStatus = String(firstOf(nested, ["status"], "") ?? "").toLowerCase();
  const status =
    rawStatus === "invited" || rawStatus === "pending"
      ? "invited"
      : isActive
        ? "active"
        : "deactivated";
  const assignments = Array.isArray(nested.assignments)
    ? nested.assignments
        .map(mapStaffAssignment)
        .filter((assignment) => assignment.assignmentId)
    : [];

  return {
    id: String(firstOf(nested, ["id", "user_id", "userId"], "") ?? ""),
    name: name.trim() || email.trim() || phone.trim() || "Unnamed staff",
    email,
    phone,
    isActive,
    status,
    assignments,
  };
};

const toLatraSubmissionType = (value: unknown): LatraSubmissionType => {
  const type = String(value ?? "")
    .trim()
    .toLowerCase();

  if (type === "driver" || type === "vehicle" || type === "trip") return type;

  return type || "unknown";
};

export const mapLatraSubmission = (raw: unknown): LatraSubmission => {
  const source = (raw ?? {}) as Record<string, unknown>;

  return {
    ...source,
    id: (source.id ?? source.submission_id ?? null) as string | number | null,
    submissionType: toLatraSubmissionType(
      source.submission_type ?? source.submissionType ?? source.type,
    ),
    entityId: (source.entity_id ??
      source.entityId ??
      source.ride_id ??
      source.driver_id ??
      source.vehicle_id ??
      null) as string | number | null,
    status: (source.status ?? source.submission_status ?? null) as
      | string
      | null,
    submittedAt: (source.submitted_at ??
      source.submittedAt ??
      source.created_at ??
      null) as string | null,
    completedAt: (source.completed_at ?? source.completedAt ?? null) as
      | string
      | null,
    referenceNumber: (source.reference_number ??
      source.referenceNumber ??
      null) as string | null,
    errorMessage: (source.error_message ?? source.errorMessage ?? null) as
      | string
      | null,
    message: (source.message ?? null) as string | null,
  };
};

const levyNumber = (value: unknown) => {
  const amount = Number(value);

  return Number.isFinite(amount) ? amount : 0;
};

const levyNullableNumber = (value: unknown) => {
  if (value === null || value === undefined || value === "") return null;

  const amount = Number(value);

  return Number.isFinite(amount) ? amount : null;
};

const levyNullableString = (value: unknown) => {
  if (value === null || value === undefined) return null;

  const text = String(value).trim();

  return text || null;
};

export const mapLatraLevyOutstanding = (raw: unknown): LatraLevyOutstanding => {
  const source = (raw ?? {}) as Record<string, unknown>;

  return {
    ...source,
    ridesCount: levyNumber(
      firstOf(
        source,
        ["rides_count", "ridesCount", "total_rides", "totalRides"],
        0,
      ),
    ),
    totalLevyTzs: levyNullableNumber(
      firstOf(
        source,
        [
          "total_levy_tzs",
          "totalLevyTzs",
          "total_levy",
          "totalLevy",
          "levy_tzs",
        ],
        null,
      ),
    ),
    mobileMoneyLevyTzs: levyNullableNumber(
      firstOf(
        source,
        [
          "mobile_money_levy_tzs",
          "mobileMoneyLevyTzs",
          "mobile_money_levy",
          "mobileMoneyLevy",
        ],
        null,
      ),
    ),
    cashLevyTzs: levyNullableNumber(
      firstOf(
        source,
        ["cash_levy_tzs", "cashLevyTzs", "cash_levy", "cashLevy"],
        null,
      ),
    ),
    totalRemittedTzs: levyNullableNumber(
      firstOf(
        source,
        [
          "total_remitted_tzs",
          "totalRemittedTzs",
          "total_remitted",
          "totalRemitted",
        ],
        null,
      ),
    ),
    outstandingLiabilityTzs: levyNullableNumber(
      firstOf(
        source,
        [
          "outstanding_liability_tzs",
          "outstandingLiabilityTzs",
          "outstanding_levy_tzs",
          "outstandingLevyTzs",
          "outstanding_tzs",
          "outstandingTzs",
        ],
        null,
      ),
    ),
    asOfTimestamp: levyNullableString(
      firstOf(
        source,
        [
          "as_of_timestamp",
          "asOfTimestamp",
          "as_of",
          "asOf",
          "updated_at",
          "updatedAt",
        ],
        null,
      ),
    ),
  };
};

export const mapLatraLevyPeriodPoint = (raw: unknown): LatraLevyPeriodPoint => {
  const source = (raw ?? {}) as Record<string, unknown>;
  const period = String(
    firstOf(
      source,
      [
        "period",
        "period_key",
        "periodKey",
        "bucket",
        "month",
        "week",
        "date",
        "year_month",
        "yearMonth",
      ],
      "",
    ) ?? "",
  );

  return {
    ...source,
    period,
    label: String(
      firstOf(
        source,
        ["label", "period_label", "periodLabel", "name"],
        period,
      ) ?? period,
    ),
    startDate: levyNullableString(
      firstOf(
        source,
        ["start_date", "startDate", "period_start", "periodStart", "from"],
        null,
      ),
    ),
    endDate: levyNullableString(
      firstOf(
        source,
        ["end_date", "endDate", "period_end", "periodEnd", "to"],
        null,
      ),
    ),
    ridesCount: levyNumber(
      firstOf(
        source,
        ["rides_count", "ridesCount", "ride_count", "rideCount"],
        0,
      ),
    ),
    totalLevyTzs: levyNullableNumber(
      firstOf(
        source,
        [
          "total_levy_tzs",
          "totalLevyTzs",
          "total_levy",
          "totalLevy",
          "levy_tzs",
        ],
        null,
      ),
    ),
    mobileMoneyLevyTzs: levyNullableNumber(
      firstOf(
        source,
        [
          "mobile_money_levy_tzs",
          "mobileMoneyLevyTzs",
          "mobile_money_levy",
          "mobileMoneyLevy",
        ],
        null,
      ),
    ),
    cashLevyTzs: levyNullableNumber(
      firstOf(
        source,
        ["cash_levy_tzs", "cashLevyTzs", "cash_levy", "cashLevy"],
        null,
      ),
    ),
  };
};

export const mapLatraRemittanceRide = (raw: unknown): LatraRemittanceRide => {
  const source = (raw ?? {}) as Record<string, unknown>;

  return {
    ...source,
    rideId: (firstOf(source, ["ride_id", "rideId", "id"], null) ?? null) as
      | string
      | number
      | null,
    completedAt: levyNullableString(
      firstOf(
        source,
        ["completed_at", "completedAt", "created_at", "createdAt", "ride_date"],
        null,
      ),
    ),
    fareTzs: levyNullableNumber(
      firstOf(
        source,
        ["fare_tzs", "fareTzs", "fare", "total_fare", "totalFare"],
        null,
      ),
    ),
    levyTzs: levyNullableNumber(
      firstOf(
        source,
        ["levy_tzs", "levyTzs", "levy", "levy_amount", "levyAmount"],
        null,
      ),
    ),
    paymentMethod: levyNullableString(
      firstOf(source, ["payment_method", "paymentMethod", "method"], null),
    ),
  };
};

const remittanceRides = (source: Record<string, unknown>) => {
  const rides =
    source.rides ??
    source.items ??
    source.ride_breakdown ??
    source.rideBreakdown ??
    [];

  return Array.isArray(rides) ? rides : [];
};

export const mapLatraRemittance = (raw: unknown): LatraRemittance => {
  const rawSource = (raw ?? {}) as Record<string, unknown>;
  const nested = rawSource.remittance ?? rawSource.batch ?? rawSource;
  const source = (nested && typeof nested === "object" ? nested : {}) as Record<
    string,
    unknown
  >;
  const id = firstOf(
    source,
    ["remittance_id", "remittanceId", "batch_id", "batchId", "id"],
    null,
  );
  const rides = remittanceRides(source);
  const status = String(
    firstOf(
      source,
      ["status", "remittance_status", "remittanceStatus", "state"],
      "unknown",
    ) ?? "unknown",
  )
    .trim()
    .toLowerCase();

  return {
    ...source,
    remittanceId: id === null ? null : String(id),
    reference: levyNullableString(
      firstOf(
        source,
        [
          "reference",
          "batch_reference",
          "batchReference",
          "remittance_reference",
          "remittanceReference",
          "batch_number",
          "batchNumber",
          "reference_number",
          "referenceNumber",
          "code",
        ],
        null,
      ),
    ),
    status: status || "unknown",
    periodStart: levyNullableString(
      firstOf(
        source,
        ["period_start", "periodStart", "start_date", "startDate", "from"],
        null,
      ),
    ),
    periodEnd: levyNullableString(
      firstOf(
        source,
        ["period_end", "periodEnd", "end_date", "endDate", "to"],
        null,
      ),
    ),
    ridesCount: levyNumber(
      firstOf(
        source,
        [
          "rides_count",
          "ridesCount",
          "ride_count",
          "rideCount",
          "total_rides",
          "totalRides",
        ],
        rides.length,
      ),
    ),
    totalLevyTzs: levyNullableNumber(
      firstOf(
        source,
        [
          "total_levy_tzs",
          "totalLevyTzs",
          "total_levy",
          "totalLevy",
          "levy_tzs",
          "levyTzs",
          "amount_tzs",
          "amountTzs",
          "total_amount_tzs",
          "totalAmountTzs",
        ],
        null,
      ),
    ),
    mobileMoneyLevyTzs: levyNullableNumber(
      firstOf(
        source,
        [
          "mobile_money_levy_tzs",
          "mobileMoneyLevyTzs",
          "mobile_money_levy",
          "mobileMoneyLevy",
        ],
        null,
      ),
    ),
    cashLevyTzs: levyNullableNumber(
      firstOf(
        source,
        ["cash_levy_tzs", "cashLevyTzs", "cash_levy", "cashLevy"],
        null,
      ),
    ),
    notes: levyNullableString(
      firstOf(source, ["notes", "note", "description"], null),
    ),
    createdAt: levyNullableString(
      firstOf(
        source,
        ["created_at", "createdAt", "date_created", "dateCreated"],
        null,
      ),
    ),
    updatedAt: levyNullableString(
      firstOf(
        source,
        ["updated_at", "updatedAt", "date_updated", "dateUpdated"],
        null,
      ),
    ),
    paidAt: levyNullableString(
      firstOf(
        source,
        [
          "paid_at",
          "paidAt",
          "payment_date",
          "paymentDate",
          "remitted_at",
          "remittedAt",
        ],
        null,
      ),
    ),
    paymentReference: levyNullableString(
      firstOf(
        source,
        ["payment_reference", "paymentReference", "payment_ref", "paymentRef"],
        null,
      ),
    ),
    paymentMethod: levyNullableString(
      firstOf(source, ["payment_method", "paymentMethod", "method"], null),
    ),
    receiptUrl: levyNullableString(
      firstOf(source, ["receipt_url", "receiptUrl", "receipt"], null),
    ),
    verifiedAt: levyNullableString(
      firstOf(
        source,
        ["verified_at", "verifiedAt", "verification_date", "verificationDate"],
        null,
      ),
    ),
  };
};

export const mapLatraRemittanceDetail = (
  raw: unknown,
): LatraRemittanceDetail => {
  const source = (raw ?? {}) as Record<string, unknown>;
  const nested = source.remittance ?? source.batch ?? source;
  const remittance = mapLatraRemittance(nested);
  const rides = remittanceRides(source);
  const nestedRides =
    nested && typeof nested === "object"
      ? remittanceRides(nested as Record<string, unknown>)
      : [];
  const rideSource = rides.length > 0 ? rides : nestedRides;

  return {
    ...remittance,
    rides: rideSource.map(mapLatraRemittanceRide),
  };
};

const levyQuarterNumber = (value: unknown): number | null => {
  if (value === null || value === undefined || value === "") return null;

  const direct = Number(value);

  if (Number.isFinite(direct) && direct >= 1 && direct <= 4) return direct;

  const match = /q\s*([1-4])/i.exec(String(value));

  return match ? Number(match[1]) : null;
};

const levyBreakdownList = (
  source: Record<string, unknown>,
  keys: string[],
): unknown[] => {
  for (const key of keys) {
    const value = source[key];

    if (Array.isArray(value)) return value;
  }

  const breakdown = source.breakdown;

  if (breakdown && typeof breakdown === "object" && !Array.isArray(breakdown)) {
    const record = breakdown as Record<string, unknown>;

    for (const key of keys) {
      const value = record[key];

      if (Array.isArray(value)) return value;
    }
  }

  return [];
};

/**
 * Maps a levy breakdown row (a month or payment mode) from an unknown API
 * payload. The quarterly endpoints have no declared response model yet, so
 * every field is read through candidate keys and falls back to safe defaults.
 */
export const mapLatraQuarterlyBreakdown = (
  raw: unknown,
): LatraQuarterlyBreakdown => {
  const source = (raw ?? {}) as Record<string, unknown>;
  const key = levyNullableString(
    firstOf(
      source,
      [
        "key",
        "month",
        "mode",
        "payment_method",
        "paymentMethod",
        "period",
        "id",
      ],
      null,
    ),
  );
  const label = levyNullableString(
    firstOf(
      source,
      [
        "label",
        "month_label",
        "monthLabel",
        "mode_label",
        "modeLabel",
        "month",
        "mode",
        "payment_method",
        "paymentMethod",
        "name",
        "period",
      ],
      null,
    ),
  );

  return {
    ...source,
    key,
    label: label ?? key ?? "—",
    ridesCount: levyNumber(
      firstOf(
        source,
        [
          "rides_count",
          "ridesCount",
          "ride_count",
          "rideCount",
          "trip_count",
          "tripCount",
          "trips",
          "count",
        ],
        0,
      ),
    ),
    totalLevyTzs: levyNullableNumber(
      firstOf(
        source,
        [
          "total_levy_tzs",
          "totalLevyTzs",
          "total_levy",
          "totalLevy",
          "levy_tzs",
          "levyTzs",
          "total",
          "amount",
        ],
        null,
      ),
    ),
    mobileMoneyLevyTzs: levyNullableNumber(
      firstOf(
        source,
        [
          "mobile_money_levy_tzs",
          "mobileMoneyLevyTzs",
          "mobile_money_levy",
          "mobileMoneyLevy",
          "mobile_money",
          "mobileMoney",
        ],
        null,
      ),
    ),
    cashLevyTzs: levyNullableNumber(
      firstOf(
        source,
        ["cash_levy_tzs", "cashLevyTzs", "cash_levy", "cashLevy", "cash"],
        null,
      ),
    ),
  };
};

/**
 * Maps a fiscal-quarter levy summary. Missing quarter/fiscal-year metadata is
 * derived from the start date using the Tanzanian July–June fiscal calendar.
 */
export const mapLatraLevyQuarterlySummary = (
  raw: unknown,
): LatraLevyQuarterlySummary => {
  const source = (raw ?? {}) as Record<string, unknown>;
  const startDate = levyNullableString(
    firstOf(
      source,
      [
        "start_date",
        "startDate",
        "quarter_start",
        "quarterStart",
        "period_start",
        "periodStart",
        "from",
        "date_from",
      ],
      null,
    ),
  );
  const endDate = levyNullableString(
    firstOf(
      source,
      [
        "end_date",
        "endDate",
        "quarter_end",
        "quarterEnd",
        "period_end",
        "periodEnd",
        "to",
        "date_to",
      ],
      null,
    ),
  );
  const derivedStart = (() => {
    if (!startDate) return null;

    const dateOnly = /^(\d{4})-(\d{2})-(\d{2})/.exec(startDate);

    if (dateOnly) {
      const date = new Date(
        Number(dateOnly[1]),
        Number(dateOnly[2]) - 1,
        Number(dateOnly[3]),
      );

      return Number.isNaN(date.getTime()) ? null : date;
    }

    const date = new Date(startDate);

    return Number.isNaN(date.getTime()) ? null : date;
  })();
  const derived = derivedStart ? fiscalQuarterForDate(derivedStart) : null;
  const quarter =
    levyQuarterNumber(
      firstOf(
        source,
        ["quarter", "quarter_number", "quarterNumber", "quarter_index", "q"],
        null,
      ),
    ) ??
    derived?.quarter ??
    null;
  const fiscalYear =
    levyNullableString(
      firstOf(
        source,
        ["fiscal_year", "fiscalYear", "financial_year", "financialYear", "fy"],
        null,
      ),
    ) ??
    derived?.fiscalYear ??
    null;
  const quarterLabel =
    levyNullableString(
      firstOf(
        source,
        ["quarter_label", "quarterLabel", "quarter_name", "quarterName"],
        null,
      ),
    ) ??
    (quarter ? `Q${quarter}` : null) ??
    derived?.quarterLabel ??
    null;
  const explicitLabel = levyNullableString(
    firstOf(
      source,
      [
        "label",
        "quarter_label",
        "quarterLabel",
        "name",
        "period_label",
        "periodLabel",
      ],
      null,
    ),
  );

  return {
    ...source,
    quarter,
    quarterLabel,
    fiscalYear,
    label:
      explicitLabel ??
      (quarterLabel && fiscalYear
        ? `${quarterLabel} · FY ${fiscalYear}`
        : (quarterLabel ?? derived?.label ?? null)),
    startDate,
    endDate,
    ridesCount: levyNumber(
      firstOf(
        source,
        [
          "rides_count",
          "ridesCount",
          "ride_count",
          "rideCount",
          "trip_count",
          "tripCount",
          "total_rides",
          "totalRides",
        ],
        0,
      ),
    ),
    totalLevyTzs: levyNullableNumber(
      firstOf(
        source,
        [
          "total_levy_tzs",
          "totalLevyTzs",
          "total_levy",
          "totalLevy",
          "levy_tzs",
          "levyTzs",
          "collected_levy_tzs",
          "collectedLevyTzs",
        ],
        null,
      ),
    ),
    mobileMoneyLevyTzs: levyNullableNumber(
      firstOf(
        source,
        [
          "mobile_money_levy_tzs",
          "mobileMoneyLevyTzs",
          "mobile_money_levy",
          "mobileMoneyLevy",
        ],
        null,
      ),
    ),
    cashLevyTzs: levyNullableNumber(
      firstOf(
        source,
        ["cash_levy_tzs", "cashLevyTzs", "cash_levy", "cashLevy"],
        null,
      ),
    ),
    byMonth: levyBreakdownList(source, [
      "by_month",
      "byMonth",
      "by_months",
      "byMonths",
      "months",
      "monthly",
      "monthly_breakdown",
      "monthlyBreakdown",
      "month_breakdown",
      "monthBreakdown",
    ]).map(mapLatraQuarterlyBreakdown),
    byMode: levyBreakdownList(source, [
      "by_mode",
      "byMode",
      "modes",
      "mode_breakdown",
      "modeBreakdown",
      "by_payment_mode",
      "byPaymentMode",
      "payment_modes",
      "paymentModes",
    ]).map(mapLatraQuarterlyBreakdown),
  };
};

/**
 * Maps the quarterly history payload. The backend may return a bare array or
 * wrap the list in `quarters`, `items`, `results`, `periods` or `data`.
 */
export const mapLatraLevyQuarterlyHistory = (
  raw: unknown,
): LatraLevyQuarterlyHistory => {
  const source =
    raw && typeof raw === "object" && !Array.isArray(raw)
      ? (raw as Record<string, unknown>)
      : {};
  const list = Array.isArray(raw)
    ? raw
    : (([
        source.quarters,
        source.items,
        source.results,
        source.periods,
        source.data,
      ].find((value) => Array.isArray(value)) as unknown[] | undefined) ?? []);
  const quarters = list.map(mapLatraLevyQuarterlySummary);

  return {
    ...source,
    quarters,
    total: levyNumber(
      firstOf(
        source,
        ["total", "count", "total_quarters", "totalQuarters"],
        quarters.length,
      ),
    ),
  };
};
