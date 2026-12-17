export function CategoryCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-sm">
      <div className="aspect-[16/10] w-full shrink-0 animate-pulse bg-[#F1F5F9]" />
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="h-5 w-3/5 animate-pulse rounded-full bg-[#F1F5F9]" />
        <div className="mt-3 space-y-2">
          <div className="h-3.5 w-full animate-pulse rounded-full bg-[#F1F5F9]" />
          <div className="h-3.5 w-4/5 animate-pulse rounded-full bg-[#F1F5F9]" />
        </div>
        <div className="mt-auto flex items-center justify-between border-t border-[#E2E8F0] pt-4">
          <div className="h-6 w-24 animate-pulse rounded-full bg-[#F1F5F9]" />
          <div className="h-3.5 w-14 animate-pulse rounded-full bg-[#F1F5F9]" />
        </div>
      </div>
    </div>
  );
}

export function CategoryGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-label="Loading categories"
      className="grid auto-rows-fr grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
    >
      {Array.from({ length: count }, (_, index) => (
        <CategoryCardSkeleton key={index} />
      ))}
      <span className="sr-only">Loading categories…</span>
    </div>
  );
}
