/**
 * Presentation-friendly domain models for admin and onboarding UI. Backend
 * snake_case payloads are mapped to camelCase, keeping display strings next to
 * machine-readable keys where both are needed.
 */
/** Roles recognized by the admin application. */
export type UserRole = string;

/**
 * Customer/admin-user row used by the customers table.
 * `id` is null when the backend has no identifier yet. `status` and `role` are
 * display labels, while `statusKey` is the lowercase filter value. `joined`
 * and `createdAt` are formatted strings rather than Date objects.
 */
export interface Customer {
  id: string | number | null;
  name: string;
  email: string;
  phone: string;
  orders: number;
  joined: string;
  status: "Active" | "Inactive" | string;
  statusKey: "active" | "inactive" | string;
  role: UserRole | string;
  isDriver: boolean;
  isActive: boolean;
  createdAt: string | null;
}

/**
 * Driver row used by the drivers table.
 * `rides` is the lifetime ride count, `rating` the average score, and
 * `ratingCount` the number of ratings behind it. `status` is the display label
 * and `statusKey` the filter value.
 */
export interface Driver {
  id: string | number | null;
  name: string;
  phone: string;
  email: string;
  profilePhotoUrl?: string | null;
  status: string;
  statusKey: string;
  rides: number;
  totalDrives?: number;
  rating: number;
  ratingCount: number;
  isActive: boolean;
  joined: string;
  verifiedAt: string;
  vehicle?: string | null;
  vehicleMake?: string | null;
  vehicleModel?: string | null;
  vehicleType?: string | null;
  vehicleYear?: string | number | null;
  vehicleColor?: string | null;
  plateNumber?: string | null;
  vehiclePlateVerified?: boolean | null;
}

export interface DriverLatraStatus {
  submitted: boolean | string | null;
  submittedAt: string | null;
  submissionStatus: string | null;
  referenceNumber: string | null;
  errorMessage: string | null;
}

export interface DriverDetails extends Driver {
  profile: Record<string, any>;
  documents: Record<string, any>[];
  vehicles: Record<string, any>[];
  primaryVehicle: Record<string, any> | null;
  driveStats: Record<string, any> | null;
  payoutStats: Record<string, any> | null;
  missingDocuments: unknown[];
  allDocumentsVerified: boolean | null;
  canBeVerified: boolean | null;
  lastActivity: string | null;
  latra: DriverLatraStatus;
}

/**
 * Lightweight authenticated session shown in the admin shell.
 * `initials` feeds the avatar and `roleLabel` is the display name for the
 * backend `role`. `roleVerifiedAt` is an optional timestamp for when the role
 * was last confirmed.
 */
export interface AuthSession {
  id: string | number | null;
  name: string;
  phone: string;
  role: string;
  roleLabel: string;
  initials: string;
  signedInAt: string;
  roleVerifiedAt?: number;
}

/**
 * Raw authenticated user record from the backend (snake_case).
 * `permissions` lists granted permission keys; the index signature preserves
 * additional backend fields not modeled here.
 */
export interface AuthUser {
  id: string | number | null;
  full_name?: string;
  email?: string;
  phone?: string;
  role?: UserRole | string;
  is_admin?: boolean;
  is_super_admin?: boolean;
  permissions?: string[];
  [key: string]: unknown;
}

export interface RideDetailOverview {
  id: string | null;
  displayId: string;
  status: string;
  statusKey: string;
  mode: string;
  modeLabel: string;
  seatsRequested: number;
  isShared: boolean;
  createdAt: string | null;
  createdAtLabel: string;
  requestedAt: string | null;
  requestedAtLabel: string;
}

export interface RideDetailRider {
  id: string | null;
  name: string;
  phone: string;
}

export interface RideDetailDriver {
  id: string | null;
  assignedId: string | null;
  name: string | null;
  phone: string | null;
  isAssigned: boolean;
  vehicleId: string | null;
  vehicleMake: string | null;
  vehicleModel: string | null;
  vehiclePlate: string | null;
  vehicleType: string | null;
}

export interface RideDetailJourney {
  pickupName: string;
  dropoffName: string;
  pickupLat: number | null;
  pickupLng: number | null;
  dropoffLat: number | null;
  dropoffLng: number | null;
  routeId: string | null;
  driverRoutePolyline: string | null;
  driverRouteUpdatedAt: string | null;
}

export interface RideDetailFinancialSummary {
  riderPayableTzs: number | null;
  driverEarningTzs: number | null;
  platformCommissionTzs: number | null;
  platformSubsidyTzs: number | null;
  promoDiscountTzs: number | null;
  latraLevyTzs: number | null;
}

export interface RideDetailPayment {
  method: string;
  status: string;
}

export interface RideDetailPricingBreakdown {
  source: string | null;
  quoteId: string | null;
  rideType: string | null;
  schemaVersion: number | null;
  calculationTimestamp: string | null;
  baseCalculation: {
    vehicleType: string | null;
    fareAmountTzs: number | null;
    platformFeeTzs: number | null;
    driverEarningTzs: number | null;
    segmentDistanceM: number | null;
  } | null;
  financialSummary: RideDetailFinancialSummary | null;
  reconciliation: {
    balanced: boolean | null;
    equation: string | null;
    leftSide: number | null;
    rightSide: number | null;
  } | null;
  promotionsApplied: unknown[];
}

export interface RideDetailTimelineEvent {
  key: string;
  label: string;
  at: string | null;
  atLabel: string;
  state: "complete" | "pending" | "cancelled" | "unavailable";
}

export interface RideDetailTimeline {
  events: RideDetailTimelineEvent[];
  cancelledBy: string | null;
  cancellationReason: string | null;
}

export interface RideDetailCompliance {
  latraSubmitted: boolean | null;
  latraSubmittedAt: string | null;
  latraSubmissionStatus: string | null;
  latraReferenceNumber: string | null;
  latraErrorMessage: string | null;
}

export interface RideDetailTechnical {
  quoteId: string | null;
  parentRideId: string | null;
  shareCode: string | null;
  coRiders: unknown;
  isShared: boolean;
  seatsRequested: number;
  routeId: string | null;
  driverRoutePolyline: string | null;
  driverRouteUpdatedAt: string | null;
}

export interface RideDetail {
  overview: RideDetailOverview;
  rider: RideDetailRider;
  driver: RideDetailDriver;
  journey: RideDetailJourney;
  financial: RideDetailFinancialSummary;
  payment: RideDetailPayment;
  pricingBreakdown: RideDetailPricingBreakdown | null;
  timeline: RideDetailTimeline;
  compliance: RideDetailCompliance;
  technical: RideDetailTechnical;
  raw: Record<string, unknown>;
}
