import { CategoryGridSkeleton } from "@/components/categories/CategoryCardSkeleton";

export default function CategoriesLoading() {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="w-full max-w-2xl">
            <div className="h-3.5 w-40 animate-pulse rounded-full bg-[#E2E8F0]" />
            <div className="mt-3 h-9 w-64 max-w-full animate-pulse rounded-xl bg-[#E2E8F0]" />
            <div className="mt-3 h-4 w-full animate-pulse rounded-full bg-[#E2E8F0]" />
            <div className="mt-2 h-4 w-3/4 animate-pulse rounded-full bg-[#E2E8F0]" />
          </div>
          <div className="h-[68px] w-48 shrink-0 animate-pulse rounded-xl border border-[#E2E8F0] bg-white" />
        </div>

        <CategoryGridSkeleton count={8} />
      </div>
    </div>
  );
}
