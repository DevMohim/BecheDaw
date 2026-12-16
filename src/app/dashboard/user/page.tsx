import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import {
  ArrowRight,
  Bookmark,
  ShoppingBag,
  Star,
  Store,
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

export const metadata: Metadata = { title: "User Dashboard" };

const stats = [
  { label: "Total Orders", value: "0", icon: ShoppingBag },
  { label: "Amount Spent", value: "৳0", icon: Wallet },
  { label: "Wishlist Items", value: "0", icon: Bookmark },
  { label: "Reviews Written", value: "0", icon: Star },
];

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

export default async function UserDashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  const name = session?.user?.name ?? "there";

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
        </div>
        <Button asChild>
          <Link href="/listings">
            Explore Listings
            <ArrowRight className="h-4 w-4" />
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
            <CardTitle>Recent Orders</CardTitle>
            <CardDescription>Your latest purchases will appear here.</CardDescription>
          </CardHeader>
          <CardContent>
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
          </CardContent>
        </Card>

        <Card>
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
