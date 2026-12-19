"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, Loader2, MapPin, SearchX, Heart } from "lucide-react";
import { toast } from "sonner";

import type { PublicListing } from "@/lib/apiActions/listing/listing.action";
import { toggleWishlist } from "@/lib/apiActions/wishLists/wishList.Actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Image from "next/image";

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

function formatPrice(price: number) {
  return `৳${price.toLocaleString("en-US")}`;
}

export function ListingCard({
  listing,
  onWishlistChange,
}: {
  listing: PublicListing & { isInWishlist?: boolean };
  onWishlistChange?: (wishlisted: boolean, listingId: string) => void;
}) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isInWishlist, setIsInWishlistState] = useState(
    listing.isInWishlist ?? false,
  );
  const cover = listing.images[0];
  const conditionVariant = CONDITION_BADGE[listing.condition] ?? "outline";
  const detailsHref = `/listings/${listing._id}`;

  const toggle = async () => {
    if (isLoading) return;

    const wasSaved = isInWishlist;
    // Optimistic update so the heart responds immediately.
    setIsInWishlistState(!wasSaved);
    setIsLoading(true);

    try {
      const result = await toggleWishlist(listing._id);

      if (!result.success) {
        setIsInWishlistState(wasSaved);
        toast.error(result.message);

        if (result.requiresAuth) {
          router.push("/login");
        }
        return;
      }

      setIsInWishlistState(result.wishlisted);
      onWishlistChange?.(result.wishlisted, listing._id);
      toast.success(result.message);
    } catch (error) {
      console.error("Failed to toggle wishlist", error);
      setIsInWishlistState(wasSaved);
      toast.error("Could not update wishlist. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Compute heart button classes with absolute positioning
  const heartButtonClass = isInWishlist
    ? "absolute top-4 right-4 rounded-full bg-white p-1 hover:bg-gray-100"
    : "absolute top-4 right-4 rounded-full bg-transparent hover:bg-gray-100 p-1";

  const heartIconClass = isInWishlist
    ? "h-6 w-6 fill-current text-red-500 transition-colors"
    : "h-6 w-6 text-gray-400 transition-colors cursor-pointer";

  return (
    <Card className="group flex h-full flex-col overflow-hidden transition-shadow hover:shadow-md">
      <div className="relative aspect-4/3 w-full shrink-0 overflow-hidden bg-[#F1F5F9]">
        {cover ? (
          <Image
            src={cover}
            alt={listing.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-[#94A3B8]">
            <SearchX className="h-8 w-8" />
          </span>
        )}

        <span className="pointer-events-none absolute top-2.5 left-2.5">
          <Badge
            variant={conditionVariant}
            className={CONDITION_BADGE_CLASS[listing.condition]}
          >
            {CONDITION_LABELS[listing.condition] ?? listing.condition}
          </Badge>
        </span>

        {listing.isFeatured && (
          <span className="pointer-events-none absolute bottom-2.5 left-2.5">
            <Badge variant="pending">Featured</Badge>
          </span>
        )}

        <button
          type="button"
          disabled={isLoading}
          className={heartButtonClass}
          onClick={toggle}
          aria-label={isInWishlist ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={isInWishlist}
        >
          {isLoading ? (
            <Loader2 className="h-5 w-5 animate-spin text-[#64748B]" />
          ) : (
            <Heart className={heartIconClass} data-testid="wishlist-heart" />
          )}
        </button>
      </div>

      <CardContent className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-[11px] font-semibold tracking-wide text-[#64748B] uppercase">
          {listing.categoryName}
        </p>

        <Link
          href={detailsHref}
          className="line-clamp-2 font-heading text-sm leading-snug font-bold text-[#0F172A] transition-colors hover:text-[#15803D]"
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
            <Link href={detailsHref}>View Details</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
