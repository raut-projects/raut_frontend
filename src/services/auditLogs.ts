import { API_ROUTES } from "../lib/config";
import type { AuditLogEntry } from "../lib/auditLogs";
import { apiGet } from "./api";

export type AuditLogFilters = {
  search?: string;
  category?: string;
  severity?: string;
  fromDate?: string;
  toDate?: string;
};

const EXPORT_PAGE_SIZE = 200;
const EXPORT_MAX_PAGES = 50;

const toParams = (filters: AuditLogFilters) => ({
  q: filters.search?.trim() || undefined,
  category: filters.category && filters.category !== "all" ? filters.category : undefined,
  severity: filters.severity && filters.severity !== "all" ? filters.severity : undefined,
  from: filters.fromDate || undefined,
  to: filters.toDate || undefined,
});

const mapAuditEntry = (raw: Record<string, any>): AuditLogEntry => ({
  id: String(raw.id),
  occurredAt: String(raw.occurred_at ?? raw.occurredAt ?? ""),
  actor: String(raw.actor ?? "System"),
  actorEmail: String(raw.actor_email ?? ""),
  actorRole: String(raw.actor_role ?? ""),
  category: raw.category,
  action: String(raw.action ?? ""),
  target: String(raw.target ?? ""),
  targetId: String(raw.target_id ?? ""),
  summary: String(raw.summary ?? ""),
  severity: raw.severity,
  ipAddress: String(raw.ip_address ?? ""),
  userAgent: String(raw.user_agent ?? ""),
  before: raw.before ?? {},
  after: raw.after ?? {},
});

export async function listAuditLogs(
  filters: AuditLogFilters,
  page: number,
  pageSize: number,
  signal?: AbortSignal,
) {
  const data = await apiGet(API_ROUTES.auditLogs, {
    params: { ...toParams(filters), page, page_size: pageSize },
    signal,
  });

  return {
    items: ((data?.items ?? []) as Record<string, any>[]).map(mapAuditEntry),
    total: Number(data?.total ?? 0),
  };
}

export async function getAuditLogSummary(
  filters: AuditLogFilters,
  signal?: AbortSignal,
) {
  const data = await apiGet(`${API_ROUTES.auditLogs}/summary`, {
    params: toParams(filters),
    signal,
  });

  return {
    recordedEvents: Number(data?.recorded_events ?? 0),
    needsAttention: Number(data?.needs_attention ?? 0),
    criticalEvents: Number(data?.critical_events ?? 0),
    administrators: Number(data?.administrators ?? 0),
  };
}

export async function listAllAuditLogs(filters: AuditLogFilters) {
  const entries: AuditLogEntry[] = [];
  let total = Infinity;

  for (let page = 1; page <= EXPORT_MAX_PAGES && entries.length < total; page += 1) {
    const result = await listAuditLogs(filters, page, EXPORT_PAGE_SIZE);
    total = result.total;
    if (result.items.length === 0) break;
    entries.push(...result.items);
  }

  return entries;
}
