import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import {
  ArrowRight,
  Clock,
  ListPlus,
  Package,
  ShoppingBag,
  Store,
  TrendingUp,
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

export const metadata: Metadata = { title: "Seller Dashboard" };

const stats = [
  { label: "Active Listings", value: "0", icon: Package },
  { label: "Orders Received", value: "0", icon: ShoppingBag },
  { label: "Total Revenue", value: "৳0", icon: Wallet },
  { label: "Pending Shipments", value: "0", icon: Clock },
];

export default async function SellerDashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  const user = session?.user as
    | {
        role?: string | null;
        sellerStatus?: string | null;
      }
    | undefined;

  const sellerStatus = user?.sellerStatus ?? "pending";
  const approved = sellerStatus === "approved";

  if (!approved) {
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-heading text-2xl font-bold tracking-tight text-[#0F172A]">
              Seller Overview
            </h1>
            <Badge>Approved Seller</Badge>
          </div>
          <p className="mt-1 text-sm text-[#64748B]">
            Track listings, sales, and revenue from your shop.
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/seller/listings/create">
            <ListPlus className="h-4 w-4" />
            Create Listing
          </Link>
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
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#16A34A]/10 text-[#16A34A]">
                <Icon className="h-5 w-5" />
              </span>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Monthly Revenue</CardTitle>
            <CardDescription>Your sales trend will appear here.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex h-44 flex-col items-center justify-center rounded-xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC] text-center">
              <TrendingUp className="h-6 w-6 text-[#64748B]" />
              <p className="mt-2 text-sm font-semibold text-[#0F172A]">
                No revenue data yet
              </p>
              <p className="mt-1 text-xs text-[#64748B]">
                Complete your first sale to see monthly analytics.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Manage your seller workspace.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              {
                title: "My Listings",
                description: "Create, edit, and manage your items.",
                href: "/dashboard/seller/listings",
                icon: Package,
              },
              {
                title: "My Sales",
                description: "View incoming orders and update shipping.",
                href: "/dashboard/seller/sales",
                icon: ShoppingBag,
              },
            ].map(({ title, description, href, icon: Icon }) => (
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
