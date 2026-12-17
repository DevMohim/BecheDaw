import { cache } from "react";

export interface PublicCategory {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image: string | null;
  listingCount: number;
}

export type CategoriesOverviewResult =
  | { status: "ok"; data: PublicCategory[] }
  | { status: "error" };

export type CategoryResult =
  | { status: "ok"; data: PublicCategory }
  | { status: "not_found" }
  | { status: "error" };

interface CategoryListResponse {
  success?: boolean;
  data?: PublicCategory[];
}

interface CategoryResponse {
  success?: boolean;
  data?: PublicCategory;
}

/**
 * Public category directory with live listing counts. Failures are returned
 * explicitly so the page can distinguish an empty directory from an outage.
 */
export const getCategoriesOverview =
  async (): Promise<CategoriesOverviewResult> => {
    try {
      const res = await fetch(`${process.env.BASE_API_URL}/api/v1/categories`, {
        cache: "no-store",
      });

      if (!res.ok) {
        throw new Error(`Get categories api responded with ${res.status}`);
      }

      const body = (await res.json()) as CategoryListResponse;
      if (!body.success || !Array.isArray(body.data)) {
        throw new Error("Get categories api returned an invalid response");
      }

      return { status: "ok", data: body.data };
    } catch (err) {
      console.log("get categories overview error", err);
      return { status: "error" };
    }
  };

const fetchCategoryBySlug = async (slug: string): Promise<CategoryResult> => {
  const normalizedSlug = slug.trim().toLowerCase();
  if (!normalizedSlug) return { status: "not_found" };

  try {
    const res = await fetch(
      `${process.env.BASE_API_URL}/api/v1/categories/${encodeURIComponent(normalizedSlug)}`,
      { cache: "no-store" },
    );

    if (res.status === 404) {
      return { status: "not_found" };
    }

    if (!res.ok) {
      throw new Error(`Get category api responded with ${res.status}`);
    }

    const body = (await res.json()) as CategoryResponse;
    if (!body.success || !body.data) {
      throw new Error("Get category api returned an invalid response");
    }

    return { status: "ok", data: body.data };
  } catch (err) {
    console.log("get category by slug error", err);
    return { status: "error" };
  }
};

/**
 * Request-level memoization keeps generateMetadata and the page on a single
 * category lookup during the same render.
 */
export const getCategoryBySlug = cache(fetchCategoryBySlug);
