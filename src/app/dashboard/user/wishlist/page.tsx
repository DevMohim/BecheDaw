import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Bookmark, TriangleAlert } from "lucide-react";

import { getMyWishlist } from "@/lib/apiActions/wishLists/wishList.Actions";
import { RetryButton } from "@/components/shared/RetryButton";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { WishlistGrid } from "./WishlistGrid";

export const metadata: Metadata = { title: "My Wishlist" };

export const dynamic = "force-dynamic";

export default async function DashboardWishlistPage() {
  const result = await getMyWishlist();
  const listings = result.status === "ok" ? result.data : [];

  if (result.status === "error" && result.code === "UNAUTHORIZED") {
    redirect("/login");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-[#0F172A]">
            My Wishlist
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            {listings.length}{" "}
            {listings.length === 1 ? "listing saved" : "listings saved"} for
            later.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/listings">
            <Bookmark className="h-4 w-4" />
            Browse listings
          </Link>
        </Button>
      </div>

      {result.status === "error" ? (
        <Card>
          <CardContent className="flex flex-col items-center px-6 py-14 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-red-100 text-red-600">
              <TriangleAlert className="h-7 w-7" />
            </span>
            <h2 className="mt-4 font-heading text-lg font-bold text-[#0F172A]">
              Couldn&apos;t load your wishlist
            </h2>
            <p className="mt-1 max-w-md text-sm text-[#64748B]">
              {result.message}
            </p>
            <RetryButton className="mt-5" />
          </CardContent>
        </Card>
      ) : (
        <WishlistGrid listings={listings} />
      )}
    </div>
  );
}
