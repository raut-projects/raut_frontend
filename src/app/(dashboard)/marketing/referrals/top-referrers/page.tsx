"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { QueryError, RefreshIndicator } from "@/components/queryStates";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useTopReferrers } from "@/hooks/useReferrals";
import { displayNumber, formatTzs } from "@/lib/referrals";

export default function TopReferrersPage() {
  const topReferrersQuery = useTopReferrers(10);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="-ml-2 gap-1.5 text-slate-600"
          >
            <Link href="/marketing/referrals">
              <ArrowLeft aria-hidden="true" />
              Back to referrals
            </Link>
          </Button>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            Top referrers
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Referral leaders ranked by total referrals, successful referrals
            and rewards earned.
          </p>
        </div>
        <RefreshIndicator
          isFetching={ topReferrersQuery.isFetching }
          updatedAt={ topReferrersQuery.dataUpdatedAt }
          onRefresh={ () => void topReferrersQuery.refetch() }
        />
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card">
        <div className="border-b border-slate-200 px-4 py-3 sm:px-5">
          <h3 className="text-sm font-semibold text-slate-900">
            Referral leaderboard
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Top 10 referrers across all referral programs.
          </p>
        </div>
        { topReferrersQuery.isError ? (
          <QueryError
            error={ topReferrersQuery.error }
            onRetry={ () => void topReferrersQuery.refetch() }
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Name</TableHead>
                <TableHead>Total referrals</TableHead>
                <TableHead>Successful</TableHead>
                <TableHead>Total earned</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              { topReferrersQuery.isPending ? (
                <TableRow>
                  <TableCell colSpan={ 4 } className="py-8 text-center">
                    Loading top referrers…
                  </TableCell>
                </TableRow>
              ) : topReferrersQuery.data?.length ? (
                topReferrersQuery.data.map((referrer) => (
                  <TableRow key={ referrer.user_id }>
                    <TableCell className="font-medium text-slate-900">
                      { referrer.user_name }
                    </TableCell>
                    <TableCell>
                      { displayNumber(referrer, "referral_count") }
                    </TableCell>
                    <TableCell>
                      { displayNumber(referrer, "successful_count") }
                    </TableCell>
                    <TableCell>
                      { formatTzs(displayNumber(referrer, "total_earned")) }
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={ 4 }
                    className="py-8 text-center text-slate-500"
                  >
                    No referral activity to rank yet.
                  </TableCell>
                </TableRow>
              ) }
            </TableBody>
          </Table>
        ) }
      </section>
    </div>
  );
}
