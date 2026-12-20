import type { Metadata } from "next";
import { TriangleAlert } from "lucide-react";

import {
  getCategories,
  getPublicListings,
} from "@/lib/apiActions/listing/listing.action";
import { getWishlistIds } from "@/lib/apiActions/wishLists/wishList.Actions";
import ListingsBrowser from "@/components/listings/ListingsBrowser";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Browse Listings",
  description:
    "Browse pre-owned electronics, vehicles, furniture, fashion, books and more on BecheDaw.",
};

const SORT_VALUES = ["newest", "price_asc", "price_desc", "popular"] as const;
type SortValue = (typeof SORT_VALUES)[number];

const CONDITION_VALUES = ["new", "like-new", "used", "refurbished"] as const;

function firstString(value: string | string[] | undefined) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function cleanNumber(value: string) {
  if (!value.trim()) return "";
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? String(parsed) : "";
}

export default async function ListingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;

  // `q` is canonical; `search` is accepted as a legacy alias for old links.
  const q = firstString(params.q || params.search).trim();
  const categoryId = firstString(params.categoryId).trim();
  const rawCondition = firstString(params.condition).toLowerCase();
  const condition = (CONDITION_VALUES as readonly string[]).includes(
    rawCondition,
  )
    ? rawCondition
    : "";
  const location = firstString(params.location).trim();
  const minPrice = cleanNumber(firstString(params.minPrice));
  const maxPrice = cleanNumber(firstString(params.maxPrice));
  const rawSort = firstString(params.sort).toLowerCase();
  const sort: SortValue = (SORT_VALUES as readonly string[]).includes(rawSort)
    ? (rawSort as SortValue)
    : "newest";
  const page = firstString(params.page);

  const [result, categories, wishlistIds] = await Promise.all([
    getPublicListings({
      q: q || undefined,
      categoryId: categoryId || undefined,
      condition: condition || undefined,
      location: location || undefined,
      minPrice: minPrice || undefined,
      maxPrice: maxPrice || undefined,
      sort,
      page: page || undefined,
    }),
    getCategories(),
    getWishlistIds(),
  ]);

  const apiUnavailable = result === null;
  const wishlistIdSet = new Set(wishlistIds);
  const listings = (result?.data ?? []).map((listing) => ({
    ...listing,
    isInWishlist: wishlistIdSet.has(listing._id),
  }));

  return (
    <main className="min-h-screen bg-[#F8FAFC]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="mb-6">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
            Browse Listings
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#64748B]">
            Discover quality pre-owned items from verified sellers across
            Bangladesh. Search, filter and sort to find your next great deal.
          </p>
        </div>

        {apiUnavailable ? (
          <Card>
            <CardContent className="flex flex-col items-center px-6 py-14 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-600">
                <TriangleAlert className="h-7 w-7" />
              </span>
              <h2 className="mt-4 font-heading text-lg font-bold text-[#0F172A]">
                Couldn&apos;t load listings
              </h2>
              <p className="mt-1 max-w-md text-sm text-[#64748B]">
                We couldn&apos;t reach the listing service. Make sure the API
                server is running, then refresh this page.
              </p>
            </CardContent>
          </Card>
        ) : (
          <ListingsBrowser
            listings={listings}
            total={result?.total ?? 0}
            page={result?.page ?? 1}
            totalPages={result?.totalPages ?? 0}
            limit={result?.limit ?? 12}
            categories={categories}
            initialFilters={{
              q,
              categoryId,
              condition,
              location,
              minPrice,
              maxPrice,
              sort,
            }}
          />
        )}
      </div>
    </main>
  );
}
