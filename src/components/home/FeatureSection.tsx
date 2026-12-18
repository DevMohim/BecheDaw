// src/components/home/FeaturedListingsSection.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Heart, MapPin } from "lucide-react";

import { cn } from "@/lib/utils";

type Condition = "new" | "like-new" | "used" | "refurbished";

type FeaturedListing = {
  _id: string;
  title: string;
  price: number;
  condition: Condition;
  location: string;
  images: string[];
  isFeatured: boolean;
  status: "approved" | "active" | "pending" | "rejected" | "sold";
};

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";
const FEATURED_LIMIT = 8;

const CONDITION_LABEL: Record<Condition, string> = {
  new: "New",
  "like-new": "Like New",
  used: "Used",
  refurbished: "Refurbished",
};

const SKELETON_COUNT = 4;

function normalizeListings(payload: unknown): FeaturedListing[] {
  if (Array.isArray(payload)) return payload as FeaturedListing[];
  if (
    payload &&
    typeof payload === "object" &&
    Array.isArray((payload as { data?: unknown }).data)
  ) {
    return (payload as { data: FeaturedListing[] }).data;
  }
  return [];
}

function formatPrice(value: number) {
  return new Intl.NumberFormat("en-BD").format(value);
}

function ListingCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full animate-pulse flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-sm"
    >
      <div className="aspect-[4/3] w-full bg-[#E2E8F0]" />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="h-5 w-3/4 rounded bg-[#E2E8F0]" />
        <div className="h-6 w-1/2 rounded bg-[#E2E8F0]" />
        <div className="h-4 w-2/3 rounded bg-[#E2E8F0]" />
        <div className="mt-auto h-9 w-full rounded-xl bg-[#E2E8F0]" />
      </div>
    </div>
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
  index,
}: {
  listing: FeaturedListing;
  index: number;
}) {
  const reduceMotion = useReducedMotion();
  const [saved, setSaved] = useState(false);

  // TODO: wishlist API call যোগ করুন (users.wishlist). এখন শুধু UI state।
  const toggleWishlist = () => setSaved((prev) => !prev);

  const href = `/listings/${encodeURIComponent(listing._id)}`;

  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.35,
        delay: Math.min(index, 8) * 0.05,
        ease: [0.22, 1, 0.36, 1],
      }}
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
        className="relative block aspect-[4/3] w-full shrink-0 overflow-hidden bg-[#F1F5F9]"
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
        onClick={toggleWishlist}
        aria-pressed={saved}
        aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
        className={cn(
          "absolute top-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-sm transition-colors focus-visible:ring-2 focus-visible:ring-[#16A34A] focus-visible:ring-offset-2 focus-visible:outline-none",
          saved ? "text-[#DC2626]" : "text-[#64748B] hover:text-[#DC2626]",
        )}
      >
        <Heart className={cn("h-4 w-4", saved && "fill-current")} />
      </button>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4">
        <Link href={href} className="focus-visible:outline-none">
          <h3 className="line-clamp-2 min-h-[2.75rem] text-base leading-snug font-bold text-[#0F172A] transition-colors group-hover:text-[#15803D]">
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

export default function FeaturedListingsSection() {
  const [listings, setListings] = useState<FeaturedListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const res = await fetch(
          `${API_BASE}/api/v1/listings?isFeatured=true&limit=${FEATURED_LIMIT}`,
          { signal: controller.signal },
        );
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);

        const json: unknown = await res.json();
        setListings(normalizeListings(json).slice(0, FEATURED_LIMIT));
        setError(false);
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setError(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    load();
    return () => controller.abort();
  }, []);

  return (
    <section className="bg-[#F8FAFC] py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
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

          <Link
            href="/listings"
            className="inline-flex w-fit items-center justify-center gap-2 rounded-xl border border-[#16A34A] bg-white px-5 py-2.5 text-sm font-semibold text-[#15803D] shadow-sm transition-colors hover:bg-[#16A34A] hover:text-white focus-visible:ring-2 focus-visible:ring-[#16A34A] focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            Browse All Listings
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>

        {/* Body */}
        {loading ? (
          <div
            role="status"
            aria-label="Loading featured listings"
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
          >
            {Array.from({ length: SKELETON_COUNT * 2 }).map((_, i) => (
              <ListingCardSkeleton key={i} />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm">
            <p className="font-semibold text-[#0F172A]">
              Featured listings load করা যায়নি।
            </p>
            <p className="mt-1 text-sm text-[#64748B]">
              একটু পরে আবার চেষ্টা করুন।
            </p>
          </div>
        ) : listings.length === 0 ? (
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm">
            <p className="font-semibold text-[#0F172A]">
              এখনো কোনো featured listing নেই।
            </p>
            <Link
              href="/listings"
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D] hover:text-[#16A34A]"
            >
              সব listing দেখুন
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {listings.map((listing, index) => (
              <div key={listing._id} className="h-full">
                <FeaturedListingCard listing={listing} index={index} />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
