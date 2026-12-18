"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import { Heart, Loader2 } from "lucide-react";

import { useSearchParams } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { addInWishList } from "@/lib/apiActions/wishLists/wishList.Actions";

import type { PublicListing } from "@/lib/apiActions/listing/listing.action";

function WishlistCard({ listing }: { listing: PublicListing & { isInWishlist?: boolean } }) {
  const [isToggling, setIsToggling] = useState(false);
  const [localIsInWishlist, setLocalIsInWishlist] = useState(
    listing.isInWishlist ?? false
  );

  const toggleWishlist = async () => {
    setIsToggling(true);
    try {
      await addInWishList(listing._id!, setLocalIsInWishlist);
      setLocalIsInWishlist(!localIsInWishlist);
    } catch (error) {
      console.error("Failed to toggle wishlist", error);
    } finally {
      setIsToggling(false);
    }
  };

  return (
    <Card className="group hover:shadow-md">
      <div className="relative aspect-4/3 overflow-hidden bg-gray-100">
        {listing.images?.[0] ? (
          <Image
            src={listing.images[0]}
            alt={listing.title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center text-gray-400"
          >
            <Heart className="h-8 w-8" />
          </div>
        )}

        <span className="absolute top-2 left-2">
          <Badge variant="default" className="text-xs">
            {listing.condition}
          </Badge>
        </span>

        {listing.isFeatured && (
          <span className="absolute bottom-2 right-2">
            <Badge variant="default">Featured</Badge>
          </span>
        )}
      </div>

      <CardContent>
        <h3 className="line-clamp-2 text-sm font-medium">
          <Link href={`/listings/${listing._id}`} className="hover:text-primary">
            {listing.title}
          </Link>
        </h3>

        <p className="text-sm line-clamp-1">
          {listing.location}
        </p>

        <div className="mt-2 flex items-center justify-between">
          <span className="text-xs text-gray-500">
            ৳ {listing.price.toLocaleString()}
          </span>
          <Button
            size="icon"
            variant="outline"
            onClick={toggleWishlist}
            aria-label={localIsInWishlist ? "Remove from wishlist" : "Add to wishlist"}
            className="rounded-full p-1 transition-colors hover:bg-gray-100"
          >
            <Heart
              className={`h-4 w-4 ${
                localIsInWishlist ? "text-red-500" : "text-gray-400"
              } transition-colors`}
            />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function DashboardWishlistPage() {
  const [listings, setListings] = useState<Array<
    PublicListing & { isInWishlist?: boolean }
  >>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadWishlist = async () => {
      try {
        setIsLoading(true);
        const result = await fetch("/api/wishlist", {
          credentials: "include",
        });
        // Handle both successful and error responses
        if (!result.ok) {
          throw new Error("Network response was not ok");
        }
        const data = await result.json();
        // Safely set the listings, defaulting to empty array
        setListings(Array.isArray(data?.wishlist) ? data.wishlist : []);
        setIsLoading(false);
      } catch (err) {
        setError("Failed to load wishlist");
        setIsLoading(false);
      }
    };

    loadWishlist();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-[200px] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading wishlist...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 text-center text-red-600">
        <p>{error}</p>
        <Link href="/listings" className="mt-2 underline">
          Browse Listings
        </Link>
      </div>
    );
  }

  if (listings.length === 0) {
    return (
      <div className="p-8 text-center">
        <Heart className="h-12 w-12 text-gray-400 mx-auto mb-2" />
        <p className="text-muted-foreground mb-2">Your wishlist is empty</p>
        <Link href="/listings" className="inline-block mt-2 underline">
          Browse Listings
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {listings.map((listing) => <WishlistCard key={listing._id} listing={listing} />)}
    </div>
  );
}
