import { OrdersSkeleton } from "@/components/dashboard/OrdersSkeleton";

export default function MyOrdersLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="h-8 w-44 animate-pulse rounded-xl bg-[#E2E8F0]" />
        <div className="h-4 w-72 max-w-full animate-pulse rounded-full bg-[#E2E8F0]" />
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 7 }).map((_, index) => (
            <div
              key={index}
              className="h-7 w-20 animate-pulse rounded-full bg-[#E2E8F0]"
            />
          ))}
        </div>
        <div className="h-11 w-full animate-pulse rounded-xl bg-[#E2E8F0]" />
      </div>

      <OrdersSkeleton rows={5} />
    </div>
  );
}
