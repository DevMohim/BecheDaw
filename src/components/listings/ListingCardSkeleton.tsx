export function ListingCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-sm">
      <div className="aspect-[4/3] w-full animate-pulse bg-[#F1F5F9]" />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="h-3 w-20 animate-pulse rounded-full bg-[#F1F5F9]" />
        <div className="space-y-2">
          <div className="h-4 w-full animate-pulse rounded-full bg-[#F1F5F9]" />
          <div className="h-4 w-2/3 animate-pulse rounded-full bg-[#F1F5F9]" />
        </div>
        <div className="h-5 w-28 animate-pulse rounded-full bg-[#F1F5F9]" />
        <div className="mt-auto space-y-2 border-t border-[#E2E8F0] pt-3">
          <div className="h-3 w-32 animate-pulse rounded-full bg-[#F1F5F9]" />
          <div className="h-9 w-full animate-pulse rounded-xl bg-[#F1F5F9]" />
        </div>
      </div>
    </div>
  );
}

export function ListingsGridSkeleton({ count = 9 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }, (_, index) => (
        <ListingCardSkeleton key={index} />
      ))}
    </div>
  );
}
