export const LISTING_SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "popular", label: "Most viewed" },
] as const;

export type ListingSort = (typeof LISTING_SORT_OPTIONS)[number]["value"];

export const DEFAULT_LISTING_SORT: ListingSort = "newest";

const SORT_VALUES = new Set<string>(
  LISTING_SORT_OPTIONS.map((option) => option.value),
);

export function parseListingSort(
  value: string | string[] | undefined,
): ListingSort {
  const raw = (Array.isArray(value) ? value[0] : value)?.trim().toLowerCase();
  return raw && SORT_VALUES.has(raw) ? (raw as ListingSort) : DEFAULT_LISTING_SORT;
}
