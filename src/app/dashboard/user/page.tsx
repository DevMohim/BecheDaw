import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Bookmark,
  ShoppingBag,
  Star,
  Store,
  TriangleAlert,
  Wallet,
} from "lucide-react";

import { auth } from "@/lib/auth";
import {
  getUserOverview,
  type UserOverviewData,
} from "@/lib/apiActions/dashboard/dashboard.action";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { RetryButton } from "@/components/shared/RetryButton";

export const metadata: Metadata = { title: "User Dashboard" };

export const dynamic = "force-dynamic";

type BadgeVariant = "default" | "pending" | "muted" | "destructive" | "outline";

const ORDER_STATUS_META: Record<
  string,
  { label: string; variant: BadgeVariant }
> = {
  pending: { label: "Pending", variant: "pending" },
  confirmed: { label: "Confirmed", variant: "default" },
  shipped: { label: "Shipped", variant: "outline" },
  delivered: { label: "Delivered", variant: "default" },
  cancelled: { label: "Cancelled", variant: "destructive" },
  refunded: { label: "Refunded", variant: "muted" },
};

const PAYMENT_STATUS_LABELS: Record<string, string> = {
  unpaid: "Unpaid",
  paid: "Paid",
  failed: "Failed",
  refunded: "Refunded",
};

const quickLinks = [
  {
    title: "Browse Listings",
    description: "Find quality pre-owned items near you.",
    href: "/listings",
    icon: ShoppingBag,
  },
  {
    title: "Become a Seller",
    description: "Apply to start selling on BecheDaw.",
    href: "/dashboard/user/become-seller",
    icon: Store,
  },
];

