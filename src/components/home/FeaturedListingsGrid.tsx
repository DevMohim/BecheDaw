"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Heart, Loader2, MapPin } from "lucide-react";
import { toast } from "sonner";

import type { PublicListing } from "@/lib/apiActions/listing/listing.action";
import { handleApiAuthError } from "@/lib/apiActions/clientAuthError";
import { toggleWishlist } from "@/lib/apiActions/wishLists/wishList.Actions";
import { cn } from "@/lib/utils";

const CONDITION_LABEL: Record<string, string> = {
  new: "New",
  "like-new": "Like New",
  used: "Used",
  refurbished: "Refurbished",
};

const SKELETON_COUNT = 8;

const gridContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const gridCard = {
  hidden: { opacity: 0, y: 18, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export function formatPrice(value: number) {
  return new Intl.NumberFormat("en-BD").format(value);
}

export function ListingCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full animate-pulse flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-sm"
    >
      <div className="aspect-4/3 w-full bg-[#E2E8F0]" />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="h-5 w-3/4 rounded bg-[#E2E8F0]" />
        <div className="h-6 w-1/2 rounded bg-[#E2E8F0]" />
        <div className="h-4 w-2/3 rounded bg-[#E2E8F0]" />
        <div className="mt-auto h-9 w-full rounded-xl bg-[#E2E8F0]" />
      </div>
    </div>
  );
}

export function FeaturedListingsSkeleton() {
  return (
    <section className="bg-[#F8FAFC] py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-sm font-semibold tracking-wider text-[#16A34A] uppercase">
              Featured
            </span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl">
              Handpicked deals
            </h2>
            <p className="mt-3 max-w-xl text-base text-[#64748B]">
              Our newest featured pre-owned items, chosen for quality and value.
            </p>
          </div>
        </div>

        <div
          role="status"
          aria-label="Loading featured listings"
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
            <ListingCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

function ListingImage({ src, title }: { src?: string; title: string }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        aria-hidden="true"
        className="flex h-full w-full items-center justify-center bg-[#F1F5F9] text-xs font-medium text-[#94A3B8]"
      >
        No image
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={title}
      loading="lazy"
      onError={() => setFailed(true)}
      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
    />
  );
}

function FeaturedListingCard({
  listing,
}: {
  listing: PublicListing & { isInWishlist?: boolean };
}) {
  const reduceMotion = useReducedMotion();
  const [saved, setSaved] = useState(listing.isInWishlist ?? false);
  const [isSaving, setIsSaving] = useState(false);

  const handleWishlist = async () => {
    if (isSaving) return;

    const wasSaved = saved;
    setSaved(!wasSaved);
    setIsSaving(true);

    try {
      const result = await toggleWishlist(listing._id);

      if (!result.success) {
        setSaved(wasSaved);
        if (await handleApiAuthError(result)) return;
        toast.error(result.message);
        return;
      }

      setSaved(result.wishlisted);
      toast.success(result.message);
    } catch (error) {
      console.error("Failed to toggle wishlist", error);
      setSaved(wasSaved);
      toast.error("Could not update wishlist. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const href = `/listings/${encodeURIComponent(listing._id)}`;

  return (
    <motion.article
      whileHover={
        reduceMotion ? undefined : { y: -3, transition: { duration: 0.2 } }
      }
      className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-sm transition-[border-color,box-shadow] duration-200 hover:border-[#16A34A]/35 hover:shadow-md"
    >
      {/* Thumbnail */}
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className="relative block aspect-4/3 w-full shrink-0 overflow-hidden bg-[#F1F5F9]"
      >
        <ListingImage src={listing.images?.[0]} title={listing.title} />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <span className="rounded-full bg-[#F59E0B] px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
            Featured
          </span>
          <span className="rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-[#0F172A] shadow-sm">
            {CONDITION_LABEL[listing.condition] ?? listing.condition}
          </span>
        </div>
      </Link>

      {/* Wishlist toggle */}
      <button
        type="button"
        onClick={handleWishlist}
        disabled={isSaving}
        aria-pressed={saved}
        aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
        className={cn(
          "absolute top-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-sm transition-colors focus-visible:ring-2 focus-visible:ring-[#16A34A] focus-visible:ring-offset-2 focus-visible:outline-none",
          saved ? "text-[#DC2626]" : "text-[#64748B] hover:text-[#DC2626]",
        )}
      >
        {isSaving ? (
          <Loader2 className="h-4 w-4 animate-spin text-[#64748B]" />
        ) : (
          <Heart className={cn("h-4 w-4", saved && "fill-current")} />
        )}
      </button>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4">
        <Link href={href} className="focus-visible:outline-none">
          <h3 className="line-clamp-2 min-h-11 text-base leading-snug font-bold text-[#0F172A] transition-colors group-hover:text-[#15803D]">
            {listing.title}
          </h3>
        </Link>

        <p className="mt-2 text-lg font-bold text-[#16A34A]">
          <span>৳</span>
          {formatPrice(listing.price)}
        </p>

        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-[#64748B]">
          <MapPin aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{listing.location}</span>
        </p>

        <Link
          href={href}
          className="mt-auto inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A] transition-colors group-hover:border-[#16A34A] group-hover:text-[#15803D] focus-visible:ring-2 focus-visible:ring-[#16A34A] focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          View Details
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      </div>
    </motion.article>
  );
}

export function FeaturedListingsGrid({
  listings,
}: {
  listings: Array<PublicListing & { isInWishlist?: boolean }>;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      variants={reduceMotion ? undefined : gridContainer}
      initial={reduceMotion ? false : "hidden"}
      whileInView="visible"
      viewport={{ once: true, amount: 0.1 }}
      className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
    >
      {listings.map((listing) => (
        <motion.div
          key={listing._id}
          variants={reduceMotion ? undefined : gridCard}
          className="h-full"
        >
          <FeaturedListingCard listing={listing} />
        </motion.div>
      ))}
    </motion.div>
  );
}
