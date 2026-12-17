import {
  DEFAULT_LISTING_SORT,
  type ListingSort,
} from "@/lib/listing-sort";

export function buildCategoryPath(
  slug: string,
  options: { sort?: ListingSort; page?: number } = {},
) {
  const params = new URLSearchParams();
  const sort = options.sort ?? DEFAULT_LISTING_SORT;

  if (sort !== DEFAULT_LISTING_SORT) params.set("sort", sort);
  if (options.page && options.page > 1) params.set("page", String(options.page));

  const query = params.toString();
  return `/categories/${encodeURIComponent(slug)}${query ? `?${query}` : ""}`;
}
