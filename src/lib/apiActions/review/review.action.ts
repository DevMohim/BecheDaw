"use server";

import { apiFetch } from "@/lib/apiActions/apiFetch";

const OBJECT_ID_REGEX = /^[a-f\d]{24}$/i;

export type ReviewErrorCode =
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "INVALID_INPUT"
  | "NOT_FOUND"
  | "CONFLICT"
  | "CONFIG_ERROR"
  | "NETWORK_ERROR"
  | "SERVER_ERROR";

const mapReviewErrorCode = (status: number): ReviewErrorCode => {
  if (status === 401) return "UNAUTHORIZED";
  if (status === 403) return "FORBIDDEN";
  if (status === 404) return "NOT_FOUND";
  if (status === 409) return "CONFLICT";
  if (status === 400) return "INVALID_INPUT";
  return "SERVER_ERROR";
};

/** Review written by the signed-in buyer (GET /api/v1/reviews/mine). */
export interface MyReview {
  _id: string;
  orderId: string;
  listingId: string;
  listingTitle: string;
  listingImage: string | null;
  sellerId: string;
  sellerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export type CreateReviewResult =
  | { success: true; message: string; data: MyReview }
  | { success: false; code: ReviewErrorCode; message: string };

/** Creates a review for one of the buyer's delivered orders (1 per order). */
export const createReview = async (input: {
  orderId: string;
  rating: number;
  comment: string;
}): Promise<CreateReviewResult> => {
  if (!OBJECT_ID_REGEX.test(input.orderId)) {
    return { success: false, code: "INVALID_INPUT", message: "Invalid order id." };
  }

  try {
    const res = await apiFetch("/api/v1/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderId: input.orderId,
        rating: input.rating,
        comment: input.comment,
      }),
    });

    const body = (await res.json().catch(() => null)) as {
      success?: boolean;
      message?: string;
      data?: MyReview;
    } | null;

    if (!res.ok || !body?.success || !body.data) {
      return {
        success: false,
        code: mapReviewErrorCode(res.status),
        message: body?.message ?? "Could not submit your review. Please try again.",
      };
    }

    return {
      success: true,
      message: body.message ?? "Review submitted successfully",
      data: body.data,
    };
  } catch (error) {
    console.error("createReview error", error);
    return {
      success: false,
      code: "NETWORK_ERROR",
      message: "Could not reach the server. Please try again.",
    };
  }
};

export type MyReviewsResult =
  | { success: true; reviews: MyReview[]; total: number }
  | { success: false; code: ReviewErrorCode; message: string };

/** Reviews submitted by the signed-in user, newest first. */
export const getMyReviews = async (): Promise<MyReviewsResult> => {
  try {
    const res = await apiFetch("/api/v1/reviews/mine");
    const body = (await res.json().catch(() => null)) as {
      success?: boolean;
      message?: string;
      data?: { reviews?: MyReview[]; total?: number };
    } | null;

    if (!res.ok || !body?.success) {
      return {
        success: false,
        code: mapReviewErrorCode(res.status),
        message: body?.message ?? "Could not load your reviews. Please try again.",
      };
    }

    return {
      success: true,
      reviews: Array.isArray(body.data?.reviews) ? body.data.reviews : [],
      total: Number(body.data?.total ?? 0) || 0,
    };
  } catch (error) {
    console.error("getMyReviews error", error);
    return {
      success: false,
      code: "NETWORK_ERROR",
      message: "Could not reach the server. Please try again.",
    };
  }
};

