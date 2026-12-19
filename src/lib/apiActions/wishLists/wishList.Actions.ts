"use server";

import { headers } from "next/headers";

import type { PublicListing } from "@/lib/apiActions/listing/listing.action";

const OBJECT_ID_REGEX = /^[a-f\d]{24}$/i;

export type WishlistToggleResult =
  | {
      success: true;
      wishlisted: boolean;
      count: number;
      wishlist: string[];
      message: string;
    }
  | { success: false; requiresAuth?: boolean; message: string };

export type WishlistListResult =
  | { status: "ok"; data: PublicListing[]; count: number }
  | { status: "error"; message: string };

const getBaseUrl = () => process.env.BASE_API_URL;

async function getCookieHeaders(): Promise<{ cookie: string } | null> {
  const cookie = (await headers()).get("cookie");
  return cookie ? { cookie } : null;
}

const toIdString = (value: unknown): string => {
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && "$oid" in value) {
    return String((value as { $oid: unknown }).$oid);
  }
  return "";
};

const toIsoString = (value: unknown): string => {
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && "$date" in value) {
    return String((value as { $date: unknown }).$date);
  }
  return "";
};

const toPublicListing = (raw: Record<string, unknown>): PublicListing => ({
  _id: toIdString(raw._id),
  title: typeof raw.title === "string" ? raw.title : "",
  description: typeof raw.description === "string" ? raw.description : "",
  images: Array.isArray(raw.images)
    ? raw.images.filter((image): image is string => typeof image === "string")
    : [],
  price: Number(raw.price ?? 0),
  categoryId: toIdString(raw.categoryId),
  categoryName:
    typeof raw.categoryName === "string" ? raw.categoryName : "",
  condition: typeof raw.condition === "string" ? raw.condition : "",
  location: typeof raw.location === "string" ? raw.location : "",
  status: typeof raw.status === "string" ? raw.status : "",
  isFeatured: raw.isFeatured === true,
  views: typeof raw.views === "number" ? raw.views : 0,
  createdAt: toIsoString(raw.createdAt),
});

/** Wishlisted listing ids for the signed-in user (empty when signed out). */
export const getWishlistIds = async (): Promise<string[]> => {
  const baseUrl = getBaseUrl();
  const auth = await getCookieHeaders();
  if (!baseUrl || !auth) return [];

  try {
    const res = await fetch(`${baseUrl}/api/v1/wishlist`, {
      headers: auth,
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error(`Get wishlist api responded with ${res.status}`);
    }

    const body = (await res.json()) as { wishlist?: unknown };
    if (!Array.isArray(body.wishlist)) return [];

    return body.wishlist.filter(
      (id): id is string => typeof id === "string" && id.length > 0,
    );
  } catch (err) {
    console.log("get wishlist ids error", err);
    return [];
  }
};

/** Wishlist size for the user dashboard (0 when signed out). */
export const getWishlistCount = async (): Promise<number> => {
  const baseUrl = getBaseUrl();
  const auth = await getCookieHeaders();
  if (!baseUrl || !auth) return 0;

  try {
    const res = await fetch(`${baseUrl}/api/v1/wishlist/count`, {
      headers: auth,
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error(`Get wishlist count api responded with ${res.status}`);
    }

    const body = (await res.json()) as { count?: unknown };
    return typeof body.count === "number" ? body.count : 0;
  } catch (err) {
    console.log("get wishlist count error", err);
    return 0;
  }
};

/** Full wishlist listings for the dashboard wishlist page. */
export const getMyWishlist = async (): Promise<WishlistListResult> => {
  const baseUrl = getBaseUrl();
  const auth = await getCookieHeaders();

  if (!baseUrl) {
    return { status: "error", message: "Wishlist service is not configured." };
  }

  if (!auth) {
    return { status: "error", message: "Please sign in to view your wishlist." };
  }

  try {
    const res = await fetch(`${baseUrl}/api/v1/wishlist`, {
      headers: auth,
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error(`Get wishlist api responded with ${res.status}`);
    }

    const body = (await res.json()) as { data?: unknown };
    if (!Array.isArray(body.data)) {
      throw new Error("Get wishlist api returned an invalid response");
    }

    const data = body.data
      .filter(
        (item): item is Record<string, unknown> =>
          Boolean(item) && typeof item === "object",
      )
      .map(toPublicListing)
      .filter((listing) => listing._id.length > 0);

    return { status: "ok", data, count: data.length };
  } catch (err) {
    console.log("get wishlist error", err);
    return {
      status: "error",
      message: "Could not load your wishlist. Please try again.",
    };
  }
};

/** Toggles a listing in the signed-in user's wishlist. */
export const toggleWishlist = async (
  listingId: string,
): Promise<WishlistToggleResult> => {
  const baseUrl = getBaseUrl();
  const auth = await getCookieHeaders();

  if (!baseUrl) {
    return { success: false, message: "Wishlist service is not configured." };
  }

  if (!auth) {
    return {
      success: false,
      requiresAuth: true,
      message: "Please sign in to save items.",
    };
  }

  if (!OBJECT_ID_REGEX.test(listingId)) {
    return { success: false, message: "Invalid listing id." };
  }

  try {
    const res = await fetch(
      `${baseUrl}/api/v1/wishlist/toggle/${listingId}`,
      {
        method: "PATCH",
        headers: auth,
        cache: "no-store",
      },
    );

    const body = (await res.json().catch(() => null)) as {
      success?: boolean;
      message?: string;
      wishlisted?: unknown;
      count?: unknown;
      wishlist?: unknown;
    } | null;

    if (res.status === 401) {
      return {
        success: false,
        requiresAuth: true,
        message: body?.message ?? "Please sign in to save items.",
      };
    }

    if (!res.ok || !body?.success) {
      return {
        success: false,
        message: body?.message ?? "Could not update wishlist. Try again.",
      };
    }

    return {
      success: true,
      wishlisted: body.wishlisted === true,
      count: typeof body.count === "number" ? body.count : 0,
      wishlist: Array.isArray(body.wishlist)
        ? body.wishlist.filter((id): id is string => typeof id === "string")
        : [],
      message:
        body.message ??
        (body.wishlisted === true
          ? "Added to wishlist"
          : "Removed from wishlist"),
    };
  } catch (err) {
    console.log("toggle wishlist error", err);
    return {
      success: false,
      message: "Could not reach the server. Please try again.",
    };
  }
};
