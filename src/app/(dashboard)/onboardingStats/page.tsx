"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, RefreshCw, Users } from "lucide-react";
import { OnboardingStats } from "@/components/onboardingStats/onboardingStatsCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useOnboardingUsers } from "@/hooks/useOnboarding";
import type { OnboardingCategory, OnboardingUser } from "@/types/onboarding";

const categories: { value: OnboardingCategory; label: string; kind: "Rider" | "Driver" }[] = [
    { value: "riders_otp_only", label: "OTP only", kind: "Rider" },
    { value: "riders_no_ride", label: "No first ride", kind: "Rider" },
    { value: "drivers_no_docs", label: "No documents", kind: "Driver" },
    { value: "drivers_uploading_docs", label: "Uploading documents", kind: "Driver" },
    { value: "drivers_pending_verification", label: "Pending review", kind: "Driver" },
    { value: "drivers_rejected", label: "Rejected", kind: "Driver" },
    { value: "drivers_suspended", label: "Suspended", kind: "Driver" },
];

function userField(user: OnboardingUser, key: string): string | null {
    const value = user[key];
    return typeof value === "string" || typeof value === "number" ? String(value) : null;
}

function formatDate(value: string | null) {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.getTime())
        ? value
        : new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
}

export default function OnboardingPage() {
    const [category, setCategory] = useState<OnboardingCategory>("drivers_pending_verification");
    const [page, setPage] = useState(1);
    const { data, isLoading, isError, isFetching, refetch } = useOnboardingUsers({ category, page, page_size: 50 });
    const users = data?.items ?? [];
    const pagination = data?.pagination;
    const activeCategory = categories.find((item) => item.value === category)!;

    function handleCategoryChange(value: OnboardingCategory) {
        setCategory(value);
        setPage(1);
    }

    return (
        <div className="space-y-6 pb-8">
            <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight text-slate-900">Onboarding</h2>
                    <p className="mt-1 text-sm text-slate-500">Monitor rider activation and driver verification across the platform.</p>
                </div>
            </header>

            <OnboardingStats />

            <section aria-labelledby="users-heading" className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card">
                <div className="border-b border-slate-200/80 px-5 pt-5 sm:px-6">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                            <div className="flex items-center gap-2">
                                <Users className="size-4 text-slate-400" aria-hidden="true" />
                                <h2 id="users-heading" className="text-base font-semibold text-slate-900">Users needing attention</h2>
                            </div>
                            <p className="mt-1 text-sm text-slate-500">Review accounts by their current onboarding stage.</p>
                        </div>
                        <Button type="button" variant="outline" size="sm" onClick={ () => void refetch() } disabled={ isFetching }>
                            <RefreshCw className={ `size-3.5 ${isFetching ? "animate-spin" : ""}` } aria-hidden="true" />
                            { isFetching ? "Refreshing" : "Refresh" }
                        </Button>
                    </div>

                    <div role="group" aria-label="Filter users by onboarding stage" className="scrollbar-hide mt-5 -mb-px flex gap-1 overflow-x-auto pb-0.5">
                        { categories.map((item) => (
                            <button
                                key={ item.value }
                                type="button"
                                aria-pressed={ category === item.value }
                                onClick={ () => handleCategoryChange(item.value) }
                                className={ `shrink-0 border-b-2 px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 ${category === item.value ? "border-brand-300 text-brand-700" : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800"}` }
                            >
                                { item.label }
                            </button>
                        )) }
                    </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 sm:px-6">
                    <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold text-slate-800">{ activeCategory.label }</h3>
                        <Badge variant="secondary" className="rounded-full">{ activeCategory.kind }</Badge>
                    </div>
                    <p className="text-xs text-slate-500">
                        { pagination ? `${pagination.total_items.toLocaleString()} accounts` : "Accounts" }
                        { isFetching && !isLoading ? " · Updating…" : "" }
                    </p>
                </div>

                { isLoading ? (
                    <div className="border-t border-slate-100 px-6 py-16 text-center text-sm text-slate-500" role="status">Loading onboarding users…</div>
                ) : isError ? (
                    <div className="border-t border-slate-100 px-6 py-12 text-center" role="alert">
                        <p className="text-sm font-medium text-rose-800">We couldn’t load this user list.</p>
                        <Button className="mt-3" size="sm" variant="outline" onClick={ () => void refetch() }>Try again</Button>
                    </div>
                ) : users.length === 0 ? (
                    <div className="border-t border-slate-100 px-6 py-16 text-center">
                        <div className="mx-auto flex size-10 items-center justify-center rounded-full bg-slate-100 text-slate-500"><Users className="size-5" aria-hidden="true" /></div>
                        <p className="mt-3 text-sm font-semibold text-slate-800">All clear</p>
                        <p className="mt-1 text-sm text-slate-500">No accounts are currently in this onboarding stage.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto border-t border-slate-100">
                        <table className="w-full min-w-175 text-left text-sm">
                            <thead className="bg-slate-50/60">
                                <tr>
                                    <th scope="col" className="table-th">User</th>
                                    <th scope="col" className="table-th">Phone</th>
                                    <th scope="col" className="table-th">Stage</th>
                                    <th scope="col" className="table-th">Milestone date</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                { users.map((user) => {
                                    const name = userField(user, "full_name");
                                    const phone = userField(user, "phone");
                                    const email = userField(user, "email");
                                    const status = userField(user, "driver_status");
                                    const date = userField(user, "driver_docs_submitted_at") ?? userField(user, "profile_completed_at");
                                    return (
                                        <tr key={ user.id } className="transition-colors hover:bg-slate-50/70">
                                            <td className="table-td">
                                                <p className="font-medium text-slate-900">{ name || "Unnamed account" }</p>
                                                {/* <p className="mt-0.5 max-w-64 truncate font-mono text-xs text-slate-400" title={ user.id }>{ email || `ID ${user.id}` }</p> */}
                                            </td>
                                            <td className="table-td">{ phone || "—" }</td>
                                            <td className="table-td">
                                                <Badge variant={ category === "drivers_rejected" || category === "drivers_suspended" ? "destructive" : category === "drivers_pending_verification" ? "secondary" : "outline" } className="font-medium">
                                                    { status || activeCategory.label }
                                                </Badge>
                                            </td>
                                            <td className="table-td">{ formatDate(date) }</td>
                                        </tr>
                                    );
                                }) }
                            </tbody>
                        </table>
                    </div>
                ) }

                <footer className="flex flex-col gap-3 border-t border-slate-200/80 bg-slate-50/50 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <p className="text-xs text-slate-500">
                        { pagination && pagination.total_items > 0
                            ? `Showing ${(pagination.page - 1) * pagination.page_size + 1}–${Math.min(pagination.page * pagination.page_size, pagination.total_items)} of ${pagination.total_items.toLocaleString()} accounts`
                            : "No accounts to show" }
                    </p>
                    <div className="flex items-center gap-3">
                        <span className="text-xs tabular-nums text-slate-500">Page { pagination?.page ?? 1 } of { Math.max(pagination?.total_pages ?? 0, 1) }</span>
                        <Button type="button" size="sm" variant="outline" disabled={ !pagination?.has_prev || isFetching } onClick={ () => setPage((current) => Math.max(1, current - 1)) }>
                            <ArrowLeft className="size-3.5" aria-hidden="true" /> Previous
                        </Button>
                        <Button type="button" size="sm" variant="outline" disabled={ !pagination?.has_next || isFetching } onClick={ () => setPage((current) => current + 1) }>
                            Next <ArrowRight className="size-3.5" aria-hidden="true" />
                        </Button>
                    </div>
                </footer>
            </section>
        </div>
    );
}
