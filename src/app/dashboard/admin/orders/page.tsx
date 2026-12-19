import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  ArrowLeft,
  Banknote,
  CircleCheckBig,
  ClipboardList,
  TriangleAlert,
  Wallet,
} from "lucide-react";

import { auth } from "@/lib/auth";
import { getAdminOrders } from "@/lib/apiActions/order/order.action";
import AdminOrdersBrowser, {
  type AdminOrderFilters,
} from "@/components/dashboard/AdminOrdersBrowser";
import { RetryButton } from "@/components/shared/RetryButton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Manage Orders" };

const ORDER_STATUS_FILTERS = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
] as const;

export type OrderStatusFilter = (typeof ORDER_STATUS_FILTERS)[number] | "";

const PAYMENT_STATUS_FILTERS = [
  "unpaid",
  "paid",
  "failed",
  "refunded",
] as const;

export type PaymentStatusFilter =
  | (typeof PAYMENT_STATUS_FILTERS)[number]
  | "";

function firstString(value: string | string[] | undefined) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function formatPrice(value: number) {
  const safe = Number.isFinite(value) ? Math.max(0, value) : 0;
  return `৳${safe.toLocaleString("en-US")}`;
}

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string | string[];
    status?: string | string[];
    payment?: string | string[];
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
  const statusFilter: OrderStatusFilter = (
    ORDER_STATUS_FILTERS as readonly string[]
  ).includes(rawStatus)
    ? (rawStatus as OrderStatusFilter)
    : "";

  const rawPayment = firstString(params.payment).toLowerCase();
  const paymentFilter: PaymentStatusFilter = (
    PAYMENT_STATUS_FILTERS as readonly string[]
  ).includes(rawPayment)
    ? (rawPayment as PaymentStatusFilter)
    : "";

  const rawPage = Number(firstString(params.page));
  const page =
    Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;

  const result = await getAdminOrders({
    q: query || undefined,
    status: statusFilter || undefined,
    paymentStatus: paymentFilter || undefined,
    page,
  });

  if (!result.success && result.code === "UNAUTHORIZED") {
    redirect("/login");
  }

  const initialFilters: AdminOrderFilters = {
    q: query,
    status: statusFilter,
    payment: paymentFilter,
  };

  const summary = result.success
    ? result.summary
    : {
        totalOrders: 0,
        pendingOrders: 0,
        confirmedOrders: 0,
        shippedOrders: 0,
        deliveredOrders: 0,
        cancelledOrders: 0,
        refundedOrders: 0,
        paidOrders: 0,
        unpaidOrders: 0,
        platformRevenue: 0,
      };

  const inProgress =
    summary.pendingOrders + summary.confirmedOrders + summary.shippedOrders;
  const exceptions = summary.cancelledOrders + summary.refundedOrders;

  const stats = [
    {
      label: "Total Orders",
      value: summary.totalOrders.toLocaleString("en-US"),
      hint: `${inProgress.toLocaleString("en-US")} in progress`,
      icon: ClipboardList,
      tone: "bg-[#16A34A]/10 text-[#16A34A]",
    },
    {
      label: "Paid Orders",
      value: summary.paidOrders.toLocaleString("en-US"),
      hint: `${summary.unpaidOrders.toLocaleString("en-US")} unpaid`,
      icon: Wallet,
      tone: "bg-[#16A34A]/10 text-[#16A34A]",
    },
    {
      label: "Delivered Orders",
      value: summary.deliveredOrders.toLocaleString("en-US"),
      hint: `${exceptions.toLocaleString("en-US")} cancelled or refunded`,
      icon: CircleCheckBig,
      tone: "bg-[#16A34A]/10 text-[#16A34A]",
    },
    {
      label: "Platform Revenue",
      value: formatPrice(summary.platformRevenue),
      hint: "Paid, non-refunded orders",
      icon: Banknote,
      tone: "bg-[#F59E0B]/15 text-[#B45309]",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-heading text-2xl font-bold tracking-tight text-[#0F172A]">
              Orders
            </h1>
            <Badge variant="pending">Admin</Badge>
          </div>
          <p className="mt-1 text-sm text-[#64748B]">
            Monitor every order across the marketplace, inspect buyer, seller,
            and payment details, and track fulfilment status.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/dashboard/admin">
            <ArrowLeft className="h-4 w-4" />
            Overview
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
              Couldn&apos;t load orders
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

          <AdminOrdersBrowser
            orders={result.orders}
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
