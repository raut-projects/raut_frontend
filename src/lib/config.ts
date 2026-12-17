// Runtime configuration derived from environment variables. Normalizes the raw
// NEXT_PUBLIC_* values from ./env into the base URL, WebSocket URL, referral
// link, Maps key and shared API route table, and defines the analytics windows,
// request timeout and role-revalidation constants used across the app.

import {
  API_BASE_URL_RAW,
  REFERRAL_BASE_URL_RAW,
  GOOGLE_MAPS_API_KEY_RAW,
  LIVE_RIDES_WS_URL_RAW,
} from "./env";

// Normalized once so every consumer sees the same trimmed, trailing-slash-free
// base URL.
const rawBaseUrl = API_BASE_URL_RAW;

/**
 * Backend API base URL: the env value trimmed of surrounding whitespace and
 * trailing slashes. Empty string when the variable is unset.
 */
export const API_BASE_URL = rawBaseUrl.trim().replace(/\/+$/, "");

/** True when {@link API_BASE_URL} is set, i.e. the app can reach the backend. */
export const isApiConfigured = Boolean(API_BASE_URL);

/** Trimmed Google Maps JavaScript API key (empty when unset). */
export const GOOGLE_MAPS_API_KEY = GOOGLE_MAPS_API_KEY_RAW.trim();
/** True when a Google Maps API key is configured. */
export const hasGoogleMapsKey = Boolean(GOOGLE_MAPS_API_KEY);

/**
 * WebSocket URL for live rides.
 *
 * Uses NEXT_PUBLIC_LIVE_RIDES_WS_URL when set; otherwise derives it from
 * {@link API_BASE_URL} by swapping the leading `http` for `ws`. Empty when
 * neither is available.
 */
export const LIVE_RIDES_WS_URL = (() => {
  if (LIVE_RIDES_WS_URL_RAW.trim()) return LIVE_RIDES_WS_URL_RAW.trim();
  if (!API_BASE_URL) return "";
  return API_BASE_URL.replace(/^http/, "ws");
})();

export const DASHBOARD_WS_URL = (() => {
  const raw = (process.env.NEXT_PUBLIC_DASHBOARD_WS_URL ?? "").trim();
  if (raw) return raw;
  if (!API_BASE_URL) return "";
  return `${API_BASE_URL.replace(/^http/, "ws").replace(/\/+$/, "")}/ws/admin/dashboard`;
})();

export const DASHBOARD_USE_MOCK_DATA =
  process.env.NEXT_PUBLIC_USE_MOCK_DASHBOARD !== "false";

/**
 * Base URL for referral sign-up links, defaulting to https://raut.app/signup
 * when unset. Trailing slashes are stripped.
 */
export const REFERRAL_BASE_URL = (
  REFERRAL_BASE_URL_RAW.trim() || "https://raut.app/signup"
).replace(/\/+$/, "");

/**
 * Central API route table, grouped by feature area. Static paths are strings;
 * parameterized paths are functions whose arguments are URL-encoded.
 */