export interface ListingReview {
  _id: string;
  reviewerName: string;
  reviewerImage: string | null;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ListingReviewsResult {
  reviews: ListingReview[];
  total: number;
  averageRating: number;
}

/** Public reviews shown on the listing details page. */
export const getListingReviews = async (
  listingId: string,
): Promise<ListingReviewsResult> => {
  const empty: ListingReviewsResult = { reviews: [], total: 0, averageRating: 0 };

  if (!OBJECT_ID_REGEX.test(listingId)) return empty;

  try {
    const res = await apiFetch(
      `/api/v1/reviews/listing/${listingId}`,
      {},
      "none",
    );

    if (!res.ok) return empty;

    const body = (await res.json().catch(() => null)) as {
      success?: boolean;
      data?: Partial<ListingReviewsResult>;
    } | null;

    if (!body?.success || !body.data) return empty;

    return {
      reviews: Array.isArray(body.data.reviews) ? body.data.reviews : [],
      total: Number(body.data.total ?? 0) || 0,
      averageRating: Number(body.data.averageRating ?? 0) || 0,
    };
  } catch (error) {
    console.error("getListingReviews error", error);
    return empty;
  }
};

export interface AdminReview {
  _id: string;
  orderId: string;
  listingId: string;
  listingTitle: string;
  listingImage: string | null;
  sellerId: string;
  sellerName: string;
  sellerBusinessName: string;
  reviewerId: string;
  reviewerName: string;
  reviewerEmail: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface AdminReviewsSummary {
  totalReviews: number;
  averageRating: number;
  rating1: number;
  rating2: number;
  rating3: number;
  rating4: number;
  rating5: number;
}

export interface AdminReviewsFilters {
  q?: string;
  rating?: number;
  page?: number;
  limit?: number;
}

export type AdminReviewsResult =
  | {
      success: true;
      reviews: AdminReview[];
      summary: AdminReviewsSummary;
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    }
  | { success: false; code: ReviewErrorCode; message: string };

const adminCount = (value: unknown): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.max(0, Math.trunc(parsed)) : 0;
};

/** Admin review moderation list with server-side search/filter/pagination. */
export const getAdminReviews = async (
  filters: AdminReviewsFilters = {},
): Promise<AdminReviewsResult> => {
  const params = new URLSearchParams();
  if (filters.q?.trim()) params.set("q", filters.q.trim().slice(0, 100));
  if (filters.rating) params.set("rating", String(filters.rating));
  if (filters.page && filters.page > 1) params.set("page", String(filters.page));
  if (filters.limit) params.set("limit", String(filters.limit));

  const qs = params.toString();

  try {
    const res = await apiFetch(
      `/api/v1/reviews/admin${qs ? `?${qs}` : ""}`,
    );
    const body = (await res.json().catch(() => null)) as {
      success?: boolean;
      message?: string;
      data?: {
        reviews?: AdminReview[];
        summary?: Partial<AdminReviewsSummary>;
        total?: number;
        page?: number;
        limit?: number;
        totalPages?: number;
      };
    } | null;

    if (!res.ok || !body?.success || !body.data) {
      return {
        success: false,
        code: mapReviewErrorCode(res.status),
        message: body?.message ?? "Could not load reviews. Please try again.",
      };
    }

    const data = body.data;
    const rawSummary = data.summary ?? {};

    return {
      success: true,
      reviews: Array.isArray(data.reviews) ? data.reviews : [],
      summary: {
        totalReviews: adminCount(rawSummary.totalReviews),
        averageRating: Number(rawSummary.averageRating ?? 0) || 0,
        rating1: adminCount(rawSummary.rating1),
        rating2: adminCount(rawSummary.rating2),
        rating3: adminCount(rawSummary.rating3),
        rating4: adminCount(rawSummary.rating4),
        rating5: adminCount(rawSummary.rating5),
      },
      total: adminCount(data.total),
      page: Math.max(1, adminCount(data.page) || 1),
      limit: Math.max(1, adminCount(data.limit) || 10),
      totalPages: adminCount(data.totalPages),
    };
  } catch (error) {
    console.error("getAdminReviews error", error);
    return {
      success: false,
      code: "NETWORK_ERROR",
      message: "Could not reach the server. Please try again.",
    };
  }
};

export type DeleteReviewResult =
  | { success: true; message: string }
  | { success: false; code: ReviewErrorCode; message: string };

/** Admin-only: deletes an abusive or invalid review. */
export const deleteReviewAdmin = async (
  reviewId: string,
): Promise<DeleteReviewResult> => {
  if (!OBJECT_ID_REGEX.test(reviewId)) {
    return { success: false, code: "INVALID_INPUT", message: "Invalid review id." };
  }

  try {
    const res = await apiFetch(`/api/v1/reviews/${reviewId}`, {
      method: "DELETE",
    });
    const body = (await res.json().catch(() => null)) as {
      success?: boolean;
      message?: string;
    } | null;

    if (!res.ok || !body?.success) {
      return {
        success: false,
        code: mapReviewErrorCode(res.status),
        message: body?.message ?? "Could not delete review. Please try again.",
      };
    }

    return {
      success: true,
      message: body.message ?? "Review deleted successfully",
    };
  } catch (error) {
    console.error("deleteReviewAdmin error", error);
    return {
      success: false,
      code: "NETWORK_ERROR",
      message: "Could not reach the server. Please try again.",
    };
  }
};
