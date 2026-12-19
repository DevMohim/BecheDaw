"use server";

import { headers } from "next/headers";

import { auth } from "@/lib/auth";

export interface Category {
  _id: string;
  name: string;
  slug?: string;
  description?: string;
  image?: string | null;
  isActive?: boolean;
  listingCount?: number;
}

interface CategoryResponse {
  success: boolean;
  message: string;
  data: Category[];
}

export interface CreateListingResult {
  success: boolean;
  message: string;
  data?: { _id?: string };
}

export interface MyListing {
  _id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  categoryId: string;
  categoryName: string;
  condition: string;
  location: string;
  status: string;
  isFeatured: boolean;
  views: number;
  createdAt: string;
  updatedAt: string;
}

interface MyListingsResponse {
  success: boolean;
  message: string;
  data: MyListing[];
}

/**
 * Fetches the signed-in approved seller's own listings. Returns an empty
 * list on any failure so the page can show a clean empty/error state.
 */
export const getMyListings = async (): Promise<MyListing[]> => {
  const requestHeaders = await headers();
  const cookie = requestHeaders.get("cookie");

  if (!cookie) return [];

  try {
    const res = await fetch(
      `${process.env.BASE_API_URL}/api/v1/listings/mine`,
      {
        headers: { cookie },
        cache: "no-store",
      },
    );

    if (!res.ok) {
      throw new Error(`Get my listings api responded with ${res.status}`);
    }

    const body = (await res.json()) as MyListingsResponse;
    return body.data ?? [];
  } catch (err) {
    console.log("get my listings error", err);
    return [];
  }
};

export const getCategories = async (): Promise<Category[]> => {
  try {
    const res = await fetch(`${process.env.BASE_API_URL}/api/v1/categories`, {
      cache: "no-store",
    });
    if (!res.ok) {
      throw new Error("Get categories api not working");
    }

    const body = (await res.json()) as CategoryResponse;
    return body.data ?? [];
  } catch (err) {
    console.log("get categories error", err);
    return [];
  }
};

export interface DeleteListingResult {
  success: boolean;
  message: string;
}

export type ListingCondition = "new" | "like-new" | "used" | "refurbished";
export type ListingStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "sold"
  | "active";

/** Frontend-facing listing shape. Ids and dates are always plain strings. */
export interface PublicListing {
  _id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  categoryId: string;
  categoryName: string;
  condition: string;
  location: string;
  status: string;
  isFeatured: boolean;
  views: number;
  createdAt: string;
}

export interface PublicSeller {
  id: string;
  name: string;
  avatar: string | null;
  isVerified: boolean;
  rating: number;
  reviewCount: number;
  memberSince: string;
}

export interface PublicListingDetail extends PublicListing {
  seller: PublicSeller | null;
}

export type ListingErrorCode =
  | "INVALID_ID"
  | "NOT_FOUND"
  | "CONFIG_ERROR"
  | "SERVER_ERROR"
  | "NETWORK_ERROR";

export type ListingResult =
  | { success: true; message: string; data: PublicListingDetail }
  | { success: false; code: ListingErrorCode; message: string };

export interface ListingsPageResult {
  data: PublicListing[];
  total: number;
  page: number;
  totalPages: number;
  limit: number;
}

export interface PublicListingFilters {
  q?: string;
  categoryId?: string;
  categorySlug?: string;
  condition?: string;
  location?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?: string;
  page?: string;
  limit?: string;
}

const OBJECT_ID_REGEX = /^[a-f\d]{24}$/i;

/**
 * Raw shape as the backend may send it. Mongo values can arrive either as
 * plain strings or as extended JSON ({ $oid } / { $date }), so ids and dates
 * are typed as unknown and normalized below.
 */
interface RawSeller {
  id?: unknown;
  name: string;
  avatar?: string | null;
  isVerified?: boolean;
  rating?: number;
  reviewCount?: number;
  memberSince?: unknown;
}

interface RawListing {
  _id?: unknown;
  title?: string;
  description?: string;
  images?: string[];
  price?: number | string;
  categoryId?: unknown;
  categoryName?: string | null;
  condition?: string;
  location?: string;
  status?: string;
  isFeatured?: boolean;
  views?: number;
  createdAt?: unknown;
  seller?: RawSeller | null;
}

