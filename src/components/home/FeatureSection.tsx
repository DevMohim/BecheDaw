import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { getFeaturedListings } from "@/lib/apiActions/listing/listing.action";
import { getWishlistIds } from "@/lib/apiActions/wishLists/wishList.Actions";
import { RetryButton } from "@/components/shared/RetryButton";
import { FeaturedListingsGrid } from "./FeaturedListingsGrid";

const FEATURED_LIMIT = 8;

export default async function FeaturedListingsSection() {
  const [result, wishlistIds] = await Promise.all([
    getFeaturedListings(FEATURED_LIMIT),
    getWishlistIds(),
  ]);
  const wishlistIdSet = new Set(wishlistIds);
  const listings = (result.status === "ok" ? result.data : [])
    .slice(0, FEATURED_LIMIT)
    .map((listing) => ({
      ...listing,
      isInWishlist: wishlistIdSet.has(listing._id),
    }));

  return (
    <section className="bg-[#F8FAFC] py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-sm font-semibold tracking-wider text-[#16A34A] uppercase">
              Featured
            </span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl">
              Handpicked deals
            </h2>
            <p className="mt-3 max-w-xl text-base text-[#64748B]">
              Our newest featured pre-owned items, chosen for quality and value.
            </p>
          </div>

          <Link
            href="/listings"
            className="inline-flex w-fit items-center justify-center gap-2 rounded-xl border border-[#16A34A] bg-white px-5 py-2.5 text-sm font-semibold text-[#15803D] shadow-sm transition-colors hover:bg-[#16A34A] hover:text-white focus-visible:ring-2 focus-visible:ring-[#16A34A] focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            Browse All Listings
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>

        {/* Body */}
        {result.status === "error" ? (
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm">
            <p className="font-semibold text-[#0F172A]">
              Featured listings load করা যায়নি।
            </p>
            <p className="mt-1 text-sm text-[#64748B]">
              একটু পরে আবার চেষ্টা করুন।
            </p>
            <RetryButton label="আবার চেষ্টা করুন" className="mt-4" />
          </div>
        ) : listings.length === 0 ? (
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm">
            <p className="font-semibold text-[#0F172A]">
              এখনো কোনো featured listing নেই।
            </p>
            <Link
              href="/listings"
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D] hover:text-[#16A34A]"
            >
              সব listing দেখুন
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <FeaturedListingsGrid listings={listings} />
        )}
      </div>
    </section>
  );
}