function formatPrice(value: number) {
  const safe = Number.isFinite(value) ? Math.max(0, value) : 0;
  return `৳${safe.toLocaleString("en-US")}`;
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export default async function UserDashboardPage() {
  const requestHeaders = await headers();
  const [session, overview] = await Promise.all([
    auth.api.getSession({ headers: requestHeaders }),
    getUserOverview(),
  ]);

  if (!overview.success && overview.code === "UNAUTHORIZED") {
    redirect("/login");
  }

  const name = session?.user?.name ?? "there";
  const data: UserOverviewData = overview.success
    ? overview.data
    : {
        kpis: {
          totalOrders: 0,
          amountSpent: 0,
          wishlistItems: 0,
          reviewsWritten: 0,
        },
        recentOrders: [],
      };
  const { kpis, recentOrders } = data;

  const stats = [
    {
      label: "Total Orders",
      value: String(kpis.totalOrders),
      icon: ShoppingBag,
      href: "/dashboard/user/orders",
    },
    {
      label: "Amount Spent",
      value: formatPrice(kpis.amountSpent),
      icon: Wallet,
    },
    {
      label: "Wishlist Items",
      value: String(kpis.wishlistItems),
      icon: Bookmark,
      href: "/dashboard/user/wishlist",
    },
    { label: "Reviews Written", value: String(kpis.reviewsWritten), icon: Star },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-heading text-2xl font-bold tracking-tight text-[#0F172A]">
              Welcome back, {name}
            </h1>
            <Badge variant="muted">User</Badge>
          </div>
          <p className="mt-1 text-sm text-[#64748B]">
            Track your orders, wishlist, and reviews from one place.
          </p>
          {!overview.success ? (
            <p className="mt-1.5 text-xs font-medium text-[#B45309]">
              {overview.message}
            </p>
          ) : null}
        </div>
        <Button asChild>
          <Link href="/listings">
            Explore Listings
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, href }) => {
          const card = (
            <Card className="h-full transition-shadow hover:shadow-md">
              <CardContent className="flex items-center justify-between gap-3 pt-5">
                <div>
                  <p className="text-xs font-medium text-[#64748B]">{label}</p>
                  <p className="mt-1 font-heading text-2xl font-bold text-[#0F172A]">
                    {value}
                  </p>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#16A34A]/10 text-[#16A34A]">
                  <Icon className="h-5 w-5" />
                </span>
              </CardContent>
            </Card>
          );

          return href ? (
            <Link
              key={label}
              href={href}
              className="rounded-xl focus-visible:ring-2 focus-visible:ring-[#16A34A]/40 focus-visible:outline-none"
            >
              {card}
            </Link>
          ) : (
            <div key={label}>{card}</div>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <div className="flex items-start justify-between gap-3">
              <div>
                <CardTitle>Recent Orders</CardTitle>
                <CardDescription>
                  {kpis.totalOrders > 0
                    ? "Your latest purchases and their delivery status."
                    : "Your latest purchases will appear here."}
                </CardDescription>
              </div>
              {kpis.totalOrders > 0 ? (
                <Button asChild variant="outline" size="sm" className="shrink-0">
                  <Link href="/dashboard/user/orders">
                    View all
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              ) : null}
            </div>
          </CardHeader>
          <CardContent>
            {!overview.success ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC] px-4 py-8 text-center">
                <TriangleAlert className="h-6 w-6 text-[#B45309]" />
                <p className="mt-2 text-sm font-semibold text-[#0F172A]">
                  Couldn&apos;t load recent orders
                </p>
                <p className="mt-1 text-xs text-[#64748B]">
                  {overview.message}
                </p>
                <RetryButton className="mt-4" />
              </div>
            ) : recentOrders.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC] px-4 py-8 text-center">
                <ShoppingBag className="h-6 w-6 text-[#64748B]" />
                <p className="mt-2 text-sm font-semibold text-[#0F172A]">
                  No orders yet
                </p>
                <p className="mt-1 text-xs text-[#64748B]">
                  When you buy an item, your order timeline shows up here.
                </p>
                <Button asChild size="sm" className="mt-4">
                  <Link href="/listings">Start Shopping</Link>
                </Button>
              </div>
            ) : (
              <ul className="space-y-3">
                {recentOrders.map((order) => {
                  const statusMeta = ORDER_STATUS_META[order.status] ?? {
                    label: order.status || "Unknown",
                    variant: "outline" as BadgeVariant,
                  };
                  const paymentLabel =
                    PAYMENT_STATUS_LABELS[order.paymentStatus] ??
                    order.paymentStatus;

                  return (
                    <li key={order.orderId || `${order.listingId}-${order.createdAt}`}>
                      <Link
                        href="/dashboard/user/orders"
                        className="group flex items-center gap-3 rounded-xl border border-[#E2E8F0] p-3 transition-colors hover:border-[#16A34A]/40 hover:bg-[#F8FAFC]"
                      >
                        <span className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#F1F5F9] text-[#94A3B8]">
                          {order.listingImage ? (
                            <Image
                              src={order.listingImage}
                              alt=""
                              fill
                              sizes="56px"
                              className="object-cover"
                            />
                          ) : (
                            <ShoppingBag className="h-5 w-5" />
                          )}
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-[#0F172A] transition-colors group-hover:text-[#15803D]">
                            {order.listingTitle}
                          </span>
                          <span className="mt-1 flex flex-wrap items-center gap-1.5">
                            <Badge variant={statusMeta.variant}>
                              {statusMeta.label}
                            </Badge>
                            <span className="text-xs text-[#64748B]">
                              {formatDate(order.createdAt)}
                            </span>
                          </span>
                        </span>

                        <span className="shrink-0 text-right">
                          <span className="block font-heading text-sm font-bold text-[#16A34A] tabular-nums">
                            {formatPrice(order.totalAmount)}
                          </span>
                          <span className="block text-[11px] text-[#64748B]">
                            {paymentLabel}
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Jump straight to what you need.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {quickLinks.map(({ title, description, href, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="group flex items-center gap-3 rounded-xl border border-[#E2E8F0] p-3 transition-colors hover:border-[#16A34A]/40 hover:bg-[#F8FAFC]"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#16A34A]/10 text-[#16A34A]">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-[#0F172A]">
                    {title}
                  </span>
                  <span className="block text-xs text-[#64748B]">
                    {description}
                  </span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#64748B] transition-transform group-hover:translate-x-0.5" />
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
