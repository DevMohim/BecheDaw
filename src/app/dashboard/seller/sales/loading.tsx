import { SellerSalesSkeleton } from "@/components/dashboard/SellerSalesSkeleton";

export default function SellerSalesLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <div className="h-8 w-36 animate-pulse rounded-xl bg-[#E2E8F0]" />
          <div className="h-5 w-28 animate-pulse rounded-full bg-[#E2E8F0]" />
        </div>
        <div className="h-4 w-80 max-w-full animate-pulse rounded-full bg-[#E2E8F0]" />
      </div>

      <SellerSalesSkeleton rows={5} />
    </div>
  );
}
