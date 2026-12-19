import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Ban, Clock, ShieldCheck, TriangleAlert, Users } from "lucide-react";

import { auth } from "@/lib/auth";
import { getSellers } from "@/lib/apiActions/user/user.action";
import {
  getAdminSellerApplications,
  type AdminSellerApplicationsSummary,
} from "@/lib/apiActions/sellerApplication/sellerApplication.action";
import AdminSellerApplications from "@/components/dashboard/AdminSellerApplications";
import SellersTable from "@/components/dashboard/SellersTable";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = { title: "Manage Sellers" };

const SELLER_STATUS_FILTERS = [
  "all",
  "approved",
  "pending",
  "rejected",
  "banned",
] as const;
type SellerStatusFilter = (typeof SELLER_STATUS_FILTERS)[number];

const APPLICATION_STATUS_FILTERS = ["pending", "approved", "rejected"] as const;
type ApplicationStatusFilter =
  | (typeof APPLICATION_STATUS_FILTERS)[number]
  | "";

const EMPTY_META = {
  total: 0,
  approved: 0,
  pending: 0,
  rejected: 0,
  banned: 0,
  flagged: 0,
  filteredTotal: 0,
};

const EMPTY_APPLICATION_SUMMARY: AdminSellerApplicationsSummary = {
  total: 0,
  pending: 0,
  approved: 0,
  rejected: 0,
};

function firstString(value: string | string[] | undefined) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export default async function AdminSellersPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string | string[];
    status?: string | string[];
    appQ?: string | string[];
    appStatus?: string | string[];
    appPage?: string | string[];
  }>;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  const role = (session?.user as { role?: string | null } | undefined)?.role;
  if (role !== "admin") {
    redirect("/dashboard");
  }

  const params = await searchParams;
  const query = firstString(params.q).trim();
  const rawStatus = firstString(params.status).toLowerCase();
  const statusFilter: SellerStatusFilter = (
    SELLER_STATUS_FILTERS as readonly string[]
  ).includes(rawStatus)
    ? (rawStatus as SellerStatusFilter)
    : "all";

  const appQuery = firstString(params.appQ).trim().slice(0, 100);
  const rawAppStatus = firstString(params.appStatus).toLowerCase();
  const appStatusFilter: ApplicationStatusFilter = (
    APPLICATION_STATUS_FILTERS as readonly string[]
  ).includes(rawAppStatus)
    ? (rawAppStatus as ApplicationStatusFilter)
    : "";

  const rawAppPage = Number(firstString(params.appPage));
  const appPage =
    Number.isFinite(rawAppPage) && rawAppPage >= 1 ? Math.floor(rawAppPage) : 1;

  const [result, applicationsResult] = await Promise.all([
    getSellers({
      q: query || undefined,
      status: statusFilter,
    }),
    getAdminSellerApplications({
      q: appQuery || undefined,
      status: appStatusFilter || undefined,
      page: appPage,
      limit: 4,
    }),
  ]);

  const sellers = result?.data ?? [];
  const meta = result?.meta ?? EMPTY_META;
  const loadFailed = !result;

  const applications = applicationsResult.success
    ? applicationsResult.applications
    : [];
  const applicationSummary = applicationsResult.success
    ? applicationsResult.summary
    : EMPTY_APPLICATION_SUMMARY;
  const applicationsLoadError = applicationsResult.success
    ? null
    : applicationsResult.message;

  const stats = [
    { label: "Total Sellers", value: meta.total, icon: Users },
    { label: "Approved", value: meta.approved, icon: ShieldCheck },
    {
      label: "Pending Applications",
      value: applicationSummary.pending,
      icon: Clock,
    },
    { label: "Rejected or Banned", value: meta.flagged, icon: Ban },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-heading text-2xl font-bold tracking-tight text-[#0F172A]">
              Sellers
            </h1>
            <Badge variant="pending">Admin</Badge>
          </div>
          <p className="mt-1 text-sm text-[#64748B]">
            Review seller applications, approve accounts, and manage bans.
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
              Couldn&apos;t load sellers
            </h2>
            <p className="mt-1 max-w-md text-sm text-[#64748B]">
              We couldn&apos;t reach the seller service. Make sure the API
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
                    <p className="mt-1 font-heading text-2xl font-bold text-[#0F172A] tabular-nums">
                      {value}
                    </p>
                  </div>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#16A34A]/10 text-[#16A34A]">
                    <Icon className="h-5 w-5" />
                  </span>
                </CardContent>
              </Card>
            ))}
          </div>

          <AdminSellerApplications
            applications={applications}
            summary={applicationSummary}
            total={
              applicationsResult.success ? applicationsResult.total : 0
            }
            page={applicationsResult.success ? applicationsResult.page : 1}
            limit={applicationsResult.success ? applicationsResult.limit : 4}
            totalPages={
              applicationsResult.success ? applicationsResult.totalPages : 0
            }
            initialFilters={{ q: appQuery, status: appStatusFilter }}
            loadError={applicationsLoadError}
          />

          <SellersTable
            sellers={sellers}
            meta={meta}
            initialQuery={query}
            initialStatus={statusFilter}
          />
        </>
      )}
    </div>
  );
}