type ApiBody = {
  success?: boolean;
  message?: string;
  data?: RawListing;
};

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

const toPublicListing = (raw: RawListing): PublicListing => ({
  _id: toIdString(raw._id),
  title: raw.title ?? "",
  description: raw.description ?? "",
  images: raw.images ?? [],
  price: Number(raw.price ?? 0),
  categoryId: toIdString(raw.categoryId),
  categoryName: raw.categoryName ?? "",
  condition: raw.condition ?? "",
  location: raw.location ?? "",
  status: raw.status ?? "",
  isFeatured: raw.isFeatured ?? false,
  views: raw.views ?? 0,
  createdAt: toIsoString(raw.createdAt),
});

const toPublicSeller = (raw: RawSeller): PublicSeller => ({
  id: toIdString(raw.id),
  name: raw.name,
  avatar: raw.avatar ?? null,
  isVerified: raw.isVerified ?? false,
  rating: Number(raw.rating ?? 0),
  reviewCount: raw.reviewCount ?? 0,
  memberSince: toIsoString(raw.memberSince),
});

const toPublicListingDetail = (raw: RawListing): PublicListingDetail => ({
  ...toPublicListing(raw),
  seller: raw.seller ? toPublicSeller(raw.seller) : null,
});

/** Public marketplace browse. All filtering/sorting/pagination is server-side. */
export const getPublicListings = async (
  filters: PublicListingFilters = {},
): Promise<ListingsPageResult | null> => {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== null && `${value}`.trim() !== "") {
      params.set(key, `${value}`.trim());
    }
  }
  const queryString = params.toString();

  try {
    const res = await fetch(
      `${process.env.BASE_API_URL}/api/v1/listings${queryString ? `?${queryString}` : ""}`,
      { cache: "no-store" },
    );

    if (!res.ok) {
      throw new Error(`Get listings api responded with ${res.status}`);
    }

    const body = (await res.json()) as {
      data?: RawListing[];
      total?: number;
      page?: number;
      totalPages?: number;
      limit?: number;
    };

    const rawItems = Array.isArray(body.data) ? body.data : [];

    return {
      data: rawItems.map(toPublicListing),
      total: body.total ?? 0,
      page: body.page ?? 1,
      totalPages: body.totalPages ?? 0,
      limit: body.limit ?? 12,
    };
  } catch (err) {
    console.log("get public listings error", err);
    return null;
  }
};

export type FeaturedListingsResult =
  | { status: "ok"; data: PublicListing[] }
  | { status: "error" };

const MAX_FEATURED_LIMIT = 48;

/**
 * Public featured listings for the home page. The backend already restricts
 * results to approved/active listings and applies the `featured=true` filter,
 * limit and newest-first sort in MongoDB.
 */
export const getFeaturedListings = async (
  limit = 8,
): Promise<FeaturedListingsResult> => {
  const baseUrl = process.env.BASE_API_URL;
  if (!baseUrl) {
    console.error("BASE_API_URL is not configured");
    return { status: "error" };
  }

  const safeLimit = Math.min(Math.max(1, Math.floor(limit)), MAX_FEATURED_LIMIT);

  try {
    const res = await fetch(
      `${baseUrl}/api/v1/listings?featured=true&limit=${safeLimit}&sort=newest`,
      { cache: "no-store" },
    );

    if (!res.ok) {
      throw new Error(`Get featured listings api responded with ${res.status}`);
    }

    const body = (await res.json()) as {
      success?: boolean;
      data?: RawListing[];
    };

    if (!body.success || !Array.isArray(body.data)) {
      throw new Error("Get featured listings api returned an invalid response");
    }

    return { status: "ok", data: body.data.map(toPublicListing) };
  } catch (err) {
    console.log("get featured listings error", err);
    return { status: "error" };
  }
};

export interface AdminListing {
  _id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  categoryId: string;
  categoryName: string;
  condition: string;
  location: string;
  status: string;
  isFeatured: boolean;
  views: number;
  sellerId: string;
  sellerName: string;
  sellerEmail: string;
  sellerBusinessName: string;
  createdAt: string;
  updatedAt: string;
}

export interface ListingMeta {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  active: number;
  sold: number;
  featured: number;
  filteredTotal: number;
}

export interface AdminListingsResult {
  data: AdminListing[];
  meta: ListingMeta;
}

