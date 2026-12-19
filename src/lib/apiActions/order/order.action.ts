"use server";

import { apiFetch } from "@/lib/apiActions/apiFetch";

export interface CheckoutPayload {
  listingId: string;
  fullName: string;
  phone: string;
  shippingAddress: string;
  deliveryNote?: string;
}

export type CheckoutErrorCode =
  | "INVALID_INPUT"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "CONFIG_ERROR"
  | "NETWORK_ERROR"
  | "SERVER_ERROR";

export type StartCheckoutResult =
  | { success: true; url: string; orderId: string }
  | { success: false; code: CheckoutErrorCode; message: string };

interface ApiEnvelope<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

const mapErrorCode = (status: number): CheckoutErrorCode => {
  if (status === 401) return "UNAUTHORIZED";
  if (status === 403) return "FORBIDDEN";
  if (status === 400 || status === 404 || status === 409) return "INVALID_INPUT";
  return "SERVER_ERROR";
};

/**
 * Creates a pending order on the backend and asks it to start a Stripe
 * Checkout Session. The backend derives the price from the listing document,
 * so only the listing id and shipping details are sent from here.
 */
export const startCheckout = async (
  payload: CheckoutPayload,
): Promise<StartCheckoutResult> => {
  const post = async <T>(path: string, body: unknown) => {
    const res = await apiFetch(path, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const envelope = (await res.json().catch(() => null)) as ApiEnvelope<T> | null;

    return {
      ok: res.ok && Boolean(envelope?.success),
      status: res.status,
      envelope,
    };
  };

  try {
    // 1. Create the order (buyer id + price are resolved on the server)
    const orderRes = await post<{ orderId?: string }>("/api/v1/orders", {
      listingId: payload.listingId,
      fullName: payload.fullName,
      phone: payload.phone,
      shippingAddress: payload.shippingAddress,
      deliveryNote: payload.deliveryNote ?? "",
    });

    const orderId = orderRes.envelope?.data?.orderId;

    if (!orderRes.ok || !orderId) {
      return {
        success: false,
        code: mapErrorCode(orderRes.status),
        message:
          orderRes.envelope?.message ??
          "Could not create your order. Please try again.",
      };
    }

    // 2. Create the Stripe Checkout Session for that order
    const paymentRes = await post<{ url?: string }>("/api/v1/payments/init", {
      orderId,
    });

    const url = paymentRes.envelope?.data?.url;

    if (!paymentRes.ok || !url) {
      return {
        success: false,
        code: mapErrorCode(paymentRes.status),
        message:
          paymentRes.envelope?.message ??
          "Could not start payment. Please try again.",
      };
    }

    return { success: true, url, orderId };
  } catch (error) {
    console.error("startCheckout error", error);
    return {
      success: false,
      code: "NETWORK_ERROR",
      message: "Could not reach the server. Please try again.",
    };
  }
};

export type MyOrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";

export type MyOrderPaymentStatus = "unpaid" | "paid" | "failed" | "refunded";

/** Buyer-facing order row returned by GET /api/v1/orders/my-orders. */
export interface MyOrder {
  orderId: string;
  listingId: string;
  listingTitle: string;
  listingImage: string | null;
  condition: string | null;
  sellerId: string;
  sellerName: string;
  itemPrice: number;
  deliveryFee: number;
  totalAmount: number;
  status: MyOrderStatus;
  paymentStatus: MyOrderPaymentStatus;
  buyerName: string;
  buyerPhone: string;
  shippingAddress: string;
  deliveryNote: string;
  createdAt: string;
  updatedAt: string;
}

export interface MyOrdersFilters {
  status?: string;
  q?: string;
  page?: number;
  limit?: number;
}

export type MyOrdersResult =
  | {
      success: true;
      orders: MyOrder[];
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    }
  | {
      success: false;
      code:
        | "UNAUTHORIZED"
        | "FORBIDDEN"
        | "CONFIG_ERROR"
        | "NETWORK_ERROR"
        | "SERVER_ERROR";
      message: string;
    };

interface MyOrdersEnvelope {
  success?: boolean;
  message?: string;
  data?: {
    orders?: MyOrder[];
    total?: number;
    page?: number;
    limit?: number;
    totalPages?: number;
  };
}

/** Fetches the signed-in buyer's orders with server-side filter/search/pagination. */
export const getMyOrders = async (
  filters: MyOrdersFilters = {},
): Promise<MyOrdersResult> => {
  const params = new URLSearchParams();
  if (filters.status) params.set("status", filters.status);
  if (filters.q?.trim()) params.set("q", filters.q.trim().slice(0, 100));
  if (filters.page && filters.page > 1) {
    params.set("page", String(filters.page));
  }
  if (filters.limit) params.set("limit", String(filters.limit));

  const queryString = params.toString();

  try {
    const res = await apiFetch(
      `/api/v1/orders/my-orders${queryString ? `?${queryString}` : ""}`,
    );

    const body = (await res.json().catch(() => null)) as MyOrdersEnvelope | null;

    if (!res.ok || !body?.success) {
      if (res.status === 401 || res.status === 403) {
        return {
          success: false,
          code: res.status === 401 ? "UNAUTHORIZED" : "FORBIDDEN",
          message:
            body?.message ??
            (res.status === 401
              ? "Please sign in to view your orders."
              : "You do not have permission to view these orders."),
        };
      }

      return {
        success: false,
        code: "SERVER_ERROR",
        message:
          body?.message ?? "Could not load your orders. Please try again.",
      };
    }

    const data = body.data;

    return {
      success: true,
      orders: Array.isArray(data?.orders) ? data.orders : [],
      total: data?.total ?? 0,
      page: data?.page ?? 1,
      limit: data?.limit ?? 10,
      totalPages: data?.totalPages ?? 0,
    };
  } catch (error) {
    console.error("getMyOrders error", error);
    return {
      success: false,
      code: "NETWORK_ERROR",
      message: "Could not reach the server. Please try again.",
    };
  }
};

export type SellerOrderUpdateStatus = "confirmed" | "cancelled" | "shipped";

export type SellerErrorCode =
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "INVALID_INPUT"
  | "NOT_FOUND"
  | "CONFLICT"
  | "CONFIG_ERROR"
  | "NETWORK_ERROR"
  | "SERVER_ERROR";

/** Seller-facing order row returned by GET /api/v1/orders/seller-sales. */
export interface SellerSale {
  orderId: string;
  listingId: string;
  listingTitle: string;
  listingImage: string | null;
  buyerId: string;
  buyerName: string;
  buyerPhone: string;
  shippingAddress: string;
  deliveryNote: string;
  itemPrice: number;
  deliveryFee: number;
  totalAmount: number;
  status: MyOrderStatus;
  paymentStatus: MyOrderPaymentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface SellerSalesSummary {
  totalSales: number;
  pendingOrders: number;
  completedOrders: number;
  revenue: number;
}

export interface SellerSalesFilters {
  status?: string;
  page?: number;
  limit?: number;
}

export type SellerSalesResult =
  | {
      success: true;
      orders: SellerSale[];
      summary: SellerSalesSummary;
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    }
  | {
      success: false;
      code: SellerErrorCode;
      message: string;
    };

interface SellerSalesEnvelope {
  success?: boolean;
  message?: string;
  data?: {
    orders?: SellerSale[];
    summary?: Partial<SellerSalesSummary>;
    total?: number;
    page?: number;
    limit?: number;
    totalPages?: number;
  };
}

const mapSellerErrorCode = (status: number): SellerErrorCode => {
  if (status === 401) return "UNAUTHORIZED";
  if (status === 403) return "FORBIDDEN";
  if (status === 404) return "NOT_FOUND";
  if (status === 409) return "CONFLICT";
  if (status === 400) return "INVALID_INPUT";
  return "SERVER_ERROR";
};

/** Fetches the signed-in seller's incoming orders with server-side filtering/pagination. */
export const getSellerSales = async (
  filters: SellerSalesFilters = {},
): Promise<SellerSalesResult> => {
  const params = new URLSearchParams();
  if (filters.status) params.set("status", filters.status);
  if (filters.page && filters.page > 1) {
    params.set("page", String(filters.page));
  }
  if (filters.limit) params.set("limit", String(filters.limit));

  const queryString = params.toString();

  try {
    const res = await apiFetch(
      `/api/v1/orders/seller-sales${queryString ? `?${queryString}` : ""}`,
    );

    const body = (await res.json().catch(() => null)) as SellerSalesEnvelope | null;

    if (!res.ok || !body?.success) {
      return {
        success: false,
        code: mapSellerErrorCode(res.status),
        message:
          body?.message ?? "Could not load your sales. Please try again.",
      };
    }

    const data = body.data;
    const summary = data?.summary ?? {};

    return {
      success: true,
      orders: Array.isArray(data?.orders) ? data.orders : [],
      summary: {
        totalSales: Number(summary.totalSales ?? 0) || 0,
        pendingOrders: Number(summary.pendingOrders ?? 0) || 0,
        completedOrders: Number(summary.completedOrders ?? 0) || 0,
        revenue: Number(summary.revenue ?? 0) || 0,
      },
      total: data?.total ?? 0,
      page: data?.page ?? 1,
      limit: data?.limit ?? 10,
      totalPages: data?.totalPages ?? 0,
    };
  } catch (error) {
    console.error("getSellerSales error", error);
    return {
      success: false,
      code: "NETWORK_ERROR",
      message: "Could not reach the server. Please try again.",
    };
  }
};

export type UpdateSellerOrderStatusResult =
  | {
      success: true;
      message: string;
      data: {
        orderId: string;
        status: MyOrderStatus;
        paymentStatus: MyOrderPaymentStatus;
        updatedAt: string;
      };
    }
  | { success: false; code: SellerErrorCode; message: string };

/** Updates one of the seller's own orders through an allowed status transition. */
export const updateSellerOrderStatus = async (
  orderId: string,
  status: SellerOrderUpdateStatus,
): Promise<UpdateSellerOrderStatusResult> => {
  if (!/^[a-f\d]{24}$/i.test(orderId)) {
    return {
      success: false,
      code: "INVALID_INPUT",
      message: "Invalid order id.",
    };
  }

  try {
    const res = await apiFetch(`/api/v1/orders/${orderId}/status`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status }),
    });

    const body = (await res.json().catch(() => null)) as ApiEnvelope<{
      orderId?: string;
      status?: MyOrderStatus;
      paymentStatus?: MyOrderPaymentStatus;
      updatedAt?: string;
    }> | null;

    if (!res.ok || !body?.success || !body.data) {
      return {
        success: false,
        code: mapSellerErrorCode(res.status),
        message: body?.message ?? "Could not update order status. Please try again.",
      };
    }

    return {
      success: true,
      message: body.message ?? "Order status updated successfully",
      data: {
        orderId: body.data.orderId ?? orderId,
        status: body.data.status ?? status,
        paymentStatus: body.data.paymentStatus ?? "unpaid",
        updatedAt: body.data.updatedAt ?? new Date().toISOString(),
      },
    };
  } catch (error) {
    console.error("updateSellerOrderStatus error", error);
    return {
      success: false,
      code: "NETWORK_ERROR",
      message: "Could not reach the server. Please try again.",
    };
  }
};

