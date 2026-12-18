import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  Package,
  Star,
  TriangleAlert,
} from "lucide-react";

import { auth } from "@/lib/auth";
import { getAdminListings } from "@/lib/apiActions/listing/listing.action";
import AdminListingsTable, {
  type ListingStatusFilter,
} from "@/components/dashboard/AdminListingsTable";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = { title: "Manage Listings" };

const LISTING_STATUS_FILTERS = [
  "all",
  "pending",
  "approved",
  "rejected",
  "active",
  "sold",
] as const;

const EMPTY_META = {
  total: 0,
  pending: 0,
  approved: 0,
  rejected: 0,
  active: 0,
  sold: 0,
  featured: 0,
  filteredTotal: 0,
};

function firstString(value: string | string[] | undefined) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export default async function AdminListingsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[]; status?: string | string[] }>;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  const role = (session?.user as { role?: string | null } | undefined)?.role;
  if (role !== "admin") {
    redirect("/dashboard");
  }

  const params = await searchParams;
  const query = firstString(params.q).trim();
  const rawStatus = firstString(params.status).toLowerCase();
  const statusFilter: ListingStatusFilter = (
    LISTING_STATUS_FILTERS as readonly string[]
  ).includes(rawStatus)
    ? (rawStatus as ListingStatusFilter)
    : "all";

  const result = await getAdminListings({
    q: query || undefined,
    status: statusFilter,
  });
  const listings = result?.data ?? [];
  const meta = result?.meta ?? EMPTY_META;
  const loadFailed = !result;

  const stats = [
    { label: "Total Listings", value: meta.total, icon: Package },
    { label: "Pending Review", value: meta.pending, icon: Clock },
    { label: "Approved", value: meta.approved, icon: CheckCircle2 },
    { label: "Featured", value: meta.featured, icon: Star },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-heading text-2xl font-bold tracking-tight text-[#0F172A]">
              Listings
            </h1>
            <Badge variant="pending">Admin</Badge>
          </div>
          <p className="mt-1 text-sm text-[#64748B]">
            Review seller listings, approve or reject submissions, and manage
            featured items.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/">View Marketplace</Link>
        </Button>
      </div>

      {loadFailed ? (
        <Card>
          <CardContent className="flex flex-col items-center px-6 py-12 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-600">
              <TriangleAlert className="h-7 w-7" />
            </span>
            <h2 className="mt-4 font-heading text-lg font-bold text-[#0F172A]">
              Couldn&apos;t load listings
            </h2>
            <p className="mt-1 max-w-md text-sm text-[#64748B]">
              We couldn&apos;t reach the listing service. Make sure the API
              server is running, then refresh this page.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map(({ label, value, icon: Icon }) => (
              <Card key={label}>
                <CardContent className="flex items-center justify-between gap-3 pt-5">
                  <div>
                    <p className="text-xs font-medium text-[#64748B]">
                      {label}
                    </p>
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

          <AdminListingsTable
            listings={listings}
            meta={meta}
            initialQuery={query}
            initialStatus={statusFilter}
          />
        </>
      )}
    </div>
  );
}
