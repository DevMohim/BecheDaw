"use client";

import { useState } from "react";

import { cn } from "@/lib/utils";
import { getInitials } from "./user-menu-config";

const PROXY_AVATAR_HOSTS = new Set([
  "lh3.googleusercontent.com",
  "lh4.googleusercontent.com",
  "lh5.googleusercontent.com",
  "lh6.googleusercontent.com",
]);

/**
 * Google-hosted profile photos are frequently rate-limited (429 HTML) when a
 * browser requests them directly, which makes Chrome block the response and
 * the avatar fall back to initials. Load those through our same-origin proxy;
 * other images (e.g. Cloudinary uploads) are used as-is.
 */
function resolveAvatarSrc(image: string | null | undefined): string | null {
  if (!image) return null;

  try {
    const url = new URL(image);
    if (url.protocol === "https:" && PROXY_AVATAR_HOSTS.has(url.hostname)) {
      return `/api/avatar?src=${encodeURIComponent(url.toString())}`;
    }
  } catch {
    // Relative/local URLs are fine to use directly.
  }

  return image;
}

export default function UserAvatar({
  name,
  image,
  className,
}: {
  name?: string | null;
  image?: string | null;
  className?: string;
}) {
  const src = resolveAvatarSrc(image);
  // Remember which source failed so a changed image gets a fresh attempt
  // instead of staying stuck on the initials fallback.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(src) && failedSrc !== src;

  return (
    <span
      className={cn(
        "inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#16A34A]/10 font-heading text-xs font-bold text-[#15803D] ring-2 ring-white",
        className,
      )}
      aria-hidden="true"
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src ?? ""}
          alt={name ? `${name}'s avatar` : "User avatar"}
          className="h-full w-full object-cover"
          referrerPolicy="no-referrer"
          decoding="async"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        getInitials(name)
      )}
    </span>
  );
}
