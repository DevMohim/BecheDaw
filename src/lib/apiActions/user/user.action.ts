"use server";

import { revalidatePath } from "next/cache";

import { apiFetch } from "@/lib/apiActions/apiFetch";
import type { ApiAuthErrorCode } from "@/lib/apiActions/apiFetch";

export type SellerStatus = "pending" | "approved" | "rejected";

export interface Seller {
  _id: string;
  name: string;
  email: string;
  profileImage?: string | null;
  image?: string | null;
  phone?: string | null;
  address?: string | null;
  role: "seller";
  sellerStatus?: SellerStatus | null;
  businessName?: string | null;
  businessDescription?: string | null;
  isBanned?: boolean | null;
  wishlist?: string[];
  createdAt?: string | Date | null;
  updatedAt?: string | Date | null;
}

export interface SellerFilters {
  q?: string;
  status?: string;
}

export interface SellerMeta {
  total: number;
  approved: number;
  pending: number;
  rejected: number;
  banned: number;
  flagged: number;
  filteredTotal: number;
}

export interface SellerResponse {
  success: boolean;
  message: string;
  data: Seller[];
  meta: SellerMeta;
}

export interface SellerMutationResult {
  success: boolean;
  message: string;
  code?: ApiAuthErrorCode;
}

const buildFilterQuery = (filters?: { q?: string; status?: string }) => {
  const params = new URLSearchParams();
  const q = filters?.q?.trim();
  if (q) params.set("q", q);
  if (filters?.status && filters.status !== "all") {
    params.set("status", filters.status);
  }
  const query = params.toString();
  return query ? `?${query}` : "";
};

const mapAuthCode = (status: number): ApiAuthErrorCode | undefined => {
  if (status === 401) return "UNAUTHORIZED";
  if (status === 403) return "FORBIDDEN";
  return undefined;
};

export const getSellers = async (
  filters?: SellerFilters,
): Promise<SellerResponse | undefined> => {
  try {
    const res = await apiFetch(
      `/api/v1/allUsers/sellers${buildFilterQuery(filters)}`,
    );
    if (!res.ok) {
      throw new Error("Get user api not working");
    }

    return (await res.json()) as SellerResponse;
  } catch (err) {
    console.log("get seller error", err);
    return undefined;
  }
};

const updateSeller = async (
  id: string,
  payload: { sellerStatus?: SellerStatus; isBanned?: boolean },
): Promise<SellerMutationResult> => {
  try {
    const res = await apiFetch(`/api/v1/allUsers/sellers/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const body = (await res.json().catch(() => null)) as
      | { success?: boolean; message?: string }
      | null;

    if (!res.ok || !body?.success) {
      return {
        success: false,
        message: body?.message ?? "Could not update seller. Please try again.",
        code: mapAuthCode(res.status),
      };
    }

    revalidatePath("/dashboard/admin/sellers");
    return { success: true, message: body.message ?? "Seller updated" };
  } catch (err) {
    console.log("update seller error", err);
    return {
      success: false,
      message: "Could not reach the server. Please try again.",
    };
  }
};

export const updateSellerStatus = async (
  id: string,
  sellerStatus: SellerStatus,
): Promise<SellerMutationResult> => updateSeller(id, { sellerStatus });

export const updateSellerBan = async (
  id: string,
  isBanned: boolean,
): Promise<SellerMutationResult> => updateSeller(id, { isBanned });

export interface User {
  _id: string;
  name: string;
  email: string;
  image?: string | null;
  profileImage?: string | null;
  phone?: string | null;
  address?: string | null;
  role: "user";
  isBanned?: boolean | null;
  createdAt?: string | Date | null;
  updatedAt?: string | Date | null;
}

export interface UserFilters {
  q?: string;
  status?: string;
}

export interface UserMeta {
  total: number;
  active: number;
  banned: number;
  filteredTotal: number;
}

export interface UserResponse {
  success: boolean;
  message: string;
  data: User[];
  meta: UserMeta;
}

export const getUsers = async (
  filters?: UserFilters,
): Promise<UserResponse | undefined> => {
  try {
    const res = await apiFetch(
      `/api/v1/allUsers/users${buildFilterQuery(filters)}`,
    );
    if (!res.ok) {
      throw new Error("Get users api not working");
    }

    return (await res.json()) as UserResponse;
  } catch (err) {
    console.log("get users error", err);
    return undefined;
  }
};

const updateUser = async (
  id: string,
  payload: { isBanned?: boolean; promote?: true },
  options: { revalidateSellers?: boolean } = {},
): Promise<SellerMutationResult> => {
  try {
    const res = await apiFetch(`/api/v1/allUsers/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const body = (await res.json().catch(() => null)) as
      | { success?: boolean; message?: string }
      | null;

    if (!res.ok || !body?.success) {
      return {
        success: false,
        message: body?.message ?? "Could not update user. Please try again.",
        code: mapAuthCode(res.status),
      };
    }

    revalidatePath("/dashboard/admin/users");
    if (options.revalidateSellers) {
      revalidatePath("/dashboard/admin/sellers");
    }
    return { success: true, message: body.message ?? "User updated" };
  } catch (err) {
    console.log("update user error", err);
    return {
      success: false,
      message: "Could not reach the server. Please try again.",
    };
  }
};

export const updateUserBan = async (
  id: string,
  isBanned: boolean,
): Promise<SellerMutationResult> => updateUser(id, { isBanned });

export const promoteUserToSeller = async (
  id: string,
): Promise<SellerMutationResult> =>
  updateUser(id, { promote: true }, { revalidateSellers: true });
