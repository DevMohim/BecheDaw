"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

export type SellerApplicationStatus = "pending" | "approved" | "rejected";
export type SellerApplicationFailureCode =
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "VALIDATION"
  | "NOT_FOUND"
  | "CONFLICT"
  | "CONFIG_ERROR"
  | "NETWORK_ERROR"
  | "SERVER_ERROR";

export interface MySellerApplication {
  applicationId: string;
  status: SellerApplicationStatus;
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
  submittedAt: string;
  reviewedAt: string;
  reviewNote: string;
  createdAt: string;
  updatedAt: string;
}

export interface SubmitSellerApplicationInput {
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
}

export type MySellerApplicationResult =
  | {
      success: true;
      data: MySellerApplication | null;
      message: string;
    }
  | {
      success: false;
      code: SellerApplicationFailureCode;
      message: string;
    };

export type SubmitSellerApplicationResult =
  | {
      success: true;
      data: MySellerApplication;
      message: string;
    }
  | {
      success: false;
      code: SellerApplicationFailureCode;
      message: string;
    };

export interface AdminSellerApplication {
  applicationId: string;
  userId: string;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  applicantAddress: string;
  applicantImage: string | null;
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
  status: SellerApplicationStatus;
  submittedAt: string;
  reviewedAt: string;
  reviewNote: string;
  reviewedByName: string;
  reviewedByEmail: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminSellerApplicationsSummary {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
}

export interface AdminSellerApplicationsFilters {
  q?: string;
  status?: string;
  page?: number;
  limit?: number;
}

export type AdminSellerApplicationsResult =
  | {
      success: true;
      applications: AdminSellerApplication[];
      summary: AdminSellerApplicationsSummary;
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    }
  | {
      success: false;
      code: SellerApplicationFailureCode;
      message: string;
    };

export type SellerApplicationMutationResult =
  | { success: true; message: string }
  | { success: false; code: SellerApplicationFailureCode; message: string };

interface ApiEnvelope {
  success?: boolean;
  message?: string;
  data?: unknown;
}

const EMPTY_SUMMARY: AdminSellerApplicationsSummary = {
  total: 0,
  pending: 0,
  approved: 0,
  rejected: 0,
};

const toString = (value: unknown): string =>
  typeof value === "string" ? value.trim() : "";

const toNumber = (value: unknown): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.max(0, Math.trunc(parsed)) : 0;
};

const toStatus = (value: unknown): SellerApplicationStatus => {
  const normalized = toString(value).toLowerCase();
  return normalized === "approved" || normalized === "rejected"
    ? normalized
    : "pending";
};

const mapErrorCode = (status: number): SellerApplicationFailureCode => {
  if (status === 400) return "VALIDATION";
  if (status === 401) return "UNAUTHORIZED";
  if (status === 403) return "FORBIDDEN";
  if (status === 404) return "NOT_FOUND";
  if (status === 409) return "CONFLICT";
  return "SERVER_ERROR";
};

async function getRequestContext(): Promise<
  | { ok: true; baseUrl: string; cookie: string }
  | { ok: false; result: { success: false; code: SellerApplicationFailureCode; message: string } }
> {
  const baseUrl = process.env.BASE_API_URL?.trim().replace(/\/+$/, "");

  if (!baseUrl) {
    return {
      ok: false,
      result: {
        success: false,
        code: "CONFIG_ERROR",
        message: "Seller application service is not configured.",
      },
    };
  }

  const cookie = (await headers()).get("cookie") ?? "";
  if (!cookie) {
    return {
      ok: false,
      result: {
        success: false,
        code: "UNAUTHORIZED",
        message: "Please sign in to continue.",
      },
    };
  }

  return { ok: true, baseUrl, cookie };
}

const readEnvelope = async (res: Response): Promise<ApiEnvelope | null> =>
  (await res.json().catch(() => null)) as ApiEnvelope | null;

function normalizeMyApplication(raw: unknown): MySellerApplication | null {
  if (!raw || typeof raw !== "object") return null;
  const value = raw as Record<string, unknown>;

  return {
    applicationId: toString(value.applicationId),
    status: toStatus(value.status),
    businessName: toString(value.businessName),
    businessDescription: toString(value.businessDescription),
    nidOrDocument: toString(value.nidOrDocument),
    submittedAt: toString(value.submittedAt),
    reviewedAt: toString(value.reviewedAt),
    reviewNote: toString(value.reviewNote),
    createdAt: toString(value.createdAt),
    updatedAt: toString(value.updatedAt),
  };
}

function normalizeAdminApplication(raw: unknown): AdminSellerApplication {
  const value = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;

  return {
    applicationId: toString(value.applicationId),
    userId: toString(value.userId),
    applicantName: toString(value.applicantName) || "Applicant unavailable",
    applicantEmail: toString(value.applicantEmail),
    applicantPhone: toString(value.applicantPhone),
    applicantAddress: toString(value.applicantAddress),
    applicantImage: toString(value.applicantImage) || null,
    businessName: toString(value.businessName),
    businessDescription: toString(value.businessDescription),
    nidOrDocument: toString(value.nidOrDocument),
    status: toStatus(value.status),
    submittedAt: toString(value.submittedAt),
    reviewedAt: toString(value.reviewedAt),
    reviewNote: toString(value.reviewNote),
    reviewedByName: toString(value.reviewedByName),
    reviewedByEmail: toString(value.reviewedByEmail),
    createdAt: toString(value.createdAt),
    updatedAt: toString(value.updatedAt),
  };
}

