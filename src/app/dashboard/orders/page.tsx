import { redirect } from "next/navigation";

const CARRY_OVER_KEYS = ["status", "q", "page", "limit"] as const;

function firstString(value: string | string[] | undefined) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

/**
 * Legacy alias for the user dashboard orders list. The canonical route is
 * `/dashboard/user/orders`; old links/bookmarks are forwarded with their
 * filter and pagination query string intact.
 */
export default async function LegacyMyOrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query = new URLSearchParams();

  for (const key of CARRY_OVER_KEYS) {
    const value = firstString(params[key]).trim();
    if (value) query.set(key, value);
  }

  const queryString = query.toString();
  redirect(
    `/dashboard/user/orders${queryString ? `?${queryString}` : ""}`,
  );
}