async function getAdminContext(): Promise<{
  cookie: string;
  allowed: boolean;
}> {
  const requestHeaders = await headers();
  const session = await auth.api.getSession({ headers: requestHeaders });
  const user = session?.user as { role?: string | null } | undefined;
  const cookie = requestHeaders.get("cookie") ?? "";
  return {
    cookie,
    allowed: Boolean(user && user.role === "admin" && cookie),
  };
}

/** Admin listing browser with server-side search/status filter + meta counts. */
export const getAdminListings = async (filters?: {
  q?: string;
  status?: string;
}): Promise<AdminListingsResult | null> => {
  const { cookie, allowed } = await getAdminContext();
  if (!allowed) return null;

  const params = new URLSearchParams();
  if (filters?.q) params.set("q", filters.q);
  if (filters?.status && filters.status !== "all") {
    params.set("status", filters.status);
  }
  const queryString = params.toString();

  try {
    const res = await fetch(
      `${process.env.BASE_API_URL}/api/v1/listings/admin${queryString ? `?${queryString}` : ""}`,
      {
        headers: { cookie },
        cache: "no-store",
      },
    );

    if (!res.ok) {
      throw new Error(`Get admin listings api responded with ${res.status}`);
    }

    const body = (await res.json()) as {
      data?: AdminListing[];
      meta?: ListingMeta;
    };
    return {
      data: body.data ?? [],
      meta: body.meta ?? {
        total: 0,
        pending: 0,
        approved: 0,
        rejected: 0,
        active: 0,
        sold: 0,
        featured: 0,
        filteredTotal: 0,
      },
    };
  } catch (err) {
    console.log("get admin listings error", err);
    return null;
  }
};

async function adminListingMutation(
  listingId: string,
  init: { method: "PATCH" | "DELETE"; body?: Record<string, unknown> },
): Promise<DeleteListingResult> {
  const { cookie, allowed } = await getAdminContext();
  if (!allowed) {
    return { success: false, message: "Only admins can perform this action." };
  }

  if (!OBJECT_ID_REGEX.test(listingId)) {
    return { success: false, message: "Invalid listing id." };
  }

  try {
    const res = await fetch(
      `${process.env.BASE_API_URL}/api/v1/listings/${listingId}`,
      {
        method: init.method,
        headers: {
          cookie,
          ...(init.body ? { "Content-Type": "application/json" } : {}),
        },
        body: init.body ? JSON.stringify(init.body) : undefined,
        cache: "no-store",
      },
    );

    const body = (await res.json().catch(() => null)) as {
      success?: boolean;
      message?: string;
    } | null;

    if (!res.ok || !body?.success) {
      return {
        success: false,
        message: body?.message ?? "Action failed. Please try again.",
      };
    }

    return {
      success: true,
      message: body.message ?? "Listing updated successfully",
    };
  } catch (err) {
    console.log("admin listing action error", err);
    return {
      success: false,
      message: "Could not reach the server. Please try again.",
    };
  }
}

export const updateListingStatus = async (
  listingId: string,
  status: "approved" | "rejected",
) => adminListingMutation(listingId, { method: "PATCH", body: { status } });

export const toggleListingFeatured = async (
  listingId: string,
  isFeatured: boolean,
) => adminListingMutation(listingId, { method: "PATCH", body: { isFeatured } });

export const deleteListingAdmin = async (listingId: string) =>
  adminListingMutation(listingId, { method: "DELETE" });

/** Deletes one of the signed-in seller's own pending/rejected listings. */
export const deleteListing = async (
  listingId: string,
): Promise<DeleteListingResult> => {
  const requestHeaders = await headers();
  const session = await auth.api.getSession({ headers: requestHeaders });

  if (!session?.user) {
    return { success: false, message: "Please sign in to continue." };
  }

  const sessionUser = session.user as typeof session.user & {
    role?: string | null;
    sellerStatus?: string | null;
  };

  if (
    sessionUser.role !== "seller" ||
    sessionUser.sellerStatus !== "approved"
  ) {
    return {
      success: false,
      message: "Only approved sellers can delete listings.",
    };
  }

  if (!OBJECT_ID_REGEX.test(listingId)) {
    return { success: false, message: "Invalid listing id." };
  }

  const cookie = requestHeaders.get("cookie");

  try {
    const res = await fetch(
      `${process.env.BASE_API_URL}/api/v1/listings/${listingId}`,
      {
        method: "DELETE",
        headers: cookie ? { cookie } : undefined,
        cache: "no-store",
      },
    );

    const body = (await res.json().catch(() => null)) as {
      success?: boolean;
      message?: string;
    } | null;

    if (!res.ok || !body?.success) {
      return {
        success: false,
        message: body?.message ?? "Could not delete listing. Please try again.",
      };
    }

    return {
      success: true,
      message: body.message ?? "Listing deleted successfully",
    };
  } catch (err) {
    console.log("delete listing error", err);
    return {
      success: false,
      message: "Could not reach the server. Please try again.",
    };
  }
};

