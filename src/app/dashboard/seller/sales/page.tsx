import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { TriangleAlert } from "lucide-react";

import { auth } from "@/lib/auth";
import { getSellerSales } from "@/lib/apiActions/order/order.action";
import SellerSalesBrowser from "@/components/dashboard/SellerSalesBrowser";
import { RetryButton } from "@/components/shared/RetryButton";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "My Sales",
  description:
    "Track incoming orders, confirm purchases, and update shipping status.",
};

const SELLER_STATUS_FILTERS = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
] as const;

function firstString(value: string | string[] | undefined) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export default async function SellerSalesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user) {
    redirect("/login");
  }

  const user = session.user as typeof session.user & {
    role?: string | null;
    sellerStatus?: string | null;
  };

  if (user.role !== "seller") {
    redirect("/dashboard");
  }

  if (user.sellerStatus !== "approved") {
    redirect("/dashboard/seller");
  }

  const params = await searchParams;

  const rawStatus = firstString(params.status).toLowerCase();
  const status = (SELLER_STATUS_FILTERS as readonly string[]).includes(
    rawStatus,
  )
    ? rawStatus
    : "";

  const rawPage = Number(firstString(params.page));
  const page =
    Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;

  const result = await getSellerSales({
    status: status || undefined,
    page,
  });

  if (!result.success && result.code === "UNAUTHORIZED") {
    redirect("/login");
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-[#0F172A]">
            My Sales
          </h1>
          <Badge variant="default">Approved Seller</Badge>
        </div>
        <p className="mt-1 text-sm text-[#64748B]">
          Track incoming orders, confirm purchases, and update shipping status.
        </p>
      </div>

      {!result.success ? (
        <Card>
          <CardContent className="flex flex-col items-center px-6 py-14 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-600">
              <TriangleAlert className="h-7 w-7" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-heading text-lg font-bold text-[#0F172A]">
              Couldn&apos;t load your sales
            </h2>
            <p className="mt-1 max-w-md text-sm leading-relaxed text-[#64748B]">
              {result.message}
            </p>
            <RetryButton className="mt-5" />
          </CardContent>
        </Card>
      ) : (
        <SellerSalesBrowser
          orders={result.orders}
          summary={result.summary}
          total={result.total}
          page={result.page}
          totalPages={result.totalPages}
          limit={result.limit}
          initialFilters={{ status }}
        />
      )}
    </div>
  );
}
