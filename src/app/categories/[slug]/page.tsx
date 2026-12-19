import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ChevronRight, TriangleAlert } from "lucide-react";

import { getCategoryBySlug } from "@/lib/apiActions/category/category.action";
import { getPublicListings } from "@/lib/apiActions/listing/listing.action";
import { getWishlistIds } from "@/lib/apiActions/wishLists/wishList.Actions";
import { parseListingSort } from "@/lib/listing-sort";
import { CategoryListings } from "@/components/categories/CategoryListings";
import { CategoryGlyph } from "@/components/categories/category-icons";
import { RetryButton } from "@/components/shared/RetryButton";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

// Category counts and listings are live, so render on every request.
export const dynamic = "force-dynamic";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function firstString(value: string | string[] | undefined) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function parsePage(value: string | string[] | undefined) {
  const raw = firstString(value).trim();
  if (!/^\d+$/.test(raw)) return 1;
  const parsed = Number(raw);
  return Number.isSafeInteger(parsed) && parsed >= 1 ? parsed : 1;
}

export async function generateMetadata({
  params,
}: Pick<CategoryPageProps, "params">): Promise<Metadata> {
  const { slug } = await params;
  const result = await getCategoryBySlug(slug);

  if (result.status === "not_found") {
    return { title: "Category Not Found" };
  }

  if (result.status === "error") {
    return {
      title: "Browse Categories",
      description:
        "Explore pre-owned finds by category on BecheDaw. Old Things, New Homes.",
    };
  }

  const category = result.data;
  return {
    title: category.name,
    description:
      category.description ||
      `Browse pre-owned ${category.name} listings on BecheDaw.`,
  };
}

function CategoryLoadError() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 py-12">
      <Card className="w-full max-w-lg">
        <CardContent className="flex flex-col items-center px-6 py-12 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-red-100 text-red-600">
            <TriangleAlert className="h-7 w-7" />
          </span>
          <h1 className="mt-4 font-heading text-xl font-bold text-[#0F172A]">
            Couldn&apos;t load this category
          </h1>
          <p className="mt-1.5 max-w-md text-sm leading-6 text-[#64748B]">
            We couldn&apos;t reach the category service. Make sure the API
            server is running, then try again.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <Button asChild>
              <Link href="/categories">Browse categories</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/listings">Browse all listings</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default async function CategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const categoryResult = await getCategoryBySlug(slug);

  if (categoryResult.status === "not_found") {
    notFound();
  }

  if (categoryResult.status === "error") {
    return (
      <div className="min-h-screen bg-[#F8FAFC]">
        <CategoryLoadError />
      </div>
    );
  }

  const category = categoryResult.data;
  const sort = parseListingSort(query.sort);
  const requestedPage = parsePage(query.page);

  // A 3x3 grid keeps rows balanced and lets smaller categories paginate too.
  const [listingsResult, wishlistIds] = await Promise.all([
    getPublicListings({
      categoryId: category._id,
      sort,
      page: requestedPage > 1 ? String(requestedPage) : undefined,
      limit: "9",
    }),
    getWishlistIds(),
  ]);

  const wishlistIdSet = new Set(wishlistIds);
  const listings = (listingsResult?.data ?? []).map((listing) => ({
    ...listing,
    isInWishlist: wishlistIdSet.has(listing._id),
  }));

  const hasListings = category.listingCount > 0;
  const countLabel = `${category.listingCount} ${
    category.listingCount === 1 ? "listing" : "listings"
  }`;

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <nav aria-label="Breadcrumb" className="mb-5">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-[#64748B]">
            <li>
              <Link
                href="/"
                className="rounded-md transition-colors hover:text-[#15803D] focus-visible:ring-2 focus-visible:ring-[#16A34A]/40 focus-visible:outline-none"
              >
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3.5 w-3.5 text-[#94A3B8]" />
            </li>
            <li>
              <Link
                href="/categories"
                className="rounded-md transition-colors hover:text-[#15803D] focus-visible:ring-2 focus-visible:ring-[#16A34A]/40 focus-visible:outline-none"
              >
                Categories
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3.5 w-3.5 text-[#94A3B8]" />
            </li>
            <li
              aria-current="page"
              className="min-w-0 truncate font-semibold text-[#0F172A]"
            >
              {category.name}
            </li>
          </ol>
        </nav>

        <header className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-6 lg:p-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#16A34A]/15 bg-[#F0FDF4] text-[#16A34A]">
              {category.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={category.image}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <CategoryGlyph
                  slug={category.slug}
                  aria-hidden="true"
                  className="h-9 w-9"
                  strokeWidth={1.75}
                />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold tracking-[0.16em] text-[#15803D] uppercase">
                Category
              </p>
              <h1 className="mt-1 font-heading text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl">
                {category.name}
              </h1>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-[#64748B]">
                {category.description ||
                  `Explore pre-owned ${category.name.toLowerCase()} listings from sellers across Bangladesh.`}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
                <span
                  className={
                    hasListings
                      ? "inline-flex items-center gap-1.5 rounded-full bg-[#F0FDF4] px-2.5 py-1 text-xs font-semibold text-[#15803D]"
                      : "inline-flex items-center gap-1.5 rounded-full bg-[#F1F5F9] px-2.5 py-1 text-xs font-semibold text-[#64748B]"
                  }
                >
                  <span
                    aria-hidden="true"
                    className={
                      hasListings
                        ? "h-1.5 w-1.5 rounded-full bg-[#16A34A]"
                        : "h-1.5 w-1.5 rounded-full bg-[#94A3B8]"
                    }
                  />
                  {countLabel}
                </span>
                <span className="text-xs text-[#94A3B8]">
                  Live total from BecheDaw listings
                </span>
              </div>
            </div>

            <Button
              asChild
              variant="outline"
              size="sm"
              className="w-full shrink-0 self-start sm:w-auto"
            >
              <Link href="/categories">
                <ArrowLeft className="h-4 w-4" />
                All categories
              </Link>
            </Button>
          </div>
        </header>

        <section aria-label={`${category.name} listings`} className="mt-7">
          {listingsResult === null ? (
            <Card>
              <CardContent className="flex flex-col items-center px-6 py-14 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-red-100 text-red-600">
                  <TriangleAlert className="h-7 w-7" />
                </span>
                <h2 className="mt-4 font-heading text-lg font-bold text-[#0F172A]">
                  Couldn&apos;t load listings
                </h2>
                <p className="mt-1 max-w-md text-sm text-[#64748B]">
                  We couldn&apos;t reach the listing service. Make sure the API
                  server is running, then try again.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                  <RetryButton />
                  <Button asChild variant="outline">
                    <Link href="/categories">All categories</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <CategoryListings
              slug={category.slug}
              categoryName={category.name}
              listings={listings}
              total={listingsResult.total}
              page={listingsResult.page}
              totalPages={listingsResult.totalPages}
              limit={listingsResult.limit}
              sort={sort}
            />
          )}
        </section>
      </div>
    </div>
  );
}
