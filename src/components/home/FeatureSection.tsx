import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { getFeaturedListings } from "@/lib/apiActions/listing/listing.action";
import { getWishlistIds } from "@/lib/apiActions/wishLists/wishList.Actions";
import { RetryButton } from "@/components/shared/RetryButton";
import { FeaturedListingsGrid } from "./FeaturedListingsGrid";
import {
  FeaturedReveal,
  FeaturedSectionHeader,
} from "./FeaturedSectionMotion";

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
        <FeaturedSectionHeader />

        {/* Body */}
        {result.status === "error" ? (
          <FeaturedReveal className="rounded-xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm">
            <p className="font-semibold text-[#0F172A]">
              Featured listings load করা যায়নি।
            </p>
            <p className="mt-1 text-sm text-[#64748B]">
              একটু পরে আবার চেষ্টা করুন।
            </p>
            <RetryButton label="আবার চেষ্টা করুন" className="mt-4" />
          </FeaturedReveal>
        ) : listings.length === 0 ? (
          <FeaturedReveal className="rounded-xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm">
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
          </FeaturedReveal>
        ) : (
          <FeaturedListingsGrid listings={listings} />
        )}
      </div>
    </section>
  );
}
