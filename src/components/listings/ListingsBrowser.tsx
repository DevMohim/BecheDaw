"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Filter,
  Loader2,
  MapPin,
  Search,
  SearchX,
  SlidersHorizontal,
  X,
} from "lucide-react";

import { cn } from "@/lib/utils";
import type {
  Category,
  PublicListing,
} from "@/lib/apiActions.ts/listing/listing.action";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ListingsGridSkeleton } from "./ListingCardSkeleton";

const CONDITION_LABELS: Record<string, string> = {
  new: "New",
  "like-new": "Like new",
  used: "Used",
  refurbished: "Refurbished",
};

const CONDITION_BADGE: Record<
  string,
  "default" | "pending" | "muted" | "outline"
> = {
  new: "default",
  "like-new": "outline",
  used: "muted",
  refurbished: "outline",
};

// "Like new" stays readable on top of photos: white capsule, green text.
const CONDITION_BADGE_CLASS: Record<string, string> = {
  "like-new":
    "border-[#16A34A]/40 bg-white text-[#15803D] shadow-sm hover:bg-white",
};

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "popular", label: "Most viewed" },
] as const;

const CONDITION_OPTIONS = [
  { value: "", label: "All" },
  { value: "new", label: "New" },
  { value: "like-new", label: "Like new" },
  { value: "used", label: "Used" },
  { value: "refurbished", label: "Refurbished" },
] as const;

type SortValue = (typeof SORT_OPTIONS)[number]["value"];

interface FilterValues {
  q: string;
  categoryId: string;
  condition: string;
  location: string;
  minPrice: string;
  maxPrice: string;
  sort: SortValue;
}

function buildUrl(
  pathname: string,
  filters: FilterValues,
  page: number,
  limit: number,
) {
  const params = new URLSearchParams();
  if (filters.q.trim()) params.set("q", filters.q.trim());
  if (filters.categoryId) params.set("categoryId", filters.categoryId);
  if (filters.condition) params.set("condition", filters.condition);
  if (filters.location.trim()) params.set("location", filters.location.trim());
  if (filters.minPrice.trim()) params.set("minPrice", filters.minPrice.trim());
  if (filters.maxPrice.trim()) params.set("maxPrice", filters.maxPrice.trim());
  if (filters.sort !== "newest") params.set("sort", filters.sort);
  if (page > 1) params.set("page", String(page));
  if (limit !== 12) params.set("limit", String(limit));
  const qs = params.toString();
  return qs ? `${pathname}?${qs}` : pathname;
}

function formatPrice(price: number) {
  return `৳${price.toLocaleString("en-US")}`;
}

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

