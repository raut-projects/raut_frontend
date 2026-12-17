// Audit log domain model and formatting for the admin audit trail. Defines log
// entries and categories, formats field/value pairs for display, and builds a
// CSV export.

/** Category of platform activity an audit entry belongs to. */
export type AuditCategory =
  | "User"
  | "Driver"
  | "Ride"
  | "Payout"
  | "Promotion"
  | "Settings";

/** How serious an audit event is. */
export type AuditSeverity = "info" | "warning" | "critical";

/** A single audit-trail record. `before`/`after` hold the changed fields. */
export type AuditLogEntry = {
  id: string;
  occurredAt: string;
  actor: string;
  actorEmail: string;
  actorRole: string;
  category: AuditCategory;
  action: string;
  target: string;
  targetId: string;
  summary: string;
  severity: AuditSeverity;
  ipAddress: string;
  userAgent: string;
  before?: Record<string, unknown>;
  after?: Record<string, unknown>;
};

/** All audit categories, in display order. */
export const AUDIT_CATEGORIES: AuditCategory[] = [
  "User",
  "Driver",
  "Ride",
  "Payout",
  "Promotion",
  "Settings",
];

/** All audit severities, in display order. */
export const AUDIT_SEVERITIES: AuditSeverity[] = [
  "info",
  "warning",
  "critical",
];

/** Severity to display label lookup. */
export const AUDIT_SEVERITY_LABELS: Record<AuditSeverity, string> = {
  info: "Info",
  warning: "Warning",
  critical: "Critical",
};

// Field words rendered as uppercase acronyms in labels.
const AUDIT_FIELD_ACRONYMS: Record<string, string> = {
  id: "ID",
  ip: "IP",
  url: "URL",
  sms: "SMS",
  tzs: "TZS",
  duo: "DUO",
};

// Splits camelCase, snake_case and kebab-case field names into words.
const splitAuditFieldWords = (field: string) =>
  String(field ?? "")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

// True for fields whose name ends in "tzs" (a currency amount).
const isAuditCurrencyField = (field: string) => /tzs$/i.test(field);

/**
 * Formats a raw field key as a readable label.
 *
 * Splits camelCase/snake_case/kebab-case into words, uppercases known acronyms,
 * drops a leading "is"/"has" for booleans, and appends "(TZS)" for currency
 * fields.
 */
export function formatAuditFieldName(field: string) {
  const words = splitAuditFieldWords(field);
  const isCurrency = words[words.length - 1]?.toLowerCase() === "tzs";

  if (isCurrency) words.pop();

  if (words.length > 1 && /^(is|has)$/i.test(words[0])) words.shift();

  const label = words
    .map((word) => AUDIT_FIELD_ACRONYMS[word.toLowerCase()] ?? word.toLowerCase())
    .join(" ");
  const sentence = label
    ? label.charAt(0).toUpperCase() + label.slice(1)
    : "Value";

  return isCurrency ? `${sentence} (TZS)` : sentence;
}

// Matches ISO date-time strings (e.g. 2026-11-10T09:42).
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/;

/**
 * Formats an audit value for display.
 *
 * Renders null/empty as "—", booleans as Yes/No, numbers with thousands
 * separators (prefixed "TZS" for currency fields), ISO dates via
 * {@link formatAuditDateTime}, and arrays/objects recursively.
 */
export function formatAuditValue(field: string, value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";

  if (typeof value === "number") {
    if (!Number.isFinite(value)) return String(value);
    const formatted = value.toLocaleString("en-US");
    return isAuditCurrencyField(field) ? `TZS ${formatted}` : formatted;
  }

  if (typeof value === "string") {
    return ISO_DATE_PATTERN.test(value) ? formatAuditDateTime(value) : value;
  }

  if (Array.isArray(value)) {
    if (value.length === 0) return "—";
    return value.map((item) => formatAuditValue(field, item)).join(", ");
  }

  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>);
    if (entries.length === 0) return "—";

    return entries
      .map(
        ([key, nested]) =>
          `${formatAuditFieldName(key)}: ${formatAuditValue(key, nested)}`,
      )
      .join(" · ");
  }

  return String(value);
}

/** A formatted before/after change row for the audit detail view. */
export type AuditChangeRow = {
  key: string;
  label: string;
  value: string;
};

/** Builds display rows (key, label, value) from a before/after change map. */
export function buildAuditChangeRows(
  changes: Record<string, unknown> | undefined,
): AuditChangeRow[] {
  if (!changes) return [];

  return Object.entries(changes).map(([key, value]) => ({
    key,
    label: formatAuditFieldName(key),
    value: formatAuditValue(key, value),
  }));
}

/** True when two audit values differ, comparing by JSON when needed. */
export function auditValuesDiffer(before: unknown, after: unknown) {
  if (Object.is(before, after)) return false;

  try {
    return JSON.stringify(before) !== JSON.stringify(after);
  } catch {
    return true;
  }
}

/** Formats an ISO timestamp in Africa/Dar_es_Salaam; "Unknown date" when invalid. */
export function formatAuditDateTime(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Unknown date";

  return new Intl.DateTimeFormat("en-TZ", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Africa/Dar_es_Salaam",
  }).format(date);
}

/** Returns a YYYY-MM-DD key (Dar es Salaam time) for grouping entries, or "". */
export function auditDateKey(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "Africa/Dar_es_Salaam",
  }).format(date);
}

// Escapes CSV cells; prefixes formula-triggering characters to prevent injection.
const csvEscape = (value: unknown) => {
  let text = value === null || value === undefined ? "" : String(value);

  if (/^[\s]*[=+\-@]/.test(text)) text = `'${text}`;
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

const csvRow = (...cells: unknown[]) => cells.map(csvEscape).join(",");

/** Builds a CRLF CSV string from audit entries, including serialized before/after. */
export function buildAuditLogsCsv(entries: AuditLogEntry[]) {
  return [
    csvRow(
      "Event ID",
      "Occurred at",
      "Administrator",
      "Email",
      "Role",
      "Category",
      "Action",
      "Severity",
      "Target",
      "Target ID",
      "Summary",
      "IP address",
      "User agent",
      "Before",
      "After",
    ),
    ...entries.map((entry) =>
      csvRow(
        entry.id,
        entry.occurredAt,
        entry.actor,
        entry.actorEmail,
        entry.actorRole,
        entry.category,
        entry.action,
        AUDIT_SEVERITY_LABELS[entry.severity],
        entry.target,
        entry.targetId,
        entry.summary,
        entry.ipAddress,
        entry.userAgent,
        entry.before ? JSON.stringify(entry.before) : "",
        entry.after ? JSON.stringify(entry.after) : "",
      ),
    ),
  ].join("\r\n");
}

/** Triggers a browser download of the audit log CSV with a UTF-8 BOM. */
export function downloadAuditLogsCsv(entries: AuditLogEntry[]) {
  const blob = new Blob(["\uFEFF", buildAuditLogsCsv(entries)], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `raut-audit-logs-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}
