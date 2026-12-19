import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { TriangleAlert } from "lucide-react";

import { getMyOrders } from "@/lib/apiActions/order/order.action";
import OrdersBrowser from "@/components/dashboard/OrdersBrowser";
import { RetryButton } from "@/components/shared/RetryButton";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "My Orders",
  description: "Track your BecheDaw purchases and their delivery status.",
};

const ORDER_STATUS_VALUES = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
] as const;

function firstString(value: string | string[] | undefined) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export default async function MyOrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;

  const rawStatus = firstString(params.status).toLowerCase();
  const status = (ORDER_STATUS_VALUES as readonly string[]).includes(rawStatus)
    ? rawStatus
    : "";
  const q = firstString(params.q).trim().slice(0, 100);

  const rawPage = Number(firstString(params.page));
  const page =
    Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;

  const result = await getMyOrders({
    status: status || undefined,
    q: q || undefined,
    page,
  });

  if (!result.success && result.code === "UNAUTHORIZED") {
    redirect("/login");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold tracking-tight text-[#0F172A]">
          My Orders
        </h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Track your purchases and their delivery status.
        </p>
      </div>

      {!result.success ? (
        <Card>
          <CardContent className="flex flex-col items-center px-6 py-14 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-600">
              <TriangleAlert className="h-7 w-7" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-heading text-lg font-bold text-[#0F172A]">
              Couldn&apos;t load your orders
            </h2>
            <p className="mt-1 max-w-md text-sm leading-relaxed text-[#64748B]">
              {result.message}
            </p>
            <RetryButton className="mt-5" />
          </CardContent>
        </Card>
      ) : (
        <OrdersBrowser
          orders={result.orders}
          total={result.total}
          page={result.page}
          totalPages={result.totalPages}
          limit={result.limit}
          initialFilters={{ status, q }}
        />
      )}
    </div>
  );
}
