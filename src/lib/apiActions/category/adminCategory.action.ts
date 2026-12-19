"use server";

import { revalidatePath } from "next/cache";

import { apiFetch } from "@/lib/apiActions/apiFetch";

export type CategoryStatusFilter = "all" | "active" | "inactive";

export type ApiAuthErrorCode = "UNAUTHORIZED" | "FORBIDDEN";

export interface AdminCategory {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image: string | null;
  isActive: boolean;
  listingCount: number;
  activeListingCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdminCategoryMeta {
  total: number;
  active: number;
  inactive: number;
  totalListings: number;
  filteredTotal: number;
}

export interface AdminCategoriesResult {
  data: AdminCategory[];
  meta: AdminCategoryMeta;
}

export interface CategoryInput {
  name: string;
  slug: string;
  description: string;
  image: string;
  isActive: boolean;
}

export type CategoryUpdateInput = Partial<CategoryInput>;

export type CategoryMutationResult =
  | { success: true; message: string; data?: AdminCategory }
  | { success: false; message: string; code?: ApiAuthErrorCode };

interface AdminCategoryEnvelope {
  success?: boolean;
  message?: string;
  data?: Partial<AdminCategory>;
  meta?: Partial<AdminCategoryMeta>;
}

interface AdminCategoryListEnvelope {
  success?: boolean;
  message?: string;
  data?: Partial<AdminCategory>[];
  meta?: Partial<AdminCategoryMeta>;
}

const EMPTY_META: AdminCategoryMeta = {
  total: 0,
  active: 0,
  inactive: 0,
  totalListings: 0,
  filteredTotal: 0,
};

const OBJECT_ID_REGEX = /^[a-f\d]{24}$/i;

const toNumber = (value: unknown): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.max(0, Math.trunc(parsed)) : 0;
};

const toString = (value: unknown): string =>
  typeof value === "string" ? value : "";

const toNullableString = (value: unknown): string | null =>
  typeof value === "string" && value.trim() ? value.trim() : null;

function normalizeCategory(raw: Partial<AdminCategory>): AdminCategory {
  return {
    _id: toString(raw._id),
    name: toString(raw.name) || "Untitled category",
    slug: toString(raw.slug),
    description: toString(raw.description),
    image: toNullableString(raw.image),
    isActive: raw.isActive !== false,
    listingCount: toNumber(raw.listingCount),
    activeListingCount: toNumber(raw.activeListingCount),
    createdAt: toString(raw.createdAt),
    updatedAt: toString(raw.updatedAt),
  };
}

function normalizeMeta(raw?: Partial<AdminCategoryMeta>): AdminCategoryMeta {
  return {
    total: toNumber(raw?.total),
    active: toNumber(raw?.active),
    inactive: toNumber(raw?.inactive),
    totalListings: toNumber(raw?.totalListings),
    filteredTotal: toNumber(raw?.filteredTotal),
  };
}

const mapAuthCode = (status: number): ApiAuthErrorCode | undefined => {
  if (status === 401) return "UNAUTHORIZED";
  if (status === 403) return "FORBIDDEN";
  return undefined;
};

function refreshCategoryViews() {
  revalidatePath("/dashboard/admin/categories");
  revalidatePath("/dashboard/admin");
  revalidatePath("/categories");
  revalidatePath("/");
}

/** Admin category browser with server-side search and status filtering. */
export const getAdminCategories = async (filters?: {
  q?: string;
  status?: CategoryStatusFilter;
}): Promise<AdminCategoriesResult | null> => {
  const params = new URLSearchParams();
  if (filters?.q?.trim()) params.set("q", filters.q.trim());
  if (filters?.status && filters.status !== "all") {
    params.set("status", filters.status);
  }
  const queryString = params.toString();

  try {
    const res = await apiFetch(
      `/api/v1/categories/admin${queryString ? `?${queryString}` : ""}`,
    );

    const body = (await res.json().catch(() => null)) as
      | AdminCategoryListEnvelope
      | null;

    if (!res.ok || !body?.success || !Array.isArray(body.data)) {
      return null;
    }

    return {
      data: body.data.map(normalizeCategory),
      meta: body.meta ? normalizeMeta(body.meta) : EMPTY_META,
    };
  } catch (err) {
    console.log("get admin categories error", err);
    return null;
  }
};

async function mutateCategory(
  path: string,
  method: "POST" | "PATCH" | "DELETE",
  payload?: Record<string, unknown>,
): Promise<CategoryMutationResult> {
  try {
    const res = await apiFetch(path, {
      method,
      headers: payload ? { "Content-Type": "application/json" } : undefined,
      body: payload ? JSON.stringify(payload) : undefined,
    });

    const body = (await res.json().catch(() => null)) as
      | AdminCategoryEnvelope
      | null;

    if (!res.ok || !body?.success) {
      return {
        success: false,
        message: body?.message ?? "Action failed. Please try again.",
        code: mapAuthCode(res.status),
      };
    }

    refreshCategoryViews();

    return {
      success: true,
      message: body.message ?? "Category saved successfully",
      data: body.data ? normalizeCategory(body.data) : undefined,
    };
  } catch (err) {
    console.log("category mutation error", err);
    return {
      success: false,
      message: "Could not reach the server. Please try again.",
    };
  }
}

export const createCategory = async (
  input: CategoryInput,
): Promise<CategoryMutationResult> =>
  mutateCategory("/api/v1/categories", "POST", { ...input });

export const updateCategory = async (
  categoryId: string,
  input: CategoryUpdateInput,
): Promise<CategoryMutationResult> => {
  if (!OBJECT_ID_REGEX.test(categoryId)) {
    return { success: false, message: "Invalid category id." };
  }

  return mutateCategory(
    `/api/v1/categories/${encodeURIComponent(categoryId)}`,
    "PATCH",
    { ...input },
  );
};

export const toggleCategoryActive = async (
  categoryId: string,
  isActive: boolean,
): Promise<CategoryMutationResult> =>
  updateCategory(categoryId, { isActive });

export const deleteCategory = async (
  categoryId: string,
): Promise<CategoryMutationResult> => {
  if (!OBJECT_ID_REGEX.test(categoryId)) {
    return { success: false, message: "Invalid category id." };
  }

  return mutateCategory(
    `/api/v1/categories/${encodeURIComponent(categoryId)}`,
    "DELETE",
  );
};
