import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  ClipboardList,
  FolderTree,
  Package,
  ShieldCheck,
  TriangleAlert,
  Users,
  Wallet,
} from "lucide-react";

import { auth } from "@/lib/auth";
import {
  getAdminOverview,
  type AdminOverviewKpis,
} from "@/lib/apiActions/dashboard/dashboard.action";
import { cn } from "@/lib/utils";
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

export const metadata: Metadata = { title: "Admin Dashboard" };
export const dynamic = "force-dynamic";

const EMPTY_KPIS: AdminOverviewKpis = {
  totalUsers: 0,
  bannedUsers: 0,
  totalSellers: 0,
  approvedSellers: 0,
  pendingSellers: 0,
  totalListings: 0,
  pendingListings: 0,
  totalOrders: 0,
  paidOrders: 0,
  platformRevenue: 0,
  totalCategories: 0,
  activeCategories: 0,
};

const manageLinks = [
  {
    title: "Manage Users",
    description: "Search users and ban or unban accounts.",
    href: "/dashboard/admin/users",
    icon: Users,
  },
  {
    title: "Manage Sellers",
    description: "Approve or reject seller applications.",
    href: "/dashboard/admin/sellers",
    icon: ShieldCheck,
  },
  {
    title: "Manage Listings",
    description: "Approve pending items and feature listings.",
    href: "/dashboard/admin/listings",
    icon: Package,
  },
  {
    title: "Manage Categories",
    description: "Create, edit, activate, or remove categories.",
    href: "/dashboard/admin/categories",
    icon: FolderTree,
  },
  {
    title: "Orders & Transactions",
    description: "Monitor orders and handle refunds.",
    href: "/dashboard/admin/orders",
    icon: ClipboardList,
  },
];

function formatPrice(value: number) {
  const safe = Number.isFinite(value) ? Math.max(0, value) : 0;
  return `৳${safe.toLocaleString("en-US")}`;
}

export default async function AdminDashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  const role = (session?.user as { role?: string | null } | undefined)?.role;

  if (role !== "admin") {
    redirect(role === "seller" ? "/dashboard/seller" : "/dashboard/user");
  }

  const overview = await getAdminOverview();

  if (!overview.success && overview.code === "UNAUTHORIZED") {
    redirect("/login");
  }

  const kpis = overview.success ? overview.data.kpis : EMPTY_KPIS;
  const name = session?.user?.name ?? "Admin";

  const stats = [
    {
      label: "Total Users",
      value: kpis.totalUsers.toLocaleString("en-US"),
      hint: `${kpis.bannedUsers.toLocaleString("en-US")} banned`,
      icon: Users,
      href: "/dashboard/admin/users",
    },
    {
      label: "Verified Sellers",
      value: kpis.approvedSellers.toLocaleString("en-US"),
      hint: `${kpis.pendingSellers.toLocaleString("en-US")} pending review`,
      icon: ShieldCheck,
      href: "/dashboard/admin/sellers",
    },
    {
      label: "Total Listings",
      value: kpis.totalListings.toLocaleString("en-US"),
      hint: `${kpis.pendingListings.toLocaleString("en-US")} awaiting review`,
      icon: Package,
      href: "/dashboard/admin/listings",
    },
    {
      label: "Platform Revenue",
      value: formatPrice(kpis.platformRevenue),
      hint: `${kpis.paidOrders.toLocaleString("en-US")} paid ${
        kpis.paidOrders === 1 ? "order" : "orders"
      }`,
      icon: Wallet,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-heading text-2xl font-bold tracking-tight text-[#0F172A]">
              Platform Overview
            </h1>
            <Badge variant="pending">Admin</Badge>
          </div>
          <p className="mt-1 text-sm text-[#64748B]">
            Welcome, {name}. Monitor users, sellers, listings, and revenue.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/">View Marketplace</Link>
        </Button>
      </div>

      {!overview.success ? (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-800">
          <TriangleAlert className="h-4 w-4 shrink-0" />
          <span className="min-w-0 flex-1">
            {overview.message} Showing zeros until the service is available.
          </span>
          <RetryButton className="h-8 px-3 text-xs" label="Retry" />
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, hint, icon: Icon, href }) => {
          const card = (
            <Card
              className={cn(
                "h-full",
                href && "transition-shadow hover:shadow-md",
              )}
            >
              <CardContent className="flex items-start justify-between gap-3 pt-5">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#64748B]">{label}</p>
                  <p className="mt-1 font-heading text-2xl font-bold text-[#0F172A] tabular-nums">
                    {value}
                  </p>
                  <p className="mt-1 text-xs text-[#64748B]">{hint}</p>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F59E0B]/15 text-[#F59E0B]">
                  <Icon className="h-5 w-5" />
                </span>
              </CardContent>
            </Card>
          );

          return href ? (
            <Link
              key={label}
              href={href}
              className="rounded-xl focus-visible:ring-2 focus-visible:ring-[#16A34A]/40 focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              {card}
            </Link>
          ) : (
            <div key={label}>{card}</div>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Management</CardTitle>
          <CardDescription>
            Jump to moderation and platform management tools.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          {manageLinks.map(({ title, description, href, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="group flex items-center gap-3 rounded-xl border border-[#E2E8F0] p-3 transition-colors hover:border-[#16A34A]/40 hover:bg-[#F8FAFC] focus-visible:ring-2 focus-visible:ring-[#16A34A]/40 focus-visible:outline-none"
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
  );
}
