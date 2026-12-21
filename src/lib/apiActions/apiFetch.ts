import { getApiOrigin } from "@/lib/api-base";
import { getTokenFromServer } from "@/lib/getToken/getTokenFromServer";

export type ApiFetchAuth = "required" | "none";

export type ApiAuthErrorCode = "UNAUTHORIZED" | "FORBIDDEN";

// Same origin resolution as the browser proxy / other server actions: strip a
// trailing `/api/v1` and fall back to the local API server in development.
const getBaseUrl = () => getApiOrigin();

function jsonResponse(status: number, success: boolean, message: string) {
  return new Response(JSON.stringify({ success, message }), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

/**
 * Calls the Express API with a Better Auth JWT in the Authorization header.
 * Returns a synthetic error response for missing config/token so callers can
 * keep their existing `res.ok` / `res.status` handling.
 */
export async function apiFetch(
  path: string,
  init: RequestInit = {},
  auth: ApiFetchAuth = "required",
): Promise<Response> {
  const baseUrl = getBaseUrl();

  if (!baseUrl) {
    return jsonResponse(500, false, "API service is not configured.");
  }

  let token: string | null = null;

  if (auth === "required") {
    token = await getTokenFromServer();

    if (!token) {
      return jsonResponse(401, false, "Please sign in to continue.");
    }
  }

  const headers = new Headers(init.headers);

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }

  return fetch(`${baseUrl}${path}`, {
    ...init,
    headers,
    cache: init.cache ?? "no-store",
  });
}

export async function readApiErrorMessage(
  res: Response,
  fallback: string,
): Promise<string> {
  const body = (await res.json().catch(() => null)) as {
    message?: unknown;
  } | null;

  return typeof body?.message === "string" && body.message.trim()
    ? body.message
    : fallback;
}
