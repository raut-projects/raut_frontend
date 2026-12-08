"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CarFront, UserRound, Wallet } from "lucide-react";
import SidePanel from "./SidePanel";
import { QueryError } from "./queryStates";
import { CustomerDetails } from "./viewCustomerPanel";
import { PayoutDetails } from "./viewPayoutPanel";
import { Button } from "./ui/button";
import { Skeleton } from "./ui/skeleton";
import { useCustomerDetail } from "@/hooks/useCustomers";
import { usePayoutDetail } from "@/hooks/usePayouts";
import { useTransactionDetail } from "@/hooks/useTransactions";

const MISSING_ID = "00000000-0000-0000-0000-000000000000";

const labelClass = "mb-1.5 block text-xs font-semibold text-slate-600";
const valueClass =
  "block rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700";

const statusStyles = {
  Pending: "bg-amber-50 text-amber-700 ring-amber-600/20",
  Processing: "bg-brand-50 text-brand-700 ring-brand-600/20",
  Completed: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  Failed: "bg-rose-50 text-rose-700 ring-rose-600/20",
  Cancelled: "bg-slate-100 text-slate-600 ring-slate-500/20",
  Refunded: "bg-slate-100 text-slate-600 ring-slate-500/20",
  Reversed: "bg-rose-50 text-rose-700 ring-rose-600/20",
};

const statusDots = {
  Pending: "bg-amber-500",
  Processing: "bg-brand-500",
  Completed: "bg-emerald-500",
  Failed: "bg-rose-500",
  Cancelled: "bg-slate-400",
  Refunded: "bg-slate-400",
  Reversed: "bg-rose-500",
};

const isUsableId = (value) => {
  const id = String(value ?? "").trim().toLowerCase();
  return id !== "" && id !== "null" && id !== "undefined" && id !== MISSING_ID;
};

function PanelSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-3 w-16 bg-slate-200" />
          <Skeleton className="h-8 w-40 bg-slate-200" />
          <Skeleton className="h-3 w-28 bg-slate-200" />
        </div>
        <Skeleton className="h-6 w-24 rounded-full bg-slate-200" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="space-y-2">
            <Skeleton className="h-3 w-20 bg-slate-200" />
            <Skeleton className="h-9 w-full bg-slate-200" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ViewTransactionPanel({
  open,
  onClose,
  transactionId,
}: {
  open: boolean;
  onClose: () => void;
  transactionId?: string | null;
}) {
  const router = useRouter();
  const [view, setView] = useState<"transaction" | "user" | "payout">(
    "transaction",
  );

  const handleClose = () => {
    setView("transaction");
    onClose();
  };

  const transactionQuery = useTransactionDetail(open ? transactionId : null);
  const transaction = transactionQuery.data;
  const userId =
    view === "user" && isUsableId(transaction?.userId)
      ? String(transaction.userId)
      : null;
  const payoutId =
    view === "payout" && isUsableId(transaction?.payoutId)
      ? String(transaction.payoutId)
      : null;
  const customerQuery = useCustomerDetail(userId);
  const payoutQuery = usePayoutDetail(payoutId);

  const goToTransaction = () => setView("transaction");

  const title =
    view === "user"
      ? "Customer details"
      : view === "payout"
        ? "Payout details"
        : "Transaction details";
  const description =
    view === "user"
      ? customerQuery.data?.name ?? "View customer information"
      : view === "payout"
        ? payoutQuery.data?.driverName ?? "View payout information"
        : transaction?.reference ?? "View transaction information";

  const closeButton = (
    <button
      type="button"
      onClick={handleClose}
      className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
    >
      Close
    </button>
  );

  const backButton = (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={goToTransaction}
      className="border-slate-200 bg-white text-slate-700"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      Back to transaction
    </Button>
  );

  const renderTransaction = () => {
    if (!transactionId) {
      return (
        <p className="py-10 text-center text-sm text-slate-500">
          Transaction details are unavailable.
        </p>
      );
    }
    if (transactionQuery.isPending) return <PanelSkeleton />;
    if (transactionQuery.isError) {
      return (
        <QueryError
          error={transactionQuery.error}
          onRetry={transactionQuery.refetch}
        />
      );
    }
    if (!transaction) {
      return (
        <p className="py-10 text-center text-sm text-slate-500">
          Transaction details are unavailable.
        </p>
      );
    }

    const hasUser = isUsableId(transaction.userId);
    const hasRide = isUsableId(transaction.rideId);
    const hasPayout = isUsableId(transaction.payoutId);

    return (
      <div className="space-y-6">
        <section className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-slate-500">Amount</p>
            <p className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              {transaction.amountLabel}
            </p>
            <p className="mt-1 text-sm text-slate-500">{transaction.reference}</p>
          </div>
          <span
            className={`badge shrink-0 ring-1 ring-inset ${
              statusStyles[transaction.status] ?? statusStyles.Pending
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                statusDots[transaction.status] ?? statusDots.Pending
              }`}
              aria-hidden="true"
            />
            {transaction.status}
          </span>
        </section>

        <section className="space-y-4">
          <h3 className="text-sm font-semibold text-slate-900">Transaction</h3>
          <div className="grid grid-cols-2 gap-4">
            <label className="block">
              <span className={labelClass}>Reference</span>
              <div className={valueClass}>{transaction.reference}</div>
            </label>
            <label className="block">
              <span className={labelClass}>Type</span>
              <div className={valueClass}>{transaction.type || "—"}</div>
            </label>
            <label className="block">
              <span className={labelClass}>Created</span>
              <div className={valueClass}>{transaction.createdAt}</div>
            </label>
            <label className="block">
              <span className={labelClass}>Completed</span>
              <div className={valueClass}>{transaction.completedAt}</div>
            </label>
            <label className="block">
              <span className={labelClass}>External reference</span>
              <div className={valueClass}>{transaction.externalRef ?? "—"}</div>
            </label>
            {/* <label className="block">
              <span className={labelClass}>Transaction ID</span>
              <div className={valueClass}>{transaction.id ?? "—"}</div>
            </label> */}
          </div>
        </section>

        <section className="space-y-4">
          <h3 className="text-sm font-semibold text-slate-900">Related records</h3>
          <div className="grid grid-cols-2 gap-4">
            <label className="block">
              <span className={labelClass}>User</span>
              <div className={valueClass}>{transaction.userName || "—"}</div>
            </label>
            <label className="block">
              <span className={labelClass}>Phone</span>
              <div className={valueClass}>{transaction.userPhone || "—"}</div>
            </label>
          </div>

          <div className="flex flex-wrap gap-2">
            {hasUser && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setView("user")}
                className="border-slate-200 bg-white text-slate-700"
              >
                <UserRound className="h-4 w-4" aria-hidden="true" />
                View user
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            )}
            {hasRide && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  handleClose();
                  router.push(`/rides/${encodeURIComponent(transaction.rideId)}`);
                }}
                className="border-slate-200 bg-white text-slate-700"
              >
                <CarFront className="h-4 w-4" aria-hidden="true" />
                View ride
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            )}
            {hasPayout && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setView("payout")}
                className="border-slate-200 bg-white text-slate-700"
              >
                <Wallet className="h-4 w-4" aria-hidden="true" />
                View payout
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            )}
          </div>
        </section>
      </div>
    );
  };

  const renderCustomer = () => {
    if (!userId) {
      return (
        <p className="py-10 text-center text-sm text-slate-500">
          No user is linked to this transaction.
        </p>
      );
    }
    if (customerQuery.isPending) return <PanelSkeleton />;
    if (customerQuery.isError) {
      return (
        <QueryError
          error={customerQuery.error}
          onRetry={customerQuery.refetch}
        />
      );
    }

    return <CustomerDetails customer={customerQuery.data} />;
  };

  const renderPayout = () => {
    if (!payoutId) {
      return (
        <p className="py-10 text-center text-sm text-slate-500">
          No payout is linked to this transaction.
        </p>
      );
    }
    if (payoutQuery.isPending) return <PanelSkeleton />;
    if (payoutQuery.isError) {
      return (
        <QueryError error={payoutQuery.error} onRetry={payoutQuery.refetch} />
      );
    }

    return <PayoutDetails payout={payoutQuery.data} />;
  };

  return (
    <SidePanel
      open={open}
      onClose={handleClose}
      title={title}
      description={description}
      wide={view !== "user"}
      footer={
        view === "transaction" ? (
          closeButton
        ) : (
          <div className="flex items-center gap-3">
            {backButton}
            {closeButton}
          </div>
        )
      }
    >
      {view === "transaction" && renderTransaction()}
      {view === "user" && renderCustomer()}
      {view === "payout" && renderPayout()}
    </SidePanel>
  );
}
