"use server";

import { headers } from "next/headers";

export interface SellerOverviewKpis {
  totalRevenue: number;
  activeListings: number;
  pendingOrders: number;
  totalSales: number;
}

export interface SellerSalesChartPoint {
  key: string;
  label: string;
  revenue: number;
  orders: number;
}

export interface SellerOverviewSalesChart {
  daily: SellerSalesChartPoint[];
  monthly: SellerSalesChartPoint[];
}

export interface SellerOverviewRecentOrder {
  orderId: string;
  listingId: string;
  listingTitle: string;
  listingImage: string | null;
  buyerId: string;
  buyerName: string;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
}

export interface SellerOverviewTopListing {
  listingId: string;
  title: string;
  image: string | null;
  price: number;
  status: string;
  views: number;
  createdAt: string;
}

export interface SellerOverviewData {
  kpis: SellerOverviewKpis;
  salesChart: SellerOverviewSalesChart;
  recentOrders: SellerOverviewRecentOrder[];
  topListings: SellerOverviewTopListing[];
}

export type SellerOverviewErrorCode =
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "CONFIG_ERROR"
  | "NETWORK_ERROR"
  | "SERVER_ERROR";

export type SellerOverviewResult =
  | { success: true; data: SellerOverviewData }
  | { success: false; code: SellerOverviewErrorCode; message: string };

interface OverviewEnvelope {
  success?: boolean;
  message?: string;
  data?: {
    kpis?: Partial<SellerOverviewKpis>;
    salesChart?: {
      daily?: Partial<SellerSalesChartPoint>[];
      monthly?: Partial<SellerSalesChartPoint>[];
    };
    recentOrders?: Partial<SellerOverviewRecentOrder>[];
    topListings?: Partial<SellerOverviewTopListing>[];
  };
}

const toNumber = (value: unknown): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const toString = (value: unknown): string =>
  typeof value === "string" ? value : "";

const toNullableString = (value: unknown): string | null =>
  typeof value === "string" && value.trim() ? value.trim() : null;

function normalizeChartPoints(
  points: Partial<SellerSalesChartPoint>[] | undefined,
): SellerSalesChartPoint[] {
  if (!Array.isArray(points)) return [];

  return points.map((point, index) => ({
    key: toString(point.key) || String(index),
    label: toString(point.label),
    revenue: Math.max(0, toNumber(point.revenue)),
    orders: Math.max(0, Math.trunc(toNumber(point.orders))),
  }));
}

function normalizeOverview(
  data: NonNullable<OverviewEnvelope["data"]>,
): SellerOverviewData {
  const kpis = data.kpis ?? {};
  const chart = data.salesChart ?? {};

  return {
    kpis: {
      totalRevenue: Math.max(0, toNumber(kpis.totalRevenue)),
      activeListings: Math.max(0, Math.trunc(toNumber(kpis.activeListings))),
      pendingOrders: Math.max(0, Math.trunc(toNumber(kpis.pendingOrders))),
      totalSales: Math.max(0, Math.trunc(toNumber(kpis.totalSales))),
    },
    salesChart: {
      daily: normalizeChartPoints(chart.daily),
      monthly: normalizeChartPoints(chart.monthly),
    },
    recentOrders: (Array.isArray(data.recentOrders) ? data.recentOrders : []).map(
      (order) => ({
        orderId: toString(order.orderId),
        listingId: toString(order.listingId),
        listingTitle: toString(order.listingTitle) || "Listing unavailable",
        listingImage: toNullableString(order.listingImage),
        buyerId: toString(order.buyerId),
        buyerName: toString(order.buyerName) || "Buyer unavailable",
        totalAmount: toNumber(order.totalAmount),
        status: toString(order.status) || "pending",
        paymentStatus: toString(order.paymentStatus) || "unpaid",
        createdAt: toString(order.createdAt),
      }),
    ),
    topListings: (Array.isArray(data.topListings) ? data.topListings : []).map(
      (listing) => ({
        listingId: toString(listing.listingId),
        title: toString(listing.title) || "Untitled listing",
        image: toNullableString(listing.image),
        price: toNumber(listing.price),
        status: toString(listing.status) || "pending",
        views: Math.max(0, Math.trunc(toNumber(listing.views))),
        createdAt: toString(listing.createdAt),
      }),
    ),
  };
}

