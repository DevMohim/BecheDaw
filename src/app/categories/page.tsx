import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  FolderOpen,
  Layers,
  LayoutGrid,
  TriangleAlert,
} from "lucide-react";

import { getCategoriesOverview } from "@/lib/apiActions.ts/category/category.action";
import { CategoryCard } from "@/components/categories/CategoryCard";
import { RetryButton } from "@/components/shared/RetryButton";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

// Listing counts are live, so this route must render on every request.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Browse Categories",
  description:
    "Explore pre-owned electronics, vehicles, furniture, fashion, books and more by category on BecheDaw.",
};

export default async function CategoriesPage() {
  const overview = await getCategoriesOverview();
  const categories = overview.status === "ok" ? overview.data : [];

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <header className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.16em] text-[#15803D] uppercase">
              <LayoutGrid className="h-3.5 w-3.5" />
              Explore by category
            </span>
            <h1 className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl">
              Browse Categories
            </h1>
            <p className="mt-2.5 text-sm leading-6 text-[#64748B] sm:text-base">
              From phones and laptops to furniture and fashion, discover quality
              pre-owned finds from sellers across Bangladesh.
            </p>
          </div>

          {overview.status === "ok" && (
            <div className="inline-flex shrink-0 items-center gap-3 self-start rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 shadow-sm sm:self-auto">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0FDF4] text-[#16A34A]">
                <Layers className="h-5 w-5" />
              </span>
              <span>
                <span className="block font-heading text-xl leading-tight font-extrabold text-[#0F172A]">
                  {categories.length}
                </span>
                <span className="block text-xs font-medium text-[#64748B]">
                  {categories.length === 1 ? "category" : "categories"} to
                  explore
                </span>
              </span>
            </div>
          )}
        </header>

        {overview.status === "error" ? (
          <Card>
            <CardContent className="flex flex-col items-center px-6 py-14 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-red-100 text-red-600">
                <TriangleAlert className="h-7 w-7" />
              </span>
              <h2 className="mt-4 font-heading text-lg font-bold text-[#0F172A]">
                Couldn&apos;t load categories
              </h2>
              <p className="mt-1 max-w-md text-sm text-[#64748B]">
                We couldn&apos;t reach the category service. Make sure the API
                server is running, then try again.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                <RetryButton />
                <Button asChild variant="outline">
                  <Link href="/listings">Browse all listings</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : categories.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center px-6 py-14 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#F0FDF4] text-[#16A34A]">
                <FolderOpen className="h-7 w-7" />
              </span>
              <h2 className="mt-4 font-heading text-lg font-bold text-[#0F172A]">
                No categories yet
              </h2>
              <p className="mt-1 max-w-md text-sm text-[#64748B]">
                Categories will appear here as soon as they are available. In
                the meantime, you can browse every listing on BecheDaw.
              </p>
              <Button asChild className="mt-5">
                <Link href="/listings">Browse all listings</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <section aria-label="Browse categories">
            <div className="grid auto-rows-fr grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {categories.map((category, index) => (
                <CategoryCard
                  key={category._id}
                  category={category}
                  index={index}
                />
              ))}
            </div>

            <div className="mt-7 flex justify-center">
              <Link
                href="/listings"
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-[#15803D] transition-colors hover:bg-[#F0FDF4] focus-visible:ring-2 focus-visible:ring-[#16A34A]/40 focus-visible:ring-offset-2 focus-visible:outline-none"
              >
                Looking for something else? Browse all listings
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
