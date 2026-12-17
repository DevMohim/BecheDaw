import { ListingsGridSkeleton } from "@/components/listings/ListingCardSkeleton";

export default function CategoryDetailLoading() {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="mb-5 flex items-center gap-2">
          <div className="h-4 w-12 animate-pulse rounded-full bg-[#E2E8F0]" />
          <div className="h-4 w-3 animate-pulse rounded-full bg-[#E2E8F0]" />
          <div className="h-4 w-20 animate-pulse rounded-full bg-[#E2E8F0]" />
          <div className="h-4 w-3 animate-pulse rounded-full bg-[#E2E8F0]" />
          <div className="h-4 w-28 animate-pulse rounded-full bg-[#E2E8F0]" />
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-6 lg:p-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <div className="h-20 w-20 shrink-0 animate-pulse rounded-xl bg-[#F1F5F9]" />
            <div className="min-w-0 flex-1">
              <div className="h-3 w-20 animate-pulse rounded-full bg-[#F1F5F9]" />
              <div className="mt-2.5 h-8 w-56 max-w-full animate-pulse rounded-xl bg-[#F1F5F9]" />
              <div className="mt-3 h-4 w-full max-w-xl animate-pulse rounded-full bg-[#F1F5F9]" />
              <div className="mt-4 h-6 w-28 animate-pulse rounded-full bg-[#F1F5F9]" />
            </div>
            <div className="h-8 w-full shrink-0 animate-pulse rounded-xl bg-[#F1F5F9] sm:w-32" />
          </div>
        </div>

        <div className="mt-7">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="h-5 w-44 animate-pulse rounded-full bg-[#E2E8F0]" />
            <div className="h-10 w-full animate-pulse rounded-xl bg-[#E2E8F0] sm:w-64" />
          </div>
          <ListingsGridSkeleton count={9} />
        </div>
      </div>
    </div>
  );
}
