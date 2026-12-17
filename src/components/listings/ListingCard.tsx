import Link from "next/link";
import { Eye, MapPin, SearchX } from "lucide-react";

import type { PublicListing } from "@/lib/apiActions.ts/listing/listing.action";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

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

export function ListingCard({ listing }: { listing: PublicListing }) {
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
            <Link href={`/listings/${listing._id}`}>View Details</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
