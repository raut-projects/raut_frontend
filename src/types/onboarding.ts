export interface OnboardingRiderStats {
  otp_only_total: number;
  otp_only_last_7_days: number;
  otp_only_last_24_hours: number;

  profile_complete_no_ride_total: number;
  profile_complete_no_ride_last_7_days: number;
  profile_complete_no_ride_last_24_hours: number;

  first_ride_total: number;
  first_ride_last_7_days: number;
  first_ride_last_24_hours: number;

  active_last_7_days: number;
  active_last_24_hours: number;
}

export interface OnboardingDriverStats {
  registration_started_no_docs_total: number;
  registration_started_no_docs_last_7_days: number;

  uploading_docs_total: number;
  uploading_docs_last_7_days: number;

  pending_verification_total: number;
  pending_verification_over_48h: number;
  pending_verification_over_7_days: number;

  verified_total: number;
  verified_last_7_days: number;
  verified_last_24_hours: number;

  rejected_total: number;
  rejected_last_7_days: number;

  suspended_total: number;
}

export interface OnboardingSummary {
  total_register_user: number;
  riders_total: number;
  drivers_total: number;
}

export interface OnboardingStatsResponse {
  riders: OnboardingRiderStats;
  drivers: OnboardingDriverStats;
  summary: OnboardingSummary;
}

export type OnboardingCategory =
  | "riders_otp_only"
  | "riders_no_ride"
  | "drivers_no_docs"
  | "drivers_uploading_docs"
  | "drivers_pending_verification"
  | "drivers_rejected"
  | "drivers_suspended";

export interface OnboardingUser {
  id: string;
  [key: string]: unknown;
}

export interface OnboardingPagination {
  page: number;
  page_size: number;
  total_items: number;
  total_pages: number;
  has_next: boolean;
  has_prev: boolean;
}

export interface OnboardingUsersResponse {
  items: OnboardingUser[];
  pagination: OnboardingPagination;
}
