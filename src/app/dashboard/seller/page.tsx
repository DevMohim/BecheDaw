import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  CircleCheckBig,
  Clock,
  Eye,
  Inbox,
  ListPlus,
  Package,
  ShoppingBag,
  Store,
  TrendingUp,
  TriangleAlert,
  Wallet,
} from "lucide-react";

import { auth } from "@/lib/auth";
import {
  getSellerOverview,
  type SellerOverviewRecentOrder,
  type SellerOverviewTopListing,
} from "@/lib/apiActions/dashboard/dashboard.action";
import SellerOverviewChart from "@/components/dashboard/SellerOverviewChart";
import { RetryButton } from "@/components/shared/RetryButton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = { title: "Seller Dashboard" };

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

const LISTING_STATUS_META: Record<
  string,
  { label: string; variant: BadgeVariant }
> = {
  pending: { label: "Pending", variant: "pending" },
  approved: { label: "Approved", variant: "default" },
  active: { label: "Active", variant: "default" },
  rejected: { label: "Rejected", variant: "destructive" },
  sold: { label: "Sold", variant: "muted" },
};

const QUICK_ACTIONS = [
  {
    label: "Create Listing",
    description: "List an item for buyers to discover.",
    href: "/dashboard/seller/listings/create",
    icon: ListPlus,
    primary: true,
  },
  {
    label: "Manage Listings",
    description: "Edit prices and check approval status.",
    href: "/dashboard/seller/listings",
    icon: Package,
    primary: false,
  },
  {
    label: "My Sales",
    description: "Confirm orders and update shipping.",
    href: "/dashboard/seller/sales",
    icon: ShoppingBag,
    primary: false,
  },
];

function formatPrice(value: number) {
  const safe = Number.isFinite(value) ? Math.max(0, value) : 0;
  return `৳${safe.toLocaleString("en-US")}`;
}

