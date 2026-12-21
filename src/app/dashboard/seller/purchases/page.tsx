import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Bookmark, TriangleAlert } from "lucide-react";

import { auth } from "@/lib/auth";
import { getMyOrders } from "@/lib/apiActions/order/order.action";
import { RetryButton } from "@/components/shared/RetryButton";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "My Purchases" };

export const dynamic = "force-dynamic";

export default async function DashboardSellerPurchasesPage() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user) {
    redirect("/login");
  }

  const user = session.user as typeof session.user & {
    role?: string | null;
    sellerStatus?: string | null;
  };

  if (user.role !== "seller" || user.sellerStatus !== "approved") {
    redirect("/dashboard/seller");
  }

  const result = await getMyOrders({ page: 1, limit: 20 });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-[#0F172A]">
            My Purchases
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Orders you have placed as a customer.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/dashboard/user/orders">
            <Bookmark className="h-4 w-4" />
            View all as buyer
          </Link>
        </Button>
      </div>

      {!result.success ? (
        <Card>
          <CardContent>
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-600">
              <TriangleAlert className="h-7 w-7" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-heading text-lg font-bold text-[#0F172A]">
              Couldn&apos;t load your purchases
            </h2>
            <p className="mt-1 max-w-md text-sm text-[#64748B]">
              We couldn&apos;t reach the order service. Make sure the API server
              is running, then try again.
            </p>
            <RetryButton className="mt-5" />
          </CardContent>
        </Card>
      ) : result.orders.length === 0 ? (
        <Card>
          <CardContent>
            <Bookmark
              className="h-10 w-10 text-[#94A3B8]"
              aria-hidden="true"
            />
            <h2 className="mt-3 font-heading text-lg font-bold text-[#0F172A]">
              No purchases yet
            </h2>
            <p className="mt-1 max-w-md text-sm text-[#64748B]">
              Items you buy as a customer will appear here.
            </p>
            <Button asChild className="mt-5">
              <Link href="/listings">Browse listings</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {result.orders.map((order) => (
              <Card key={order.orderId} className="space-y-3">
                <CardContent>
                  <div className="flex items-start gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="font-heading font-medium text-[#0F172A] line-clamp-1">
                        {order.listingTitle}
                      </p>
                      <p className="mt-1 text-xs text-[#64748B] line-clamp-1">
                        {order.sellerName}
                      </p>
                    </div>
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 text-xs font-medium text-[#0F172A] bg-[#F8FAFC] border border-[#E2E8F0]">
                      {order.totalAmount}
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <Link
                      href={`/dashboard/user/orders/${order.orderId}`}
                      className="text-[#64748B] hover:text-[#16A34A] hover:underline"
                    >
                      #{order.orderId}
                    </Link>
                    <Badge
                      variant={
                        order.paymentStatus === "paid" ? "default" : "outline"
                      }
                    >
                      {order.paymentStatus}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="mt-6 text-center text-sm text-[#64748B]">
            Page {result.page} of {result.totalPages || 1}
          </div>
        </>
      )}
    </div>
  );
}
