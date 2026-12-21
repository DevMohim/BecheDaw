const LOCAL_API_ORIGIN = "http://localhost:8000";

const normalizeBase = (value: string | undefined): string =>
  (value ?? "").trim().replace(/\/+$/, "");

const stripApiV1Suffix = (value: string): string =>
  value.replace(/\/api\/v1$/i, "");

const isBrowser = typeof window !== "undefined";
const isProduction = process.env.NODE_ENV === "production";

/**
 * Origin of the Express API, used by server-side code (server components,
 * server actions, route handlers). Reads `BASE_API_URL` at runtime and falls
 * back to `NEXT_PUBLIC_BASE_API_URL`.
 *
 * Returns an empty string in production when nothing is configured, so a
 * missing env var surfaces as a clear configuration error instead of silently
 * calling `http://localhost:8000` from a deployed serverless function.
 * In development it falls back to the local API server.
 *
 * Browser code never calls this origin directly — it goes through the
 * same-origin proxy at `/api/backend/*` so no `NEXT_PUBLIC_*` build-time
 * variable or CORS configuration is required.
 */
export const getApiOrigin = (): string => {
  const raw = normalizeBase(
    process.env.BASE_API_URL ?? process.env.NEXT_PUBLIC_BASE_API_URL,
  );
  if (raw) return stripApiV1Suffix(raw);
  return isProduction ? "" : LOCAL_API_ORIGIN;
};

/**
 * Base URL for routes mounted under `/api/v1` on the Express server
 * (chat, uploads, listings, orders, ...).
 *
 * - In the browser: `/api/backend/api/v1` (proxied by Next.js to the API).
 * - On the server: `<api-origin>/api/v1`.
 */
export const getApiV1BaseUrl = (): string => {
  if (isBrowser) return "/api/backend/api/v1";
  const origin = getApiOrigin();
  return origin ? `${origin}/api/v1` : "/api/v1";
};

/**
 * Same-origin proxy base for arbitrary API paths (e.g. `/api/contact`).
 */
export const getApiProxyBaseUrl = (): string => {
  if (isBrowser) return "/api/backend";
  return getApiOrigin();
};
