import { Card, CardContent } from "@/components/ui/card";

/**
 * Route-level loading placeholder for the seller overview dashboard.
 * Mirrors the header, KPI strip, chart, quick actions, recent orders and
 * top listings so the layout does not shift when live data arrives.
 */
export function SellerOverviewSkeleton() {
  return (
    <div role="status" aria-live="polite" className="space-y-6">
      <span className="sr-only">Loading seller overview…</span>

      {/* Header */}
      <div className="space-y-2" aria-hidden="true">
        <div className="flex items-center gap-2">
          <div className="h-8 w-48 animate-pulse rounded-xl bg-[#E2E8F0]" />
          <div className="h-5 w-28 animate-pulse rounded-full bg-[#E2E8F0]" />
        </div>
        <div className="h-4 w-80 max-w-full animate-pulse rounded-full bg-[#E2E8F0]" />
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4" aria-hidden="true">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index}>
            <CardContent className="p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="h-3 w-20 max-w-full animate-pulse rounded-full bg-[#E2E8F0]" />
                  <div className="h-7 w-24 max-w-full animate-pulse rounded-full bg-[#E2E8F0]" />
                  <div className="h-3 w-28 max-w-full animate-pulse rounded-full bg-[#F1F5F9]" />
                </div>
                <div className="h-10 w-10 shrink-0 animate-pulse rounded-xl bg-[#F1F5F9]" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Chart + Quick actions */}
      <div className="grid gap-4 lg:grid-cols-3" aria-hidden="true">
        <Card className="lg:col-span-2">
          <CardContent className="p-5">
            <div className="space-y-2">
              <div className="h-5 w-40 animate-pulse rounded-full bg-[#E2E8F0]" />
              <div className="h-3 w-64 max-w-full animate-pulse rounded-full bg-[#F1F5F9]" />
            </div>
            <div className="mt-5 flex items-center justify-between gap-3">
              <div className="h-4 w-40 animate-pulse rounded-full bg-[#F1F5F9]" />
              <div className="h-8 w-44 animate-pulse rounded-xl bg-[#F1F5F9]" />
            </div>
            <div className="mt-4 h-[280px] animate-pulse rounded-xl bg-[#F8FAFC]" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-4 p-5">
            <div className="space-y-2">
              <div className="h-5 w-32 animate-pulse rounded-full bg-[#E2E8F0]" />
              <div className="h-3 w-44 max-w-full animate-pulse rounded-full bg-[#F1F5F9]" />
            </div>
            <div className="space-y-2.5">
              {Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className="h-11 w-full animate-pulse rounded-xl bg-[#F1F5F9]"
                />
              ))}
            </div>
            <div className="h-3 w-40 max-w-full animate-pulse rounded-full bg-[#F8FAFC]" />
          </CardContent>
        </Card>
      </div>

      {/* Recent orders + Top listings */}
      <div className="grid gap-4 lg:grid-cols-3" aria-hidden="true">
        <Card className="lg:col-span-2">
          <CardContent className="p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="space-y-2">
                <div className="h-5 w-36 animate-pulse rounded-full bg-[#E2E8F0]" />
                <div className="h-3 w-52 max-w-full animate-pulse rounded-full bg-[#F1F5F9]" />
              </div>
              <div className="h-8 w-20 animate-pulse rounded-xl bg-[#F1F5F9]" />
            </div>
            <div className="mt-5 divide-y divide-[#E2E8F0]">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="flex items-center gap-3 py-3">
                  <div className="h-10 w-10 shrink-0 animate-pulse rounded-xl bg-[#F1F5F9]" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="h-3.5 w-3/4 animate-pulse rounded-full bg-[#F1F5F9]" />
                    <div className="h-3 w-1/2 animate-pulse rounded-full bg-[#F1F5F9]" />
                  </div>
                  <div className="h-5 w-16 shrink-0 animate-pulse rounded-full bg-[#F1F5F9]" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="space-y-2">
                <div className="h-5 w-32 animate-pulse rounded-full bg-[#E2E8F0]" />
                <div className="h-3 w-40 max-w-full animate-pulse rounded-full bg-[#F1F5F9]" />
              </div>
              <div className="h-8 w-16 animate-pulse rounded-xl bg-[#F1F5F9]" />
            </div>
            <div className="mt-4 space-y-3">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div className="h-12 w-12 shrink-0 animate-pulse rounded-xl bg-[#F1F5F9]" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="h-3.5 w-4/5 animate-pulse rounded-full bg-[#F1F5F9]" />
                    <div className="h-3 w-1/2 animate-pulse rounded-full bg-[#F1F5F9]" />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default SellerOverviewSkeleton;