const mapErrorCode = (status: number): SellerOverviewErrorCode => {
  if (status === 401) return "UNAUTHORIZED";
  if (status === 403) return "FORBIDDEN";
  return "SERVER_ERROR";
};

/**
 * Fetches the signed-in approved seller's live overview metrics, chart data,
 * recent orders, and top listings from the Express backend.
 */
export const getSellerOverview = async (): Promise<SellerOverviewResult> => {
  const baseUrl = process.env.BASE_API_URL;

  if (!baseUrl) {
    return {
      success: false,
      code: "CONFIG_ERROR",
      message: "Dashboard service is not configured. Please try again later.",
    };
  }

  const requestHeaders = await headers();
  const cookie = requestHeaders.get("cookie");

  if (!cookie) {
    return {
      success: false,
      code: "UNAUTHORIZED",
      message: "Please sign in to view your seller dashboard.",
    };
  }

  try {
    const res = await fetch(`${baseUrl}/api/dashboard/seller/overview`, {
      headers: { cookie },
      cache: "no-store",
    });

    const body = (await res.json().catch(() => null)) as OverviewEnvelope | null;

    if (!res.ok || !body?.success || !body.data) {
      return {
        success: false,
        code: mapErrorCode(res.status),
        message:
          body?.message ??
          "Could not load your seller dashboard. Please try again.",
      };
    }

    return {
      success: true,
      data: normalizeOverview(body.data),
    };
  } catch (error) {
    console.error("getSellerOverview error", error);
    return {
      success: false,
      code: "NETWORK_ERROR",
      message: "Could not reach the server. Please try again.",
    };
  }
};

export interface UserOverviewKpis {
  totalOrders: number;
  amountSpent: number;
  wishlistItems: number;
  reviewsWritten: number;
}

export interface UserOverviewRecentOrder {
  orderId: string;
  listingId: string;
  listingTitle: string;
  listingImage: string | null;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
}

export interface UserOverviewData {
  kpis: UserOverviewKpis;
  recentOrders: UserOverviewRecentOrder[];
}

export type UserOverviewResult =
  | { success: true; data: UserOverviewData }
  | {
      success: false;
      code: SellerOverviewErrorCode;
      message: string;
    };

interface UserOverviewEnvelope {
  success?: boolean;
  message?: string;
  data?: {
    kpis?: Partial<UserOverviewKpis>;
    recentOrders?: Partial<UserOverviewRecentOrder>[];
  };
}

function normalizeUserOverview(
  data: NonNullable<UserOverviewEnvelope["data"]>,
): UserOverviewData {
  const kpis = data.kpis ?? {};

  return {
    kpis: {
      totalOrders: Math.max(0, Math.trunc(toNumber(kpis.totalOrders))),
      amountSpent: Math.max(0, toNumber(kpis.amountSpent)),
      wishlistItems: Math.max(0, Math.trunc(toNumber(kpis.wishlistItems))),
      reviewsWritten: Math.max(0, Math.trunc(toNumber(kpis.reviewsWritten))),
    },
    recentOrders: (
      Array.isArray(data.recentOrders) ? data.recentOrders : []
    ).map((order) => ({
      orderId: toString(order.orderId),
      listingId: toString(order.listingId),
      listingTitle: toString(order.listingTitle) || "Listing unavailable",
      listingImage: toNullableString(order.listingImage),
      totalAmount: toNumber(order.totalAmount),
      status: toString(order.status) || "pending",
      paymentStatus: toString(order.paymentStatus) || "unpaid",
      createdAt: toString(order.createdAt),
    })),
  };
}

/**
 * Fetches the signed-in user's live dashboard overview: order totals,
 * amount spent, wishlist count, reviews written, and recent orders.
 */
