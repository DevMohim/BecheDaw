"use client";

import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  PackageOpen,
  SlidersHorizontal,
} from "lucide-react";

import type { PublicListing } from "@/lib/apiActions.ts/listing/listing.action";
import { buildCategoryPath } from "@/lib/category-url";
import { LISTING_SORT_OPTIONS, type ListingSort } from "@/lib/listing-sort";
import { cn } from "@/lib/utils";
import { ListingCard } from "@/components/listings/ListingCard";
import { ListingsGridSkeleton } from "@/components/listings/ListingCardSkeleton";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

function getPageItems(current: number, total: number) {
  const pages = new Set<number>([1, total]);
  for (let p = current - 1; p <= current + 1; p += 1) {
    if (p >= 1 && p <= total) pages.add(p);
  }
  const sorted = Array.from(pages).sort((a, b) => a - b);
  const items: (number | "ellipsis")[] = [];
  sorted.forEach((page, index) => {
    if (index > 0 && page - sorted[index - 1] > 1) items.push("ellipsis");
    items.push(page);
  });
  return items;
}

function CategoryPagination({
  currentPage,
  totalPages,
  onPageChange,
}: {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;
  const items = getPageItems(currentPage, totalPages);

  return (
    <nav
      aria-label="Category pagination"
      className="mt-8 flex flex-wrap items-center justify-center gap-1.5"
    >
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(currentPage - 1)}
      >
        <ChevronLeft className="h-4 w-4" />
        Prev
      </Button>
      {items.map((item, index) =>
        item === "ellipsis" ? (
          <span
            key={`ellipsis-${index}`}
            className="px-1.5 text-sm text-[#94A3B8]"
            aria-hidden="true"
          >
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => onPageChange(item)}
            aria-label={`Page ${item}`}
            aria-current={item === currentPage ? "page" : undefined}
            className={cn(
              "h-9 min-w-9 rounded-xl border px-3 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-[#16A34A]/40 focus-visible:ring-offset-2 focus-visible:outline-none",
              item === currentPage
                ? "border-[#16A34A] bg-[#16A34A] text-white"
                : "border-[#E2E8F0] bg-white text-[#475569] hover:border-[#16A34A]/40 hover:text-[#0F172A]",
            )}
          >
            {item}
          </button>
        ),
      )}
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(currentPage + 1)}
      >
        Next
        <ChevronRight className="h-4 w-4" />
      </Button>
    </nav>
  );
}

export function CategoryListings({
  slug,
  categoryName,
  listings,
  total,
  page,
  totalPages,
  limit,
  sort,
}: {
  slug: string;
  categoryName: string;
  listings: PublicListing[];
  total: number;
  page: number;
  totalPages: number;
  limit: number;
  sort: ListingSort;
}) {
  const router = useRouter();
  const resultsRef = useRef<HTMLDivElement>(null);
  const [isPending, startTransition] = useTransition();

  // Keep the select responsive during the transition, then re-sync with the
  // server-provided sort (including browser back/forward navigation).
  const [selectedSort, setSelectedSort] = useState<ListingSort>(sort);
  const [prevSort, setPrevSort] = useState<ListingSort>(sort);
  if (sort !== prevSort) {
    setPrevSort(sort);
    setSelectedSort(sort);
  }

  const navigate = (nextSort: ListingSort, nextPage: number) => {
    const href = buildCategoryPath(slug, { sort: nextSort, page: nextPage });
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    startTransition(() => {
      router.push(href, { scroll: false });
    });

    resultsRef.current?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  const firstItem = total === 0 ? 0 : (page - 1) * limit + 1;
  const lastItem = Math.min(page * limit, total);
  const listingLabel = total === 1 ? "listing" : "listings";

  return (
    <div ref={resultsRef} className="scroll-mt-24">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p
          aria-live="polite"
          className="text-sm text-[#64748B]"
        >
          {isPending ? (
            <span className="inline-flex items-center gap-1.5 font-medium text-[#16A34A]">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Updating listings…
            </span>
          ) : total === 0 ? (
            <>
              <span className="font-semibold text-[#0F172A]">0</span> listings
            </>
          ) : (
            <>
              Showing{" "}
              <span className="font-semibold text-[#0F172A]">
                {firstItem}–{lastItem}
              </span>{" "}
              of <span className="font-semibold text-[#0F172A]">{total}</span>{" "}
              {listingLabel}
            </>
          )}
        </p>

        {total > 0 && (
          <div className="flex items-center gap-2">
            <label
              htmlFor="category-sort"
              className="shrink-0 text-xs font-semibold tracking-wide text-[#475569] uppercase"
            >
              Sort by
            </label>
            <div className="relative flex-1 sm:flex-none">
              <SlidersHorizontal className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
              <select
                id="category-sort"
                value={selectedSort}
                disabled={isPending}
                onChange={(event) => {
                  const nextSort = event.target.value as ListingSort;
                  setSelectedSort(nextSort);
                  navigate(nextSort, 1);
                }}
                className="h-10 w-full appearance-none rounded-xl border border-[#E2E8F0] bg-white pr-8 pl-9 text-sm font-medium text-[#0F172A] shadow-sm outline-none transition-colors focus:border-[#16A34A] focus:ring-2 focus:ring-[#16A34A]/20 disabled:cursor-wait disabled:opacity-60 sm:w-56"
              >
                {LISTING_SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      <div aria-busy={isPending}>
        {isPending ? (
          <ListingsGridSkeleton count={Math.min(limit, 9)} />
        ) : listings.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center px-6 py-14 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#F0FDF4] text-[#16A34A]">
                <PackageOpen className="h-7 w-7" />
              </span>
              <h2 className="mt-4 font-heading text-lg font-bold text-[#0F172A]">
                No listings in {categoryName} yet
              </h2>
              <p className="mt-1 max-w-md text-sm text-[#64748B]">
                New items are added regularly. Explore other categories or
                browse everything available on BecheDaw.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                <Button asChild>
                  <Link href="/listings">Browse all listings</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/categories">Explore categories</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid auto-rows-fr grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {listings.map((listing) => (
              <ListingCard key={listing._id} listing={listing} />
            ))}
          </div>
        )}
      </div>

      {!isPending && listings.length > 0 && (
        <CategoryPagination
          currentPage={page}
          totalPages={totalPages}
          onPageChange={(nextPage) => navigate(selectedSort, nextPage)}
        />
      )}
    </div>
  );
}