/** Public listing detail. Errors carry a `code` so callers never match on message text. */
export const getSingleListing = async (
  listingId: string,
): Promise<ListingResult> => {
  if (!OBJECT_ID_REGEX.test(listingId)) {
    return {
      success: false,
      code: "INVALID_ID",
      message: "Invalid listing id.",
    };
  }

  const baseUrl = process.env.BASE_API_URL;
  if (!baseUrl) {
    console.error("BASE_API_URL is not configured");
    return {
      success: false,
      code: "CONFIG_ERROR",
      message: "Server configuration error.",
    };
  }

  try {
    const res = await fetch(`${baseUrl}/api/v1/listings/${listingId}`, {
      cache: "no-store",
    });

    if (res.status === 404) {
      return {
        success: false,
        code: "NOT_FOUND",
        message: "Listing not found.",
      };
    }

    const body = (await res.json().catch(() => null)) as ApiBody | null;

    if (!res.ok || !body?.success || !body.data) {
      console.error(
        "get single listing: unexpected response",
        res.status,
        body,
      );
      return {
        success: false,
        code: "SERVER_ERROR",
        message: body?.message ?? "Could not load listing. Please try again.",
      };
    }

    const data = toPublicListingDetail(body.data);

    if (!data._id) {
      console.error("get single listing: missing _id in response", body);
      return {
        success: false,
        code: "SERVER_ERROR",
        message: "Could not load listing. Please try again.",
      };
    }

    return {
      success: true,
      message: body.message ?? "Listing loaded successfully",
      data,
    };
  } catch (err) {
    console.error("get single listing error", err);
    return {
      success: false,
      code: "NETWORK_ERROR",
      message: "Could not reach the server. Please try again.",
    };
  }
};

export const createListing = async (
  formData: FormData,
): Promise<CreateListingResult> => {
  const requestHeaders = await headers();
  const session = await auth.api.getSession({ headers: requestHeaders });

  if (!session?.user) {
    return { success: false, message: "Please sign in to continue." };
  }

  const sessionUser = session.user as typeof session.user & {
    role?: string | null;
    sellerStatus?: string | null;
  };

  if (
    sessionUser.role !== "seller" ||
    sessionUser.sellerStatus !== "approved"
  ) {
    return {
      success: false,
      message: "Only approved sellers can create listings.",
    };
  }

  // Only forward whitelisted fields. Identity/status fields are always
  // assigned by the backend and never accepted from the client.
  const payload = new FormData();
  for (const field of [
    "title",
    "description",
    "categoryId",
    "condition",
    "price",
    "location",
  ]) {
    const value = formData.get(field);
    if (typeof value === "string") payload.append(field, value);
  }
  for (const entry of formData.getAll("images")) {
    if (entry instanceof File) payload.append("images", entry);
  }

  const cookie = requestHeaders.get("cookie");

  try {
    const res = await fetch(`${process.env.BASE_API_URL}/api/v1/listings`, {
      method: "POST",
      headers: cookie ? { cookie } : undefined,
      body: payload,
      cache: "no-store",
    });

    const body = (await res.json().catch(() => null)) as {
      success?: boolean;
      message?: string;
      data?: { _id?: string };
    } | null;

    if (!res.ok || !body?.success) {
      return {
        success: false,
        message: body?.message ?? "Could not create listing. Please try again.",
      };
    }

    return {
      success: true,
      message: body.message ?? "Listing created successfully",
      data: body.data,
    };
  } catch (err) {
    console.log("create listing error", err);
    return {
      success: false,
      message: "Could not reach the server. Please try again.",
    };
  }
};