export interface AdminOrderPayment {
  transactionId: string;
  method: string;
  status: string;
  amount: number;
  paidAt: string;
  createdAt: string;
}

/** Admin-facing order row returned by GET /api/v1/orders/admin. */
export interface AdminOrder {
  orderId: string;
  listingId: string;
  listingTitle: string;
  listingImage: string | null;
  buyerId: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  shippingAddress: string;
  deliveryNote: string;
  sellerId: string;
  sellerName: string;
  sellerEmail: string;
  sellerBusinessName: string;
  sellerPhone: string;
  itemPrice: number;
  deliveryFee: number;
  totalAmount: number;
  status: MyOrderStatus;
  paymentStatus: MyOrderPaymentStatus;
  payment: AdminOrderPayment | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminOrdersSummary {
  totalOrders: number;
  pendingOrders: number;
  confirmedOrders: number;
  shippedOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  refundedOrders: number;
  paidOrders: number;
  unpaidOrders: number;
  platformRevenue: number;
}

export interface AdminOrdersFilters {
  q?: string;
  status?: string;
  paymentStatus?: string;
  page?: number;
  limit?: number;
}

export type AdminOrdersResult =
  | {
      success: true;
      orders: AdminOrder[];
      summary: AdminOrdersSummary;
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    }
  | {
      success: false;
      code:
        | "UNAUTHORIZED"
        | "FORBIDDEN"
        | "CONFIG_ERROR"
        | "NETWORK_ERROR"
        | "SERVER_ERROR";
      message: string;
    };

interface AdminOrdersEnvelope {
  success?: boolean;
  message?: string;
  data?: {
    orders?: AdminOrder[];
    summary?: Partial<AdminOrdersSummary>;
    total?: number;
    page?: number;
    limit?: number;
    totalPages?: number;
  };
}

const mapAdminOrderErrorCode = (
  status: number,
): "UNAUTHORIZED" | "FORBIDDEN" | "SERVER_ERROR" => {
  if (status === 401) return "UNAUTHORIZED";
  if (status === 403) return "FORBIDDEN";
  return "SERVER_ERROR";
};

const adminCount = (value: unknown): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.max(0, Math.trunc(parsed)) : 0;
};