/** Returns the signed-in buyer's current seller application. */
export const getMySellerApplication =
  async (): Promise<MySellerApplicationResult> => {
    const context = await getRequestContext();
    if (!context.ok) return context.result;

    try {
      const res = await fetch(`${context.baseUrl}/api/v1/seller-applications/me`, {
        headers: { cookie: context.cookie },
        cache: "no-store",
      });
      const body = await readEnvelope(res);

      if (!res.ok || !body?.success) {
        return {
          success: false,
          code: mapErrorCode(res.status),
          message:
            body?.message ??
            "Could not load your seller application. Please try again.",
        };
      }

      return {
        success: true,
        data: normalizeMyApplication(body.data),
        message: body.message ?? "Seller application loaded",
      };
    } catch (error) {
      console.error("getMySellerApplication error", error);
      return {
        success: false,
        code: "NETWORK_ERROR",
        message: "Could not reach the server. Please try again.",
      };
    }
  };

/** Submits a new seller application or reapplies after rejection. */
export const submitSellerApplication = async (
  input: SubmitSellerApplicationInput,
): Promise<SubmitSellerApplicationResult> => {
  const context = await getRequestContext();
  if (!context.ok) return context.result;

  try {
    const res = await fetch(`${context.baseUrl}/api/v1/seller-applications`, {
      method: "POST",
      headers: {
        cookie: context.cookie,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        businessName: input.businessName.trim(),
        businessDescription: input.businessDescription.trim(),
        nidOrDocument: input.nidOrDocument.trim(),
      }),
      cache: "no-store",
    });
    const body = await readEnvelope(res);
    const data = normalizeMyApplication(body?.data);

    if (!res.ok || !body?.success || !data) {
      return {
        success: false,
        code: mapErrorCode(res.status),
        message: body?.message ?? "Could not submit your application.",
      };
    }

    revalidatePath("/dashboard/user/become-seller");
    revalidatePath("/dashboard/admin/users");

    return {
      success: true,
      data,
      message: body.message ?? "Seller application submitted successfully",
    };
  } catch (error) {
    console.error("submitSellerApplication error", error);
    return {
      success: false,
      code: "NETWORK_ERROR",
      message: "Network error. Please try again in a moment.",
    };
  }
};

/** Admin-only paginated seller application list. */
export const getAdminSellerApplications = async (
  filters: AdminSellerApplicationsFilters = {},
): Promise<AdminSellerApplicationsResult> => {
  const context = await getRequestContext();
  if (!context.ok) return context.result;

  const params = new URLSearchParams();
  if (filters.q?.trim()) params.set("q", filters.q.trim().slice(0, 100));
  if (filters.status) params.set("status", filters.status);
  if (filters.page && filters.page > 1) {
    params.set("page", String(filters.page));
  }
  if (filters.limit) params.set("limit", String(filters.limit));
  const query = params.toString();

  try {
    const res = await fetch(
      `${context.baseUrl}/api/v1/seller-applications/admin${query ? `?${query}` : ""}`,
      {
        headers: { cookie: context.cookie },
        cache: "no-store",
      },
    );
    const body = await readEnvelope(res);

    if (!res.ok || !body?.success || !body.data) {
      return {
        success: false,
        code: mapErrorCode(res.status),
        message:
          body?.message ??
          "Could not load seller applications. Please try again.",
      };
    }

    const data = body.data as {
      applications?: unknown;
      summary?: Record<string, unknown>;
      total?: unknown;
      page?: unknown;
      limit?: unknown;
      totalPages?: unknown;
    };
    const summary = data.summary ?? {};

    return {
      success: true,
      applications: (Array.isArray(data.applications)
        ? data.applications
        : []
      ).map(normalizeAdminApplication),
      summary: {
        total: toNumber(summary.total ?? EMPTY_SUMMARY.total),
        pending: toNumber(summary.pending ?? EMPTY_SUMMARY.pending),
        approved: toNumber(summary.approved ?? EMPTY_SUMMARY.approved),
        rejected: toNumber(summary.rejected ?? EMPTY_SUMMARY.rejected),
      },
      total: toNumber(data.total),
      page: Math.max(1, toNumber(data.page) || 1),
      limit: Math.max(1, toNumber(data.limit) || 10),
      totalPages: toNumber(data.totalPages),
    };
  } catch (error) {
    console.error("getAdminSellerApplications error", error);
    return {
      success: false,
      code: "NETWORK_ERROR",
      message: "Could not reach the server. Please try again.",
    };
  }
};

/** Admin-only approve/reject action for a pending seller application. */
export const reviewSellerApplication = async (
  applicationId: string,
  payload: { status: "approved" | "rejected"; reviewNote?: string },
): Promise<SellerApplicationMutationResult> => {
  const context = await getRequestContext();
  if (!context.ok) return context.result;

  try {
    const res = await fetch(
      `${context.baseUrl}/api/v1/seller-applications/admin/${encodeURIComponent(applicationId)}`,
      {
        method: "PATCH",
        headers: {
          cookie: context.cookie,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: payload.status,
          ...(payload.status === "rejected" && payload.reviewNote?.trim()
            ? { reviewNote: payload.reviewNote.trim() }
            : {}),
        }),
        cache: "no-store",
      },
    );
    const body = await readEnvelope(res);

    if (!res.ok || !body?.success) {
      return {
        success: false,
        code: mapErrorCode(res.status),
        message: body?.message ?? "Could not update the application.",
      };
    }

    revalidatePath("/dashboard/admin/users");
    revalidatePath("/dashboard/admin/sellers");
    revalidatePath("/dashboard/seller");
    revalidatePath("/dashboard/user/become-seller");

    return {
      success: true,
      message:
        body.message ??
        (payload.status === "approved"
          ? "Seller application approved"
          : "Seller application rejected"),
    };
  } catch (error) {
    console.error("reviewSellerApplication error", error);
    return {
      success: false,
      code: "NETWORK_ERROR",
      message: "Could not reach the server. Please try again.",
    };
  }
};