export const API_ROUTES = {
  login: "/auth/login",
  refresh: "/auth/refresh",
  me: "/auth/me",
  myPermissions: "/me/permissions",
  rbacPermissions: "/rbac/permissions",
  rbacRoles: "/rbac/roles",
  rbacRole: (roleId: string) => `/rbac/roles/${encodeURIComponent(roleId)}`,
  rbacRegions: "/rbac/regions",
  staff: "/staff",
  staffInvitations: "/staff/invitations",
  staffInvitationVerify: "/staff/invitations/verify",
  staffInvitationAccept: "/staff/invitations/accept",
  staffInvitationPhoneCode: "/staff/invitations/phone-code",
  staffInvitationCancel: (invitationId: string) =>
    `/staff/invitations/${encodeURIComponent(invitationId)}/cancel`,
  staffInvitationResend: (invitationId: string) =>
    `/staff/invitations/${encodeURIComponent(invitationId)}/resend`,
  staffRoles: (userId: string) => `/staff/${encodeURIComponent(userId)}/roles`,
  staffRole: (userId: string, assignmentId: string) =>
    `/staff/${encodeURIComponent(userId)}/roles/${encodeURIComponent(assignmentId)}`,
  staffDeactivate: (userId: string) =>
    `/staff/${encodeURIComponent(userId)}/deactivate`,
  confirmResetPassword: "/auth/password/reset/confirm",
  resetPassword: "/auth/password/reset",
  passwordUpdate: "/auth/password/update",
  notifications: "/notifications/",
  promote: "/admin/promote",
  users: "/admin/users",
  userDetail: (userId: string) => `/admin/users/${encodeURIComponent(userId)}`,
  drivers: "/admin/drivers",
  driverDetail: (driverId: string) =>
    `/admin/drivers/${encodeURIComponent(driverId)}`,
  driverLicence: (driverId: string) =>
    `/admin/drivers/${encodeURIComponent(driverId)}/licence`,
  vehicleChassisNumber: (vehicleId: string) =>
    `/admin/vehicles/${encodeURIComponent(vehicleId)}/chassis-number`,
  latraSubmitVehicle: (vehicleId: string) =>
    `/latra/submit/vehicle/${encodeURIComponent(vehicleId)}`,
  latraSubmitDriver: (driverId: string) =>
    `/latra/submit/driver/${encodeURIComponent(driverId)}`,
  latraSubmitTrip: (rideId: string) =>
    `/latra/submit/trip/${encodeURIComponent(rideId)}`,
  auditLogs: "/audit-logs",
  latraSubmissions: "/latra/submissions",
  latraSubmissionStats: "/latra/submissions/stats",
  latraLevyOutstanding: "/latra/levy/outstanding",
  latraLevyByPeriod: "/latra/levy/by-period",
  latraLevyQuarterlyCurrent: "/latra/levy/quarterly/current",
  latraLevyQuarterlyHistory: "/latra/levy/quarterly/history",
  latraLevyRemittance: "/latra/levy/remittance",
  latraLevyRemittances: "/latra/levy/remittances",
  latraLevyRemittanceDetail: (remittanceId: string) =>
    `/latra/levy/remittances/${encodeURIComponent(remittanceId)}`,
  latraLevyRemittancePay: (remittanceId: string) =>
    `/latra/levy/remittances/${encodeURIComponent(remittanceId)}/pay`,
  latraLevyRemittanceVerify: (remittanceId: string) =>
    `/latra/levy/remittances/${encodeURIComponent(remittanceId)}/verify`,
  rides: "/admin/rides",
  rideDetail: (rideId: string) => `/admin/rides/${encodeURIComponent(rideId)}`,

  // live ride APIs
  liveRides: "/admin/rides/live",
  liveRideDetail: (rideId: string) =>
    `/admin/rides/${encodeURIComponent(rideId)}/detail`,
  liveRideCancel: (rideId: string) =>
    `/admin/rides/${encodeURIComponent(rideId)}/cancel`,
  liveRideFlag: (rideId: string) =>
    `/admin/rides/${encodeURIComponent(rideId)}/flag`,
  liveRideNote: (rideId: string) =>
    `/admin/rides/${encodeURIComponent(rideId)}/note`,
  liveRideContact: (rideId: string) =>
    `/admin/rides/${encodeURIComponent(rideId)}/contact`,
  liveRideHistory: (rideId: string) =>
    `/admin/rides/${encodeURIComponent(rideId)}/history`,
  liveRideOverrideFare: (rideId: string) =>
    `/admin/rides/${encodeURIComponent(rideId)}/override-fare`,
  liveRideEscalate: (rideId: string) =>
    `/admin/rides/${encodeURIComponent(rideId)}/escalate`,

  // ride API endpoints
  rideDispute: (rideId: string) =>
    `/admin/rides/${encodeURIComponent(rideId)}/dispute`,
  rideResolveDispute: (rideId: string) =>
    `/admin/rides/${encodeURIComponent(rideId)}/resolve-dispute`,
  rideRefund: (rideId: string) =>
    `/admin/rides/${encodeURIComponent(rideId)}/refund`,
  routes: "/admin/routes",
  routeDetail: (routeId: string) =>
    `/admin/routes/${encodeURIComponent(routeId)}`,
  documents: "/admin/documents",
  transactions: "/admin/transactions",
  transactionDetail: (transactionId: string) =>
    `/admin/transactions/${encodeURIComponent(transactionId)}`,
  payouts: "/admin/payouts",
  payoutDetail: (payoutId: string) =>
    `/admin/payouts/${encodeURIComponent(payoutId)}`,
  analyticsOverview: "/admin/analytics/overview",
  analyticsRevenue: "/admin/analytics/revenue",
  analyticsDrivers: "/admin/analytics/drivers",
  analyticsRides: "/admin/analytics/rides",
  analyticsPeakHours: "/admin/analytics/peak-hours",
  dashboardStats: "/admin/dashboard/stats",
  dashboardAlerts: "/admin/dashboard/alerts",
  analyticsRevenueHourly: "/admin/analytics/revenue/hourly",
  healthServices: "/admin/health/services",

  // System configuration endpoints (flat config registry).
  configs: "/admin/configs",
  config: (configKey: string) =>
    `/admin/configs/${encodeURIComponent(configKey)}`,
  configHistory: (configKey: string) =>
    `/admin/configs/${encodeURIComponent(configKey)}/history`,

  // Support Tickets Endpoints (Support Admin API). All ticket routes live under
  // the queue collection; mutations carry the ticket `version`.
  supportTickets: "/support/tickets/queue",
  supportAgents: "/support/agents",
  supportTicket: (ticketId: string) =>
    `/support/tickets/queue/${encodeURIComponent(ticketId)}`,
  supportTicketContext: (ticketId: string) =>
    `/support/tickets/queue/${encodeURIComponent(ticketId)}/context`,
  supportTicketMessages: (ticketId: string) =>
    `/support/tickets/queue/${encodeURIComponent(ticketId)}/messages`,
  supportTicketAssignment: (ticketId: string) =>
    `/support/tickets/queue/${encodeURIComponent(ticketId)}/assignment`,
  supportTicketAssignToMe: (ticketId: string) =>
    `/support/tickets/queue/${encodeURIComponent(ticketId)}/assign-to-me`,
  supportTicketStatus: (ticketId: string) =>
    `/support/tickets/queue/${encodeURIComponent(ticketId)}/status`,
  supportTicketPriority: (ticketId: string) =>
    `/support/tickets/queue/${encodeURIComponent(ticketId)}/priority`,
  supportTicketEscalate: (ticketId: string) =>
    `/support/tickets/queue/${encodeURIComponent(ticketId)}/escalate`,

  // Marketing and Referral Endpoints
  marketingPromotions: "/promotions/",
  marketingPromotion: (promotionId: string) =>
    `/promotions/${encodeURIComponent(promotionId)}`,
  marketingPromotionActivate: (promotionId: string) =>
    `/promotions/${encodeURIComponent(promotionId)}/activate`,
  marketingPromotionDeactivate: (promotionId: string) =>
    `/promotions/${encodeURIComponent(promotionId)}/deactivate`,
  referralPrograms: "/referrals/programs",
  referralProgram: (programId: string) =>
    `/referrals/programs/${encodeURIComponent(programId)}`,
  referralProgramEnroll: (programId: string) =>
    `/referrals/programs/${encodeURIComponent(programId)}/enroll`,
  referralProgramBulkEnroll: (programId: string) =>
    `/referrals/programs/${encodeURIComponent(programId)}/enroll/bulk`,
  referralProgramUserEnrollment: (programId: string, userId: string) =>
    `/referrals/programs/${encodeURIComponent(programId)}/enroll/${encodeURIComponent(userId)}`,
  referralUsers: "/referrals/users",
  referralUser: (userId: string) =>
    `/referrals/users/${encodeURIComponent(userId)}`,
  referralRelationships: "/referrals/relationships",
  referralStats: "/referrals/stats",
  referralTopReferrers: "/referrals/top-referrers",
  referralPendingPayments: "/referrals/payments/pending",
  referralPaymentPay: (paymentId: string) =>
    `/referrals/payments/${encodeURIComponent(paymentId)}/pay`,
  myReferralCode: "/referrals/my-code",
  processReferral: "/referrals/process",

  onboardingStats: "/admin/analytics/onboarding/stats",
  onboardingUsers: "/admin/analytics/onboarding/users",

  // bando
  bando: "/bando/admin/plans",
  bandoPlan: (planId: string) =>
    `/bando/admin/plans/${encodeURIComponent(planId)}`,

  // messaging
  messagingCatalog: "/messaging/catalog",
  messagingOverview: "/messaging/overview",
  messagingTemplates: "/messaging/templates",
  messagingTemplate: (key: string) =>
    `/messaging/templates/${encodeURIComponent(key)}`,
  messagingTemplatePreview: (key: string) =>
    `/messaging/templates/${encodeURIComponent(key)}/preview`,
  messagingTemplateTest: (key: string) =>
    `/messaging/templates/${encodeURIComponent(key)}/test`,
  messagingAutomations: "/messaging/automations",
  messagingAutomation: (id: string) =>
    `/messaging/automations/${encodeURIComponent(id)}`,
  messagingAutomationAudience: (id: string) =>
    `/messaging/automations/${encodeURIComponent(id)}/audience`,
  messagingCampaigns: "/messaging/campaigns",
  messagingCampaign: (id: string) =>
    `/messaging/campaigns/${encodeURIComponent(id)}`,
  messagingCampaignCancel: (id: string) =>
    `/messaging/campaigns/${encodeURIComponent(id)}/cancel`,
  messagingAudienceCount: "/messaging/campaigns/audience-count",
  messagingSends: "/messaging/sends",
  messagingSettings: "/messaging/settings",
  notificationsSend: "/notifications/send",
  emailTemplates: "/email-templates",
  emailTemplate: (key: string) => `/email-templates/${encodeURIComponent(key)}`,
  emailTemplatePreview: (key: string) =>
    `/email-templates/${encodeURIComponent(key)}/preview`,
};

/**
 * Number of days covered by each analytics window. `day|week|month` is sent as
 * the `period` parameter; the peak-hours endpoint uses the day count as
 * `days_back`.
 */
// Analytics windows. `day|week|month` is sent as `period` to the analytics
// endpoints, while peak hours uses the number of days as `days_back`.
export const PERIOD_DAYS: Record<"day" | "week" | "month", number> = {
  day: 1,
  week: 7,
  month: 30,
};

/** Field name carrying the refresh token in auth request and response bodies. */
export const REFRESH_TOKEN_FIELD = "refresh_token";

/** Default API request timeout in milliseconds (15 seconds). */
export const REQUEST_TIMEOUT_MS = 15000;