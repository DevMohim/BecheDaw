import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  Banknote,
  CircleCheckBig,
  ClipboardList,
  Clock,
  Receipt,
  TriangleAlert,
} from "lucide-react";

import { auth } from "@/lib/auth";
import { getAdminTransactions } from "@/lib/apiActions/payment/payment.action";
import AdminTransactionsBrowser, {
  type AdminTransactionFilters,
} from "@/components/dashboard/AdminTransactionsBrowser";
import { RetryButton } from "@/components/shared/RetryButton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Manage Transactions" };

const TRANSACTION_STATUS_FILTERS = [
  "pending",
  "paid",
  "failed",
  "refunded",
] as const;

export type TransactionStatusFilter =
  | (typeof TRANSACTION_STATUS_FILTERS)[number]
  | "";

const TRANSACTION_METHOD_FILTERS = ["stripe", "sslcommerz"] as const;

export type TransactionMethodFilter =
  | (typeof TRANSACTION_METHOD_FILTERS)[number]
  | "";

function firstString(value: string | string[] | undefined) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function formatPrice(value: number) {
  const safe = Number.isFinite(value) ? Math.max(0, value) : 0;
  return `৳${safe.toLocaleString("en-US")}`;
}

export default async function AdminTransactionsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string | string[];
    status?: string | string[];
    method?: string | string[];
    page?: string | string[];
  }>;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  const role = (session?.user as { role?: string | null } | undefined)?.role;

  if (role !== "admin") {
    redirect(role === "seller" ? "/dashboard/seller" : "/dashboard/user");
  }

  const params = await searchParams;
  const query = firstString(params.q).trim().slice(0, 100);
  const rawStatus = firstString(params.status).toLowerCase();
  const statusFilter: TransactionStatusFilter = (
    TRANSACTION_STATUS_FILTERS as readonly string[]
  ).includes(rawStatus)
    ? (rawStatus as TransactionStatusFilter)
    : "";

  const rawMethod = firstString(params.method).toLowerCase();
  const methodFilter: TransactionMethodFilter = (
    TRANSACTION_METHOD_FILTERS as readonly string[]
  ).includes(rawMethod)
    ? (rawMethod as TransactionMethodFilter)
    : "";

  const rawPage = Number(firstString(params.page));
  const page =
    Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;

  const result = await getAdminTransactions({
    q: query || undefined,
    status: statusFilter || undefined,
    method: methodFilter || undefined,
    page,
  });

  if (!result.success && result.code === "UNAUTHORIZED") {
    redirect("/login");
  }

  const initialFilters: AdminTransactionFilters = {
    q: query,
    status: statusFilter,
    method: methodFilter,
  };

  const summary = result.success
    ? result.summary
    : {
        totalTransactions: 0,
        paidTransactions: 0,
        pendingTransactions: 0,
        failedTransactions: 0,
        refundedTransactions: 0,
        collectedAmount: 0,
      };

  const stats = [
    {
      label: "Total Transactions",
      value: summary.totalTransactions.toLocaleString("en-US"),
      hint: `${summary.paidTransactions.toLocaleString("en-US")} paid, ${summary.pendingTransactions.toLocaleString("en-US")} pending`,
      icon: Receipt,
      tone: "bg-[#16A34A]/10 text-[#16A34A]",
    },
    {
      label: "Paid Payments",
      value: summary.paidTransactions.toLocaleString("en-US"),
      hint: `${formatPrice(summary.collectedAmount)} collected`,
      icon: CircleCheckBig,
      tone: "bg-[#16A34A]/10 text-[#16A34A]",
    },
    {
      label: "Pending Payments",
      value: summary.pendingTransactions.toLocaleString("en-US"),
      hint: "Awaiting gateway confirmation",
      icon: Clock,
      tone: "bg-[#F59E0B]/15 text-[#B45309]",
    },
    {
      label: "Collected Amount",
      value: formatPrice(summary.collectedAmount),
      hint: `${summary.paidTransactions.toLocaleString("en-US")} successful ${
        summary.paidTransactions === 1 ? "payment" : "payments"
      }`,
      icon: Banknote,
      tone: "bg-[#16A34A]/10 text-[#16A34A]",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-heading text-2xl font-bold tracking-tight text-[#0F172A]">
              Transactions
            </h1>
            <Badge variant="pending">Admin</Badge>
          </div>
          <p className="mt-1 text-sm text-[#64748B]">
            Track every payment attempt across the marketplace, inspect gateway
            status, and reconcile transactions with their orders.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/dashboard/admin/orders">
            <ClipboardList className="h-4 w-4" />
            View Orders
          </Link>
        </Button>
      </div>

      {!result.success ? (
        <Card>
          <CardContent className="flex flex-col items-center px-6 py-12 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-600">
              <TriangleAlert className="h-7 w-7" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-heading text-lg font-bold text-[#0F172A]">
              Couldn&apos;t load transactions
            </h2>
            <p className="mt-1 max-w-md text-sm text-[#64748B]">
              {result.message}
            </p>
            <RetryButton className="mt-5" />
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map(({ label, value, hint, icon: Icon, tone }) => (
              <Card key={label}>
                <CardContent className="flex items-start justify-between gap-3 pt-5">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#64748B]">
                      {label}
                    </p>
                    <p className="mt-1 font-heading text-2xl font-bold text-[#0F172A] tabular-nums">
                      {value}
                    </p>
                    <p className="mt-1 text-xs text-[#64748B]">{hint}</p>
                  </div>
                  <span
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                      tone,
                    )}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                </CardContent>
              </Card>
            ))}
          </div>

          <AdminTransactionsBrowser
            transactions={result.transactions}
            summary={result.summary}
            total={result.total}
            page={result.page}
            limit={result.limit}
            totalPages={result.totalPages}
            initialFilters={initialFilters}
          />
        </>
      )}
    </div>
  );
}
