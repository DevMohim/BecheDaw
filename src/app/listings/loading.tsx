import { ListingsGridSkeleton } from "@/components/listings/ListingCardSkeleton";

export default function ListingsLoading() {
  return (
    <main className="min-h-screen bg-[#F8FAFC]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="mb-6 space-y-2">
          <div className="h-8 w-56 animate-pulse rounded-xl bg-[#E2E8F0]" />
          <div className="h-4 w-full max-w-xl animate-pulse rounded-full bg-[#E2E8F0]" />
        </div>

        <div className="mb-5 flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="h-11 flex-1 animate-pulse rounded-xl bg-[#E2E8F0]" />
          <div className="h-11 w-full animate-pulse rounded-xl bg-[#E2E8F0] sm:w-48" />
        </div>

        <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
          <aside className="hidden lg:block">
            <div className="h-[430px] animate-pulse rounded-xl border border-[#E2E8F0] bg-white" />
          </aside>
          <div>
            <div className="mb-3 h-4 w-32 animate-pulse rounded-full bg-[#E2E8F0]" />
            <ListingsGridSkeleton count={9} />
          </div>
        </div>
      </div>
    </main>
  );
}