function formatCount(value: number) {
  const safe = Number.isFinite(value) ? Math.max(0, Math.trunc(value)) : 0;
  return safe.toLocaleString("en-US");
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

function OrderStatusBadge({ status }: { status: string }) {
  const meta = ORDER_STATUS_META[status] ?? {
    label: status || "—",
    variant: "outline" as BadgeVariant,
  };
  return <Badge variant={meta.variant}>{meta.label}</Badge>;
}

function Thumb({
  src,
  alt,
  large = false,
}: {
  src: string | null;
  alt: string;
  large?: boolean;
}) {
  const sizeClass = large ? "h-12 w-12" : "h-10 w-10";

  if (!src) {
    return (
      <span
        className={`flex shrink-0 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#94A3B8] ${sizeClass}`}
      >
        <Package className={large ? "h-5 w-5" : "h-4 w-4"} aria-hidden="true" />
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading="lazy"
      className={`shrink-0 rounded-xl border border-[#E2E8F0] object-cover ${sizeClass}`}
    />
  );
}

function RecentOrdersEmpty() {
  return (
    <div className="flex flex-col items-center px-6 py-10 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#16A34A]/10 text-[#16A34A]">
        <Inbox className="h-6 w-6" aria-hidden="true" />
      </span>
      <h3 className="mt-3 font-heading text-sm font-bold text-[#0F172A]">
        No orders yet
      </h3>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#64748B]">
        When buyers order your listings, your latest sales will show up here.
      </p>
      <Button asChild variant="outline" size="sm" className="mt-4">
        <Link href="/dashboard/seller/listings/create">
          <ListPlus className="h-3.5 w-3.5" aria-hidden="true" />
          Create Listing
        </Link>
      </Button>
    </div>
  );
}

function RecentOrdersCard({ orders }: { orders: SellerOverviewRecentOrder[] }) {
  return (
    <Card className="min-w-0 lg:col-span-2">
      <CardHeader className="flex flex-row items-start justify-between gap-3 sm:items-center">
        <div className="min-w-0">
          <CardTitle>Recent Orders</CardTitle>
          <CardDescription className="mt-1">
            Your latest 5 incoming orders with buyer and payment details.
          </CardDescription>
        </div>
        <Button asChild variant="ghost" size="sm" className="shrink-0 gap-1">
          <Link href="/dashboard/seller/sales">
            View all
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </Button>
      </CardHeader>

      <CardContent className="p-0">
        {orders.length === 0 ? (
          <RecentOrdersEmpty />
        ) : (
          <div className="mt-4 border-t border-[#E2E8F0]">
            {/* Desktop mini table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-130 border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-semibold tracking-wide text-[#64748B] uppercase">
                    <th className="px-5 py-2.5">Listing</th>
                    <th className="px-3 py-2.5">Buyer</th>
                    <th className="px-3 py-2.5">Amount</th>
                    <th className="px-3 py-2.5">Status</th>
                    <th className="px-5 py-2.5 text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {orders.map((order) => (
                    <tr
                      key={order.orderId}
                      className="align-middle transition-colors hover:bg-[#F8FAFC]/70"
                    >
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2.5">
                          <Thumb
                            src={order.listingImage}
                            alt={order.listingTitle}
                          />
                          <div className="min-w-0">
                            <p
                              className="max-w-44 truncate text-sm font-semibold text-[#0F172A]"
                              title={order.listingTitle}
                            >
                              {order.listingTitle}
                            </p>
                            <p
                              className="max-w-44 truncate font-mono text-[10px] text-[#94A3B8]"
                              title={order.orderId}
                            >
                              {order.orderId ? `#${order.orderId}` : "—"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className="block max-w-28 truncate text-sm text-[#334155]"
                          title={order.buyerName}
                        >
                          {order.buyerName}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <span className="font-heading text-sm font-bold whitespace-nowrap text-[#0F172A] tabular-nums">
                          {formatPrice(order.totalAmount)}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <OrderStatusBadge status={order.status} />
                      </td>
                      <td className="px-5 py-3 text-right text-xs whitespace-nowrap text-[#64748B]">
                        {formatDate(order.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile order list */}
            <ul className="divide-y divide-[#E2E8F0] md:hidden">
              {orders.map((order) => (
                <li key={order.orderId} className="space-y-2.5 px-5 py-4">
                  <div className="flex items-start gap-3">
                    <Thumb src={order.listingImage} alt={order.listingTitle} />
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 font-heading text-sm leading-snug font-semibold text-[#0F172A]">
                        {order.listingTitle}
                      </p>
                      <p className="mt-0.5 text-xs text-[#64748B]">
                        {order.buyerName}
                      </p>
                    </div>
                    <p className="shrink-0 font-heading text-sm font-bold text-[#0F172A] tabular-nums">
                      {formatPrice(order.totalAmount)}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <OrderStatusBadge status={order.status} />
                    <span className="text-xs text-[#64748B]">
                      {formatDate(order.createdAt)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function TopListingsEmpty() {
  return (
    <div className="flex flex-col items-center px-4 py-8 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#16A34A]/10 text-[#16A34A]">
        <Package className="h-6 w-6" aria-hidden="true" />
      </span>
      <h3 className="mt-3 font-heading text-sm font-bold text-[#0F172A]">
        No listings yet
      </h3>
      <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#64748B]">
        Create your first listing to start receiving views and orders.
      </p>
      <Button asChild size="sm" className="mt-4">
        <Link href="/dashboard/seller/listings/create">
          <ListPlus className="h-3.5 w-3.5" aria-hidden="true" />
          Create Listing
        </Link>
      </Button>
    </div>
  );
}

function TopListingsCard({
  listings,
}: {
  listings: SellerOverviewTopListing[];
}) {
  return (
    <Card className="min-w-0">
      <CardHeader className="flex flex-row items-start justify-between gap-3 sm:items-center">
        <div className="min-w-0">
          <CardTitle>Top Listings</CardTitle>
          <CardDescription className="mt-1">
            Your most viewed listings.
          </CardDescription>
        </div>
        <Button asChild variant="ghost" size="sm" className="shrink-0 gap-1">
          <Link href="/dashboard/seller/listings">
            View all
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </Button>
      </CardHeader>

      <CardContent className="pt-1">
        {listings.length === 0 ? (
          <TopListingsEmpty />
        ) : (
          <ul className="divide-y divide-[#E2E8F0]">
            {listings.map((listing) => {
              const statusMeta = LISTING_STATUS_META[listing.status] ?? {
                label: listing.status || "—",
                variant: "outline" as BadgeVariant,
              };
              return (
                <li
                  key={listing.listingId}
                  className="flex items-center gap-3 py-3 first:pt-1 last:pb-0"
                >
                  <Thumb src={listing.image} alt={listing.title} large />
                  <div className="min-w-0 flex-1">
                    <p
                      className="line-clamp-1 text-sm font-semibold text-[#0F172A]"
                      title={listing.title}
                    >
                      {listing.title}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="font-heading text-sm font-bold text-[#15803D] tabular-nums">
                        {formatPrice(listing.price)}
                      </span>
                      <Badge variant={statusMeta.variant}>
                        {statusMeta.label}
                      </Badge>
                    </div>
                    <p className="mt-1 flex items-center gap-1 text-[11px] text-[#64748B]">
                      <Eye className="h-3 w-3" aria-hidden="true" />
                      <span className="tabular-nums">
                        {formatCount(listing.views)}
                      </span>{" "}
                      {listing.views === 1 ? "view" : "views"}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

export default async function SellerDashboardPage() {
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

  const sellerStatus = user.sellerStatus ?? "pending";

  if (sellerStatus !== "approved") {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-[#0F172A]">
            Seller Dashboard
          </h1>
          <Badge variant="pending">
            {sellerStatus === "rejected" ? "Rejected" : "Pending Approval"}
          </Badge>
        </div>

        <Card className="mx-auto max-w-xl text-center">
          <CardContent className="flex flex-col items-center px-6 py-10">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F59E0B]/15 text-[#F59E0B]">
              {sellerStatus === "rejected" ? (
                <Store className="h-7 w-7" />
              ) : (
                <Clock className="h-7 w-7" />
              )}
            </span>
            <h2 className="mt-4 font-heading text-xl font-bold text-[#0F172A]">
              {sellerStatus === "rejected"
                ? "Your seller application was rejected"
                : "Your seller application is under review"}
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[#64748B]">
              {sellerStatus === "rejected"
                ? "Please contact support if you believe this was a mistake or need help updating your application."
                : "Our team reviews new seller applications before listings go live. You'll be able to create and manage listings as soon as your account is approved."}
            </p>
            <Button asChild variant="outline" className="mt-6">
              <Link href="/">Back to Marketplace</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const result = await getSellerOverview();

  if (!result.success && result.code === "UNAUTHORIZED") {
    redirect("/login");
  }

  const header = (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="font-heading text-2xl font-bold tracking-tight text-[#0F172A]">
          Seller Overview
        </h1>
        <Badge>Approved Seller</Badge>
      </div>
      <p className="mt-1 text-sm text-[#64748B]">
        Track listings, sales, and revenue from your shop.
      </p>
    </div>
  );

  if (!result.success) {
    return (
      <div className="space-y-6">
        {header}
        <Card>
          <CardContent className="flex flex-col items-center px-6 py-14 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-600">
              <TriangleAlert className="h-7 w-7" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-heading text-lg font-bold text-[#0F172A]">
              Couldn&apos;t load your dashboard
            </h2>
            <p className="mt-1 max-w-md text-sm leading-relaxed text-[#64748B]">
              {result.message}
            </p>
            <RetryButton className="mt-5" />
          </CardContent>
        </Card>
      </div>
    );
  }

  const { kpis, salesChart, recentOrders, topListings } = result.data;
  const monthlyPoints = salesChart.monthly ?? [];
  const currentMonthRevenue =
    monthlyPoints[monthlyPoints.length - 1]?.revenue ?? 0;

  const kpiCards = [
    {
      label: "Total Revenue",
      value: formatPrice(kpis.totalRevenue),
      icon: Wallet,
      iconTone: "bg-[#16A34A]/10 text-[#16A34A]",
      valueTone: "text-[#15803D]",
      hint: `${formatPrice(currentMonthRevenue)} this month`,
      hintTone: "text-[#16A34A]",
      hintIcon: TrendingUp,
    },
    {
      label: "Total Sales",
      value: formatCount(kpis.totalSales),
      icon: CircleCheckBig,
      iconTone: "bg-[#16A34A]/10 text-[#16A34A]",
      valueTone: "text-[#0F172A]",
      hint: "Completed orders",
      hintTone: "text-[#64748B]",
      hintIcon: null,
    },
    {
      label: "Active Listings",
      value: formatCount(kpis.activeListings),
      icon: Package,
      iconTone: "bg-[#16A34A]/10 text-[#16A34A]",
      valueTone: "text-[#0F172A]",
      hint: "Live on marketplace",
      hintTone: "text-[#64748B]",
      hintIcon: null,
    },
    {
      label: "Pending Orders",
      value: formatCount(kpis.pendingOrders),
      icon: Clock,
      iconTone: "bg-[#F59E0B]/15 text-amber-700",
      valueTone: "text-[#0F172A]",
      hint:
        kpis.pendingOrders > 0 ? "Awaiting confirmation" : "Nothing to confirm",
      hintTone: kpis.pendingOrders > 0 ? "text-amber-700" : "text-[#64748B]",
      hintIcon: null,
    },
  ];

  return (
    <div className="space-y-6">
      {header}

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          const HintIcon = card.hintIcon;
          return (
            <Card key={card.label} className="rounded-xl bg-white">
              <CardContent className="p-4 sm:p-5">
                <div className="flex items-start justify-between gap-2 sm:gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-[#64748B]">
                      {card.label}
                    </p>
                    <p
                      className={`mt-1 font-heading text-xl font-bold tabular-nums sm:text-2xl ${card.valueTone}`}
                    >
                      {card.value}
                    </p>
                  </div>
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${card.iconTone}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>
                <p
                  className={`mt-2 flex items-center gap-1 text-[11px] font-medium ${card.hintTone}`}
                >
                  {HintIcon ? (
                    <HintIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : null}
                  <span className="min-w-0 wrap-break-word">{card.hint}</span>
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Chart + Quick actions */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="min-w-0 lg:col-span-2">
          <CardHeader>
            <CardTitle>Revenue &amp; Orders</CardTitle>
            <CardDescription className="mt-1">
              Paid revenue from non-cancelled orders and order volume over time.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            <SellerOverviewChart data={salesChart} />
          </CardContent>
        </Card>

        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription className="mt-1">
              Jump straight into your seller workspace.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5 pt-4">
            {QUICK_ACTIONS.map(
              ({ label, description, href, icon: Icon, primary }) => (
                <div key={href} className="space-y-1">
                  <Button
                    asChild
                    variant={primary ? "default" : "outline"}
                    className="h-11 w-full justify-start gap-2"
                  >
                    <Link href={href}>
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      {label}
                    </Link>
                  </Button>
                  <p className="px-1 text-[11px] text-[#64748B]">
                    {description}
                  </p>
                </div>
              ),
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent orders + Top listings */}
      <div className="grid gap-4 lg:grid-cols-3">
        <RecentOrdersCard orders={recentOrders} />
        <TopListingsCard listings={topListings} />
      </div>
    </div>
  );
}
