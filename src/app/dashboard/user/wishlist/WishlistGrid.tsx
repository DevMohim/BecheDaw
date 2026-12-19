"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";

import type { PublicListing } from "@/lib/apiActions/listing/listing.action";
import { ListingCard } from "@/components/listings/ListingCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function WishlistGrid({ listings }: { listings: PublicListing[] }) {
  const [items, setItems] = useState(listings);

  if (items.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center px-6 py-14 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F0FDF4] text-[#16A34A]">
            <Heart className="h-7 w-7" />
          </span>
          <h2 className="mt-4 font-heading text-lg font-bold text-[#0F172A]">
            Your wishlist is empty
          </h2>
          <p className="mt-1 max-w-md text-sm text-[#64748B]">
            Tap the heart on any listing to save it here for later.
          </p>
          <Button asChild className="mt-5">
            <Link href="/listings">Browse listings</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((listing) => (
        <ListingCard
          key={listing._id}
          listing={{ ...listing, isInWishlist: true }}
          onWishlistChange={(wishlisted, listingId) => {
            if (!wishlisted) {
              setItems((prev) =>
                prev.filter((item) => item._id !== listingId),
              );
            }
          }}
        />
      ))}
    </div>
  );
}
