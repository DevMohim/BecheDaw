import { Card, CardContent } from "@/components/ui/card";

/**
 * Loading placeholder for the seller "My Sales" page: summary strip, status
 * pills, desktop table and mobile cards. Used by both the route-level
 * loading.tsx and filter/page transitions.
 */
export function SellerSalesSkeleton({ rows = 5 }: { rows?: number }) {
  const safeRows = Math.max(1, rows);

  return (
    <div role="status" aria-live="polite" className="space-y-4">
      <span className="sr-only">Loading sales…</span>

      {/* Summary strip skeleton */}
      <div
        className="grid grid-cols-2 gap-3 xl:grid-cols-4"
        aria-hidden="true"
      >
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index}>
            <CardContent className="flex items-center gap-3 p-4">
              <div className="h-10 w-10 shrink-0 animate-pulse rounded-xl bg-[#F1F5F9]" />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="h-3 w-20 animate-pulse rounded-full bg-[#F1F5F9]" />
                <div className="h-5 w-14 animate-pulse rounded-full bg-[#E2E8F0]" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Status pills skeleton */}
      <div className="flex flex-wrap gap-2" aria-hidden="true">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="h-8 w-20 animate-pulse rounded-full bg-[#E2E8F0]"
          />
        ))}
      </div>

      {/* Desktop table skeleton */}
      <Card className="hidden overflow-hidden md:block" aria-hidden="true">
        <CardContent className="p-0">
          <div className="flex items-center gap-4 border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
            <div className="h-3 w-24 animate-pulse rounded-full bg-[#E2E8F0]" />
            <div className="h-3 w-20 animate-pulse rounded-full bg-[#E2E8F0]" />
            <div className="h-3 w-24 animate-pulse rounded-full bg-[#E2E8F0]" />
            <div className="h-3 w-20 animate-pulse rounded-full bg-[#E2E8F0]" />
            <div className="ml-auto h-3 w-20 animate-pulse rounded-full bg-[#E2E8F0]" />
          </div>

          <div className="divide-y divide-[#E2E8F0]">
            {Array.from({ length: safeRows }).map((_, index) => (
              <div key={index} className="flex items-center gap-4 px-4 py-3.5">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="h-11 w-11 shrink-0 animate-pulse rounded-xl bg-[#F1F5F9]" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="h-3.5 w-3/4 animate-pulse rounded-full bg-[#F1F5F9]" />
                    <div className="h-3 w-1/2 animate-pulse rounded-full bg-[#F1F5F9]" />
                  </div>
                </div>
                <div className="h-3.5 w-20 shrink-0 animate-pulse rounded-full bg-[#F1F5F9]" />
                <div className="h-5 w-16 shrink-0 animate-pulse rounded-full bg-[#F1F5F9]" />
                <div className="h-5 w-16 shrink-0 animate-pulse rounded-full bg-[#F1F5F9]" />
                <div className="h-8 w-24 shrink-0 animate-pulse rounded-xl bg-[#F1F5F9]" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Mobile card skeleton */}
      <div className="space-y-3 md:hidden" aria-hidden="true">
        {Array.from({ length: Math.min(safeRows, 3) }).map((_, index) => (
          <Card key={index}>
            <CardContent className="space-y-3 p-4">
              <div className="flex items-start gap-3">
                <div className="h-11 w-11 shrink-0 animate-pulse rounded-xl bg-[#F1F5F9]" />
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="h-4 w-3/4 animate-pulse rounded-full bg-[#F1F5F9]" />
                  <div className="h-3 w-1/2 animate-pulse rounded-full bg-[#F1F5F9]" />
                </div>
                <div className="h-4 w-16 shrink-0 animate-pulse rounded-full bg-[#F1F5F9]" />
              </div>
              <div className="flex gap-2">
                <div className="h-5 w-20 animate-pulse rounded-full bg-[#F1F5F9]" />
                <div className="h-5 w-16 animate-pulse rounded-full bg-[#F1F5F9]" />
              </div>
              <div className="h-[96px] animate-pulse rounded-xl bg-[#F8FAFC]" />
              <div className="h-10 w-full animate-pulse rounded-xl bg-[#F1F5F9]" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default SellerSalesSkeleton;