export const getUserOverview = async (): Promise<UserOverviewResult> => {
  const baseUrl = process.env.BASE_API_URL;

  if (!baseUrl) {
    return {
      success: false,
      code: "CONFIG_ERROR",
      message: "Dashboard service is not configured. Please try again later.",
    };
  }

  const requestHeaders = await headers();
  const cookie = requestHeaders.get("cookie");

  if (!cookie) {
    return {
      success: false,
      code: "UNAUTHORIZED",
      message: "Please sign in to view your dashboard.",
    };
  }

  try {
    const res = await fetch(`${baseUrl}/api/v1/dashboard/user/overview`, {
      headers: { cookie },
      cache: "no-store",
    });

    const body = (await res.json().catch(() => null)) as
      | UserOverviewEnvelope
      | null;

    if (!res.ok || !body?.success || !body.data) {
      return {
        success: false,
        code: mapErrorCode(res.status),
        message:
          body?.message ??
          "Could not load your dashboard. Please try again.",
      };
    }

    return {
      success: true,
      data: normalizeUserOverview(body.data),
    };
  } catch (error) {
    console.error("getUserOverview error", error);
    return {
      success: false,
      code: "NETWORK_ERROR",
      message: "Could not reach the server. Please try again.",
    };
  }
};

export interface AdminOverviewKpis {
  totalUsers: number;
  bannedUsers: number;
  totalSellers: number;
  approvedSellers: number;
  pendingSellers: number;
  totalListings: number;
  pendingListings: number;
  totalOrders: number;
  paidOrders: number;
  platformRevenue: number;
  totalCategories: number;
  activeCategories: number;
}

export interface AdminOverviewData {
  kpis: AdminOverviewKpis;
}

export type AdminOverviewResult =
  | { success: true; data: AdminOverviewData }
  | {
      success: false;
      code: SellerOverviewErrorCode;
      message: string;
    };

interface AdminOverviewEnvelope {
  success?: boolean;
  message?: string;
  data?: { kpis?: Partial<AdminOverviewKpis> };
}

function normalizeAdminOverview(
  data: NonNullable<AdminOverviewEnvelope["data"]>,
): AdminOverviewData {
  const kpis = data.kpis ?? {};
  const count = (value: unknown) => Math.max(0, Math.trunc(toNumber(value)));

  return {
    kpis: {
      totalUsers: count(kpis.totalUsers),
      bannedUsers: count(kpis.bannedUsers),
      totalSellers: count(kpis.totalSellers),
      approvedSellers: count(kpis.approvedSellers),
      pendingSellers: count(kpis.pendingSellers),
      totalListings: count(kpis.totalListings),
      pendingListings: count(kpis.pendingListings),
      totalOrders: count(kpis.totalOrders),
      paidOrders: count(kpis.paidOrders),
      platformRevenue: Math.max(0, toNumber(kpis.platformRevenue)),
      totalCategories: count(kpis.totalCategories),
      activeCategories: count(kpis.activeCategories),
    },
  };
}

/**
 * Fetches platform-wide admin overview metrics computed by the backend
 * aggregation endpoints (users, sellers, listings, revenue, categories).
 */
export const getAdminOverview = async (): Promise<AdminOverviewResult> => {
  const baseUrl = process.env.BASE_API_URL;

  if (!baseUrl) {
    return {
      success: false,
      code: "CONFIG_ERROR",
      message: "Dashboard service is not configured. Please try again later.",
    };
  }

  const requestHeaders = await headers();
  const cookie = requestHeaders.get("cookie");

  if (!cookie) {
    return {
      success: false,
      code: "UNAUTHORIZED",
      message: "Please sign in to view the admin dashboard.",
    };
  }

  try {
    const res = await fetch(`${baseUrl}/api/v1/dashboard/admin/overview`, {
      headers: { cookie },
      cache: "no-store",
    });

    const body = (await res.json().catch(() => null)) as
      | AdminOverviewEnvelope
      | null;

    if (!res.ok || !body?.success || !body.data) {
      return {
        success: false,
        code: mapErrorCode(res.status),
        message:
          body?.message ??
          "Could not load the admin overview. Please try again.",
      };
    }

    return {
      success: true,
      data: normalizeAdminOverview(body.data),
    };
  } catch (error) {
    console.error("getAdminOverview error", error);
    return {
      success: false,
      code: "NETWORK_ERROR",
      message: "Could not reach the server. Please try again.",
    };
  }
};
