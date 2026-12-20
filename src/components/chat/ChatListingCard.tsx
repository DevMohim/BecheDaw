"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ImageOff, MapPin } from "lucide-react";

import type { ChatListing } from "@/lib/chat/chat.client";

const CONDITION_LABELS: Record<string, string> = {
  new: "New",
  "like-new": "Like new",
  used: "Used",
  refurbished: "Refurbished",
};

export function formatChatPrice(price: number) {
  return `৳${price.toLocaleString("en-US")}`;
}

export default function ChatListingCard({
  listing,
  onNavigate,
}: {
  listing: ChatListing;
  onNavigate: () => void;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = Boolean(listing.image) && !imageFailed;
  const conditionLabel = CONDITION_LABELS[listing.condition] ?? listing.condition;

  return (
    <Link
      href={`/listings/${listing.id}`}
      onClick={onNavigate}
      className="group flex items-center gap-2.5 rounded-xl border border-[#E2E8F0] bg-white p-2 transition-colors hover:border-[#16A34A]/40 hover:bg-[#F0FDF4] focus-visible:ring-2 focus-visible:ring-[#16A34A]/40 focus-visible:outline-none"
    >
      <span className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#F1F5F9] text-[#94A3B8]">
        {showImage ? (
          <Image
            src={listing.image as string}
            alt=""
            width={48}
            height={48}
            unoptimized
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <ImageOff className="h-4 w-4" aria-hidden="true" />
        )}
      </span>

      <span className="min-w-0 flex-1">
        <span className="line-clamp-1 text-xs font-semibold text-[#0F172A] group-hover:text-[#15803D]">
          {listing.title}
        </span>
        <span className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] leading-tight">
          <span className="font-bold text-[#15803D]">
            {formatChatPrice(listing.price)}
          </span>
          {conditionLabel && (
            <>
              <span aria-hidden="true" className="text-[#CBD5E1]">
                ·
              </span>
              <span className="text-[#64748B]">{conditionLabel}</span>
            </>
          )}
        </span>
        {listing.location && (
          <span className="mt-0.5 flex items-center gap-1 text-[10.5px] text-[#64748B]">
            <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span className="truncate">{listing.location}</span>
          </span>
        )}
      </span>
    </Link>
  );
}