/** Fetches platform-wide orders for admins with server-side search/filter/pagination. */
export const getAdminOrders = async (
  filters: AdminOrdersFilters = {},
): Promise<AdminOrdersResult> => {
  const params = new URLSearchParams();
  if (filters.q?.trim()) params.set("q", filters.q.trim().slice(0, 100));
  if (filters.status) params.set("status", filters.status);
  if (filters.paymentStatus) {
    params.set("paymentStatus", filters.paymentStatus);
  }
  if (filters.page && filters.page > 1) {
    params.set("page", String(filters.page));
  }
  if (filters.limit) params.set("limit", String(filters.limit));

  const queryString = params.toString();

  try {
    const res = await apiFetch(
      `/api/v1/orders/admin${queryString ? `?${queryString}` : ""}`,
    );

    const body = (await res
      .json()
      .catch(() => null)) as AdminOrdersEnvelope | null;

    if (!res.ok || !body?.success || !body.data) {
      return {
        success: false,
        code: mapAdminOrderErrorCode(res.status),
        message:
          body?.message ?? "Could not load platform orders. Please try again.",
      };
    }

    const data = body.data;
    const rawSummary = data.summary ?? {};

    return {
      success: true,
      orders: Array.isArray(data.orders) ? data.orders : [],
      summary: {
        totalOrders: adminCount(rawSummary.totalOrders),
        pendingOrders: adminCount(rawSummary.pendingOrders),
        confirmedOrders: adminCount(rawSummary.confirmedOrders),
        shippedOrders: adminCount(rawSummary.shippedOrders),
        deliveredOrders: adminCount(rawSummary.deliveredOrders),
        cancelledOrders: adminCount(rawSummary.cancelledOrders),
        refundedOrders: adminCount(rawSummary.refundedOrders),
        paidOrders: adminCount(rawSummary.paidOrders),
        unpaidOrders: adminCount(rawSummary.unpaidOrders),
        platformRevenue: Math.max(0, Number(rawSummary.platformRevenue ?? 0) || 0),
      },
      total: adminCount(data.total),
      page: Math.max(1, adminCount(data.page) || 1),
      limit: Math.max(1, adminCount(data.limit) || 10),
      totalPages: adminCount(data.totalPages),
    };
  } catch (error) {
    console.error("getAdminOrders error", error);
    return {
      success: false,
      code: "NETWORK_ERROR",
      message: "Could not reach the server. Please try again.",
    };
  }
};