function ListingCard({ listing }: { listing: PublicListing }) {
  const cover = listing.images[0];
  const conditionVariant = CONDITION_BADGE[listing.condition] ?? "outline";

  return (
    <Card className="group flex h-full flex-col overflow-hidden transition-shadow hover:shadow-md">
      <Link
        href={`/listings/${listing._id}`}
        aria-label={`View ${listing.title}`}
        className="relative block aspect-[4/3] w-full shrink-0 overflow-hidden bg-[#F1F5F9]"
      >
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cover}
            alt={listing.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-[#94A3B8]">
            <SearchX className="h-8 w-8" />
          </span>
        )}
        <span className="absolute top-2.5 left-2.5">
          <Badge
            variant={conditionVariant}
            className={CONDITION_BADGE_CLASS[listing.condition]}
          >
            {CONDITION_LABELS[listing.condition] ?? listing.condition}
          </Badge>
        </span>
        {listing.isFeatured && (
          <span className="absolute top-2.5 right-2.5">
            <Badge variant="pending">Featured</Badge>
          </span>
        )}
      </Link>

      <CardContent className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-[11px] font-semibold tracking-wide text-[#64748B] uppercase">
          {listing.categoryName}
        </p>
        <Link
          href={`/listings/${listing._id}`}
          className="line-clamp-2 font-heading text-sm font-bold leading-snug text-[#0F172A] transition-colors hover:text-[#15803D]"
        >
          {listing.title}
        </Link>
        <p className="font-heading text-lg font-extrabold text-[#16A34A]">
          {formatPrice(listing.price)}
        </p>

        <div className="mt-auto space-y-2 border-t border-[#E2E8F0] pt-3 text-xs text-[#64748B]">
          <p className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{listing.location}</span>
          </p>
          <p className="flex items-center gap-1.5">
            <Eye className="h-3.5 w-3.5 shrink-0" />
            <span>
              {listing.views} {listing.views === 1 ? "view" : "views"}
            </span>
          </p>
          <Button asChild variant="outline" size="sm" className="mt-1 w-full">
            <Link href={`/listings/${listing._id}`}>View Details</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function FilterFields({
  filters,
  categories,
  isPending,
  onPatch,
  onApplyPrices,
  onClear,
}: {
  filters: FilterValues;
  categories: Category[];
  isPending: boolean;
  onPatch: (patch: Partial<FilterValues>) => void;
  onApplyPrices: () => void;
  onClear: () => void;
}) {
  return (
    <div className="space-y-6">
      {/* Category */}
      <div className="space-y-1.5">
        <label
          htmlFor="filter-category"
          className="text-xs font-semibold tracking-wide text-[#475569] uppercase"
        >
          Category
        </label>
        <select
          id="filter-category"
          value={filters.categoryId}
          onChange={(event) => onPatch({ categoryId: event.target.value })}
          className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A] outline-none transition-colors focus:border-[#16A34A] focus:ring-2 focus:ring-[#16A34A]/20"
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category._id} value={category._id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      {/* Condition */}
      <div className="space-y-2">
        <p className="text-xs font-semibold tracking-wide text-[#475569] uppercase">
          Condition
        </p>
        <div className="flex flex-wrap gap-1.5">
          {CONDITION_OPTIONS.map((option) => {
            const active = filters.condition === option.value;
            return (
              <button
                key={option.value || "all"}
                type="button"
                onClick={() => onPatch({ condition: option.value })}
                aria-pressed={active}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                  active
                    ? "border-[#16A34A] bg-[#16A34A] text-white"
                    : "border-[#E2E8F0] bg-white text-[#475569] hover:border-[#16A34A]/40 hover:text-[#0F172A]",
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Price range */}
      <div className="space-y-2">
        <p className="text-xs font-semibold tracking-wide text-[#475569] uppercase">
          Price range (৳)
        </p>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={0}
            inputMode="numeric"
            value={filters.minPrice}
            onChange={(event) => onPatch({ minPrice: event.target.value })}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                onApplyPrices();
              }
            }}
            placeholder="Min"
            aria-label="Minimum price"
            className="h-10 w-full min-w-0 rounded-xl border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A] outline-none transition-colors placeholder:text-[#94A3B8] focus:border-[#16A34A] focus:ring-2 focus:ring-[#16A34A]/20"
          />
          <span className="text-[#94A3B8]">–</span>
          <input
            type="number"
            min={0}
            inputMode="numeric"
            value={filters.maxPrice}
            onChange={(event) => onPatch({ maxPrice: event.target.value })}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                onApplyPrices();
              }
            }}
            placeholder="Max"
            aria-label="Maximum price"
            className="h-10 w-full min-w-0 rounded-xl border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A] outline-none transition-colors placeholder:text-[#94A3B8] focus:border-[#16A34A] focus:ring-2 focus:ring-[#16A34A]/20"
          />
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="w-full"
          disabled={isPending}
          onClick={onApplyPrices}
        >
          Apply price
        </Button>
      </div>

      {/* Location */}
      <div className="space-y-1.5">
        <label
          htmlFor="filter-location"
          className="text-xs font-semibold tracking-wide text-[#475569] uppercase"
        >
          Location
        </label>
        <input
          id="filter-location"
          type="text"
          value={filters.location}
          onChange={(event) => onPatch({ location: event.target.value })}
          placeholder="e.g. Dhanmondi, Dhaka"
          className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A] outline-none transition-colors placeholder:text-[#94A3B8] focus:border-[#16A34A] focus:ring-2 focus:ring-[#16A34A]/20"
        />
      </div>

      <Button
        type="button"
        variant="outline"
        className="w-full"
        onClick={onClear}
      >
        <X className="h-4 w-4" />
        Clear filters
      </Button>
    </div>
  );
}

