import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import {
  ArrowRight,
  ClipboardList,
  Package,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";

import { auth } from "@/lib/auth";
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

const stats = [
  { label: "Total Users", value: "0", icon: Users },
  { label: "Verified Sellers", value: "0", icon: ShieldCheck },
  { label: "Total Listings", value: "0", icon: Package },
  { label: "Platform Revenue", value: "৳0", icon: Wallet },
];

const manageLinks = [
  {
    title: "Manage Users",
    description: "Search users, ban or unban, promote sellers.",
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
    title: "Orders & Transactions",
    description: "Monitor orders and handle refunds.",
    href: "/dashboard/admin/orders",
    icon: ClipboardList,
  },
];

export default async function AdminDashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  const name = session?.user?.name ?? "Admin";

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

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <Card key={label}>
            <CardContent className="flex items-center justify-between gap-3 pt-5">
              <div>
                <p className="text-xs font-medium text-[#64748B]">{label}</p>
                <p className="mt-1 font-heading text-2xl font-bold text-[#0F172A]">
                  {value}
                </p>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F59E0B]/15 text-[#F59E0B]">
                <Icon className="h-5 w-5" />
              </span>
            </CardContent>
          </Card>
        ))}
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
  );
}