export interface OrderDetailPayment {
  transactionId: string;
  method: string;
  status: string;
  amount: number;
  paidAt: string;
  createdAt: string;
}

export interface OrderDetailReview {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
}

/** Full order detail returned by GET /api/v1/orders/:id. */
export interface OrderDetail extends MyOrder {
  buyerId: string;
  categoryName: string;
  sellerBusinessName: string;
  payment: OrderDetailPayment | null;
  review: OrderDetailReview | null;
}

export type OrderDetailResult =
  | { success: true; order: OrderDetail }
  | {
      success: false;
      code: SellerErrorCode | "INVALID_ID";
      message: string;
    };

/** Fetches one order (buyer, seller on the order, or admin only). */
export const getOrderById = async (
  orderId: string,
): Promise<OrderDetailResult> => {
  if (!/^[a-f\d]{24}$/i.test(orderId)) {
    return { success: false, code: "INVALID_ID", message: "Invalid order id." };
  }

  try {
    const res = await apiFetch(`/api/v1/orders/${orderId}`);
    const body = (await res.json().catch(() => null)) as {
      success?: boolean;
      message?: string;
      data?: OrderDetail;
    } | null;

    if (!res.ok || !body?.success || !body.data) {
      return {
        success: false,
        code: mapSellerErrorCode(res.status),
        message: body?.message ?? "Could not load this order. Please try again.",
      };
    }

    return { success: true, order: body.data };
  } catch (error) {
    console.error("getOrderById error", error);
    return {
      success: false,
      code: "NETWORK_ERROR",
      message: "Could not reach the server. Please try again.",
    };
  }
};

