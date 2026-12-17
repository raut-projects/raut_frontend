export const PERMISSIONS = {
  ANALYTICS_EXPORT: "analytics.export",
  ANALYTICS_READ: "analytics.read",
  DRIVER_SUBMIT_TO_LATRA: "compliance.drivers.submit",
  COMPLIANCE_SUBMIT_TO_LATRA: "compliance.submit",
  COMPLIANCE_TRIPS_EXPORT: "compliance.trips.export",
  COMPLIANCE_TRIPS_READ: "compliance.trips.read",
  COMPLIANCE_VEHICLES_VERIFY: "compliance.vehicles.verify",
  COMPLIANCE_CONFIG: "compliance.config",
  COMPLIANCE_DRIVERS_SUBMIT: "compliance.drivers.submit",
  COMPLIANCE_READ: "compliance.read",
  COMPLIANCE_REPORTS_SUBMIT: "compliance.reports.submit",
  COMPLIANCE_SUBMIT: "compliance.submit",
  COMPLIANCE_TRIPS_SUBMIT: "compliance.trips.submit",
  COMPLIANCE_VEHICLES_SUBMIT: "compliance.vehicles.submit",
  CUSTOMERS_DEACTIVATE: "customers.deactivate",
  CUSTOMERS_DELETE: "customers.delete",
  CUSTOMERS_READ: "customers.read",
  CUSTOMERS_UPDATE: "customers.update",
  DRIVERS_DOCUMENTS_REVIEW: "drivers.documents.review",
  DRIVERS_READ: "drivers.read",
  DRIVERS_SUSPEND: "drivers.suspend",
  DRIVERS_VERIFY: "drivers.verify",
  FINANCE_PAYOUTS_APPROVE: "finance.payouts.approve",
  FINANCE_PAYOUTS_MANAGE: "finance.payouts.manage",
  FINANCE_PAYOUTS_READ: "finance.payouts.read",
  FINANCE_REFUNDS_ISSUE: "finance.refunds.issue",
  FINANCE_TRANSACTIONS_READ: "finance.transactions.read",
  MARKETING_PROMOTIONS_MANAGE: "marketing.promotions.manage",
  MARKETING_PROMOTIONS_READ: "marketing.promotions.read",
  MARKETING_MANAGE: "marketing.manage",
  MARKETING_READ: "marketing.read",
  MARKETING_REFERRALS_MANAGE: "marketing.referrals.manage",
  MARKETING_REFERRALS_READ: "marketing.referrals.read",
  MESSAGING_MANAGE: "messaging.manage",
  MESSAGING_READ: "messaging.read",
  AUDIT_READ: "audit.read",
  PLATFORM_ADMINS_MANAGE: "platform.admins.manage",
  PLATFORM_ADMINS_READ: "platform.admins.read",
  PLATFORM_CONFIG_MANAGE: "platform.config.manage",
  PLATFORM_CONFIG_READ: "platform.config.read",
  PLATFORM_ROLES_MANAGE: "platform.roles.manage",
  PLATFORM_ROLES_READ: "platform.roles.read",
  RIDES_CANCEL: "rides.cancel",
  RIDES_READ: "rides.read",
  RIDES_ROUTES_MANAGE: "rides.routes.manage",
  RIDES_ROUTES_READ: "rides.routes.read",
  SUPPORT_TICKETS_ASSIGN: "support.tickets.assign",
  SUPPORT_TICKETS_MANAGE: "support.tickets.manage",
  SUPPORT_TICKETS_READ: "support.tickets.read",
  SUPPORT_TICKETS_REPLY: "support.tickets.reply",
  SUPPORT_TICKETS_RESOLVE: "support.tickets.resolve",
  SUPPORT_MANAGE: "support.manage",
  SUPPORT_READ: "support.read",
} as const;

export type PermissionCode = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const normalizePath = (value) =>
  String(value ?? "")
    .replace(/\/+$/, "") || "/";

import type { RbacAccessGrant, RbacAccessSnapshot } from "@/types/rbac";

export const hasPermission = (
  access: RbacAccessSnapshot | null | undefined,
  permission: string,
) =>
  Boolean(
    access &&
      Array.isArray(access.permissions) &&
      access.permissions.includes(permission),
  );

export const hasAnyPermission = (
  access: RbacAccessSnapshot | null | undefined,
  permissions: string[],
) => permissions.some((permission) => hasPermission(access, permission));

export const hasAllPermissions = (
  access: RbacAccessSnapshot | null | undefined,
  permissions: string[],
) => permissions.every((permission) => hasPermission(access, permission));

export const getPermissionGrants = (
  access: RbacAccessSnapshot | null | undefined,
  permission: string,
): RbacAccessGrant[] => access?.grantsByCode?.[permission] ?? [];

export const hasEffectivePermission = hasPermission;

export const hasDashboardAccess = (
  access: RbacAccessSnapshot | null | undefined,
) =>
  Boolean(
    access &&
      Array.isArray(access.roles) &&
      access.roles.length > 0 &&
      Array.isArray(access.permissions) &&
      access.permissions.length > 0,
  );