function Pagination({
  page,
  totalPages,
  isPending,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  isPending: boolean;
  onPageChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;
  const items = getPageItems(page, totalPages);

  return (
    <nav
      aria-label="Pagination"
      className="mt-8 flex flex-wrap items-center justify-center gap-1.5"
    >
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={page <= 1 || isPending}
        onClick={() => onPageChange(page - 1)}
      >
        <ChevronLeft className="h-4 w-4" />
        Prev
      </Button>
      {items.map((item, index) =>
        item === "ellipsis" ? (
          <span
            key={`ellipsis-${index}`}
            className="px-1.5 text-sm text-[#94A3B8]"
          >
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => onPageChange(item)}
            aria-current={item === page ? "page" : undefined}
            disabled={isPending}
            className={cn(
              "h-9 min-w-9 rounded-xl border px-3 text-sm font-semibold transition-colors",
              item === page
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
        disabled={page >= totalPages || isPending}
        onClick={() => onPageChange(page + 1)}
      >
        Next
        <ChevronRight className="h-4 w-4" />
      </Button>
    </nav>
  );
}

export default function ListingsBrowser({
  listings,
  total,
  page,
  totalPages,
  limit,
  categories,
  initialFilters,
}: {
  listings: PublicListing[];
  total: number;
  page: number;
  totalPages: number;
  limit: number;
  categories: Category[];
  initialFilters: FilterValues;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [filters, setFilters] = useState<FilterValues>(initialFilters);
  const [prevInitial, setPrevInitial] = useState(initialFilters);
  const [filtersOpen, setFiltersOpen] = useState(false);

  if (JSON.stringify(initialFilters) !== JSON.stringify(prevInitial)) {
    setPrevInitial(initialFilters);
    setFilters(initialFilters);
  }

  const navigate = (nextFilters: FilterValues, nextPage: number) => {
    startTransition(() => {
      router.replace(buildUrl(pathname, nextFilters, nextPage, limit), {
        scroll: nextPage !== page,
      });
    });
  };

  // Debounced search into the URL (all filtering happens on the server).
  useEffect(() => {
    const trimmed = filters.q.trim();
    if (trimmed === initialFilters.q) return;
    const timer = setTimeout(() => {
      navigate(filters, 1);
    }, 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.q, initialFilters.q]);

  // Debounced location input.
  useEffect(() => {
    const trimmed = filters.location.trim();
    if (trimmed === initialFilters.location.trim()) return;
    const timer = setTimeout(() => {
      navigate(filters, 1);
    }, 500);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.location, initialFilters.location]);

  const patchFilters = (patch: Partial<FilterValues>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const applyInstant = (patch: Partial<FilterValues>) => {
    const next = { ...filters, ...patch };
    setFilters(next);
    navigate(next, 1);
  };

  const applyPrices = () => {
    navigate(filters, 1);
  };

  const clearFilters = () => {
    const cleared: FilterValues = {
      q: "",
      categoryId: "",
      condition: "",
      location: "",
      minPrice: "",
      maxPrice: "",
      sort: filters.sort,
    };
    setFilters(cleared);
    navigate(cleared, 1);
  };

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.categoryId) count += 1;
    if (filters.condition) count += 1;
    if (filters.location.trim()) count += 1;
    if (filters.minPrice.trim() || filters.maxPrice.trim()) count += 1;
    return count;
  }, [filters]);

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input
            type="search"
            value={filters.q}
            onChange={(event) => patchFilters({ q: event.target.value })}
            placeholder="Search listings by title or description…"
            aria-label="Search listings"
            className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-white pr-3 pl-9 text-sm text-[#0F172A] shadow-sm outline-none transition-colors placeholder:text-[#94A3B8] focus:border-[#16A34A] focus:ring-2 focus:ring-[#16A34A]/20"
          />
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            className="h-11 lg:hidden"
            onClick={() => setFiltersOpen(true)}
          >
            <Filter className="h-4 w-4" />
            Filters
            {activeFilterCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#16A34A] px-1.5 text-[10px] font-bold text-white">
                {activeFilterCount}
              </span>
            )}
          </Button>

          <div className="relative">
            <SlidersHorizontal className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <select
              value={filters.sort}
              onChange={(event) =>
                applyInstant({ sort: event.target.value as SortValue })
              }
              aria-label="Sort listings"
              className="h-11 w-full appearance-none rounded-xl border border-[#E2E8F0] bg-white pr-8 pl-9 text-sm font-medium text-[#0F172A] shadow-sm outline-none transition-colors focus:border-[#16A34A] focus:ring-2 focus:ring-[#16A34A]/20 sm:w-auto"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        {/* Desktop filter sidebar */}
        <aside className="hidden lg:block">
          <Card className="sticky top-24 p-5">
            <div className="mb-4 flex items-center gap-2">
              <Filter className="h-4 w-4 text-[#16A34A]" />
              <h2 className="font-heading text-sm font-bold text-[#0F172A]">
                Filters
              </h2>
            </div>
            <FilterFields
              filters={filters}
              categories={categories}
              isPending={isPending}
              onPatch={patchFilters}
              onApplyPrices={applyPrices}
              onClear={clearFilters}
            />
          </Card>
        </aside>

        {/* Results */}
        <div>
          <div className="mb-3 flex items-center justify-between gap-2 text-sm">
            <p className="text-[#64748B]">
              {isPending ? (
                <span className="inline-flex items-center gap-1.5 font-medium text-[#16A34A]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Updating results…
                </span>
              ) : (
                <>
                  <span className="font-semibold text-[#0F172A]">{total}</span>{" "}
                  {total === 1 ? "listing" : "listings"} found
                </>
              )}
            </p>
            {totalPages > 1 && (
              <p className="text-xs text-[#94A3B8]">
                Page {page} of {totalPages}
              </p>
            )}
          </div>

          {isPending ? (
            <ListingsGridSkeleton count={limit > 9 ? 9 : limit} />
          ) : listings.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center px-6 py-14 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F1F5F9] text-[#64748B]">
                  <SearchX className="h-7 w-7" />
                </span>
                <h2 className="mt-4 font-heading text-lg font-bold text-[#0F172A]">
                  No listings match your filters
                </h2>
                <p className="mt-1 max-w-md text-sm text-[#64748B]">
                  Try a different search term or price range, or clear the
                  filters to browse everything on BecheDaw.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  className="mt-5"
                  onClick={clearFilters}
                >
                  <X className="h-4 w-4" />
                  Clear all filters
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {listings.map((listing) => (
                <ListingCard key={listing._id} listing={listing} />
              ))}
            </div>
          )}

          <Pagination
            page={page}
            totalPages={totalPages}
            isPending={isPending}
            onPageChange={(nextPage) => {
              navigate(filters, nextPage);
              if (typeof window !== "undefined") {
                window.scrollTo({ top: 0, behavior: "smooth" });
              }
            }}
          />
        </div>
      </div>

      {/* Mobile filter drawer */}
      <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
        <SheetContent
          side="left"
          className="w-full max-w-sm gap-0 overflow-y-auto p-0"
        >
          <SheetHeader className="border-b border-[#E2E8F0] px-5 py-4 pr-12">
            <SheetTitle className="font-heading text-base font-bold text-[#0F172A]">
              Filters
            </SheetTitle>
          </SheetHeader>
          <div className="flex-1 px-5 py-5">
            <FilterFields
              filters={filters}
              categories={categories}
              isPending={isPending}
              onPatch={patchFilters}
              onApplyPrices={applyPrices}
              onClear={clearFilters}
            />
          </div>
          <div className="border-t border-[#E2E8F0] p-4">
            <Button
              type="button"
              className="w-full"
              onClick={() => setFiltersOpen(false)}
            >
              Show results
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
