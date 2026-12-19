"use server";

import { headers } from "next/headers";

export type AdminTransactionStatus =
  | "pending"
  | "paid"
  | "failed"
  | "refunded";

export type AdminTransactionMethod = "stripe" | "sslcommerz";

/** Admin-facing payment/transaction row returned by GET /api/v1/payments/admin. */
export interface AdminTransaction {
  transactionId: string;
  paymentId: string;
  orderId: string;
  amount: number;
  method: string;
  status: AdminTransactionStatus;
  gatewayIntent: string;
  gatewayStatus: string;
  buyerId: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  orderFound: boolean;
  listingId: string;
  listingTitle: string;
  listingImage: string | null;
  orderStatus: string;
  orderPaymentStatus: string;
  orderTotalAmount: number;
  sellerId: string;
  sellerName: string;
  sellerBusinessName: string;
  sellerEmail: string;
  createdAt: string;
  updatedAt: string;
  paidAt: string;
}

export interface AdminTransactionsSummary {
  totalTransactions: number;
  paidTransactions: number;
  pendingTransactions: number;
  failedTransactions: number;
  refundedTransactions: number;
  collectedAmount: number;
}

export interface AdminTransactionsFilters {
  q?: string;
  status?: string;
  method?: string;
  page?: number;
  limit?: number;
}

export type AdminTransactionsResult =
  | {
      success: true;
      transactions: AdminTransaction[];
      summary: AdminTransactionsSummary;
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

interface AdminTransactionsEnvelope {
  success?: boolean;
  message?: string;
  data?: {
    transactions?: AdminTransaction[];
    summary?: Partial<AdminTransactionsSummary>;
    total?: number;
    page?: number;
    limit?: number;
    totalPages?: number;
  };
}

const mapAdminTransactionErrorCode = (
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

/** Fetches platform-wide transactions for admins with server-side search/filter/pagination. */
export const getAdminTransactions = async (
  filters: AdminTransactionsFilters = {},
): Promise<AdminTransactionsResult> => {
  const baseUrl = process.env.BASE_API_URL;

  if (!baseUrl) {
    return {
      success: false,
      code: "CONFIG_ERROR",
      message: "Transactions service is not configured. Please try again later.",
    };
  }

  const requestHeaders = await headers();
  const cookie = requestHeaders.get("cookie");

  if (!cookie) {
    return {
      success: false,
      code: "UNAUTHORIZED",
      message: "Please sign in to view platform transactions.",
    };
  }

  const params = new URLSearchParams();
  if (filters.q?.trim()) params.set("q", filters.q.trim().slice(0, 100));
  if (filters.status) params.set("status", filters.status);
  if (filters.method) params.set("method", filters.method);
  if (filters.page && filters.page > 1) {
    params.set("page", String(filters.page));
  }
  if (filters.limit) params.set("limit", String(filters.limit));

  const queryString = params.toString();

  try {
    const res = await fetch(
      `${baseUrl}/api/v1/payments/admin${queryString ? `?${queryString}` : ""}`,
      {
        headers: { cookie },
        cache: "no-store",
      },
    );

    const body = (await res
      .json()
      .catch(() => null)) as AdminTransactionsEnvelope | null;

    if (!res.ok || !body?.success || !body.data) {
      return {
        success: false,
        code: mapAdminTransactionErrorCode(res.status),
        message:
          body?.message ??
          "Could not load platform transactions. Please try again.",
      };
    }

    const data = body.data;
    const rawSummary = data.summary ?? {};

    return {
      success: true,
      transactions: Array.isArray(data.transactions)
        ? data.transactions
        : [],
      summary: {
        totalTransactions: adminCount(rawSummary.totalTransactions),
        paidTransactions: adminCount(rawSummary.paidTransactions),
        pendingTransactions: adminCount(rawSummary.pendingTransactions),
        failedTransactions: adminCount(rawSummary.failedTransactions),
        refundedTransactions: adminCount(rawSummary.refundedTransactions),
        collectedAmount: Math.max(
          0,
          Number(rawSummary.collectedAmount ?? 0) || 0,
        ),
      },
      total: adminCount(data.total),
      page: Math.max(1, adminCount(data.page) || 1),
      limit: Math.max(1, adminCount(data.limit) || 10),
      totalPages: adminCount(data.totalPages),
    };
  } catch (error) {
    console.error("getAdminTransactions error", error);
    return {
      success: false,
      code: "NETWORK_ERROR",
      message: "Could not reach the server. Please try again.",
    };
  }
};