export type MarkDeliveredResult =
  | {
      success: true;
      message: string;
      data: {
        orderId: string;
        status: MyOrderStatus;
        paymentStatus: MyOrderPaymentStatus;
        updatedAt: string;
      };
    }
  | { success: false; code: SellerErrorCode; message: string };

/** Buyer confirms they received a shipped order. */
export const markOrderDelivered = async (
  orderId: string,
): Promise<MarkDeliveredResult> => {
  if (!/^[a-f\d]{24}$/i.test(orderId)) {
    return { success: false, code: "INVALID_INPUT", message: "Invalid order id." };
  }

  try {
    const res = await apiFetch(`/api/v1/orders/${orderId}/deliver`, {
      method: "PATCH",
    });
    const body = (await res.json().catch(() => null)) as {
      success?: boolean;
      message?: string;
      data?: {
        orderId?: string;
        status?: MyOrderStatus;
        paymentStatus?: MyOrderPaymentStatus;
        updatedAt?: string;
      };
    } | null;

    if (!res.ok || !body?.success || !body.data) {
      return {
        success: false,
        code: mapSellerErrorCode(res.status),
        message:
          body?.message ?? "Could not mark this order as delivered. Please try again.",
      };
    }

    return {
      success: true,
      message: body.message ?? "Order marked as delivered",
      data: {
        orderId: body.data.orderId ?? orderId,
        status: body.data.status ?? "delivered",
        paymentStatus: body.data.paymentStatus ?? "unpaid",
        updatedAt: body.data.updatedAt ?? new Date().toISOString(),
      },
    };
  } catch (error) {
    console.error("markOrderDelivered error", error);
    return {
      success: false,
      code: "NETWORK_ERROR",
      message: "Could not reach the server. Please try again.",
    };
  }
};
