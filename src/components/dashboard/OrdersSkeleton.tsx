import { Card, CardContent } from "@/components/ui/card";

/**
 * Loading placeholder for the My Orders table (desktop) and card list
 * (mobile). Used by both the route-level loading.tsx and filter transitions.
 */
export function OrdersSkeleton({ rows = 5 }: { rows?: number }) {
  const safeRows = Math.max(1, rows);

  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Loading orders…</span>

      {/* Desktop table skeleton */}
      <Card className="hidden overflow-hidden md:block" aria-hidden="true">
        <CardContent className="p-0">
          <div className="flex items-center gap-4 border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
            <div className="h-3 w-28 animate-pulse rounded-full bg-[#E2E8F0]" />
            <div className="h-3 w-20 animate-pulse rounded-full bg-[#E2E8F0]" />
            <div className="h-3 w-16 animate-pulse rounded-full bg-[#E2E8F0]" />
            <div className="ml-auto h-3 w-24 animate-pulse rounded-full bg-[#E2E8F0]" />
          </div>

          <div className="divide-y divide-[#E2E8F0]">
            {Array.from({ length: safeRows }).map((_, index) => (
              <div key={index} className="flex items-center gap-4 px-4 py-3.5">
                <div className="h-11 w-11 shrink-0 animate-pulse rounded-xl bg-[#F1F5F9]" />
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="h-3.5 w-2/5 animate-pulse rounded-full bg-[#F1F5F9]" />
                  <div className="h-3 w-24 animate-pulse rounded-full bg-[#F1F5F9]" />
                </div>
                <div className="h-3.5 w-20 animate-pulse rounded-full bg-[#F1F5F9]" />
                <div className="h-3.5 w-16 animate-pulse rounded-full bg-[#F1F5F9]" />
                <div className="h-5 w-16 animate-pulse rounded-full bg-[#F1F5F9]" />
                <div className="h-5 w-16 animate-pulse rounded-full bg-[#F1F5F9]" />
                <div className="h-3.5 w-20 animate-pulse rounded-full bg-[#F1F5F9]" />
                <div className="h-8 w-24 animate-pulse rounded-xl bg-[#F1F5F9]" />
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
              <div className="h-[74px] animate-pulse rounded-xl bg-[#F8FAFC]" />
              <div className="h-10 w-full animate-pulse rounded-xl bg-[#F1F5F9]" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default OrdersSkeleton;
