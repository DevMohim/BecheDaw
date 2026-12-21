import type { NextRequest } from "next/server";

import { getApiOrigin } from "@/lib/api-base";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const HOP_BY_HOP_HEADERS = [
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
  "host",
  "content-length",
  "accept-encoding",
];

const RETRYABLE_STATUSES = new Set([502, 503, 504]);
const RETRY_DELAYS_MS = [1200, 2500];
const CONNECT_TIMEOUT_MS = 15_000;

const wait = (ms: number) =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });

const sleep = wait;

const isProduction = process.env.NODE_ENV === "production";

/**
 * Fetches the upstream with a connect timeout (cleared once headers arrive, so
 * long-lived SSE streams are never cut off).
 */
async function fetchUpstream(
  url: URL,
  init: RequestInit,
  timeoutMs: number = CONNECT_TIMEOUT_MS,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => {
    controller.abort(new Error("Upstream connect timeout."));
  }, timeoutMs);

  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Same-origin proxy to the Express API.
 *
 * Browser code calls `/api/backend/<path>` and this handler forwards the
 * request to `${BASE_API_URL}/<path>` using the runtime server environment.
 * Streaming responses (SSE for the AI chat) are passed through untouched.
 * Transient network failures / gateway errors are retried so a sleeping
 * free-tier API instance has time to wake up.
 */
async function proxyRequest(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> },
): Promise<Response> {
  const origin = getApiOrigin();

  if (!origin) {
    console.error(
      "API proxy error: BASE_API_URL is not configured on the server.",
    );
    return Response.json(
      {
        success: false,
        message:
          "API is not configured: set BASE_API_URL on the server (origin only, e.g. https://your-api-domain).",
      },
      { status: 500 },
    );
  }

  const { path } = await context.params;
  const target = new URL(
    `${origin}/${path.map((segment) => encodeURIComponent(segment)).join("/")}`,
  );
  target.search = req.nextUrl.search;

  const headers = new Headers(req.headers);
  for (const header of HOP_BY_HOP_HEADERS) {
    headers.delete(header);
  }

  const method = req.method.toUpperCase();
  const hasBody = method !== "GET" && method !== "HEAD";

  // Buffer the request body once so it can be replayed on retry.
  const bodyBuffer = hasBody ? await req.arrayBuffer() : undefined;

  // Only retry idempotent methods. Replaying a POST/PATCH after an ambiguous
  // network failure or upstream 5xx could create duplicate orders/payments.
  const isIdempotentMethod =
    method === "GET" ||
    method === "HEAD" ||
    method === "OPTIONS" ||
    method === "PUT" ||
    method === "DELETE";
  // Image uploads are the one POST that is safe to retry: a sleeping API
  // instance commonly drops the first upload while waking up, and the worst
  // case of a retry is an unused duplicate Cloudinary asset. Three 15s
  // attempts stay within serverless function limits (~49s total).
  const isImageUpload = /\/api\/v1\/upload\/image\/?$/i.test(target.pathname);
  const maxRetries =
    isIdempotentMethod || isImageUpload ? RETRY_DELAYS_MS.length : 0;

  let lastError: unknown = null;
  let lastStatus: number | null = null;

  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    try {
      const upstream = await fetchUpstream(
        target,
        {
          method,
          headers,
          body: bodyBuffer,
          redirect: "manual",
          cache: "no-store",
        },
        CONNECT_TIMEOUT_MS,
      );

      if (
        RETRYABLE_STATUSES.has(upstream.status) &&
        attempt < maxRetries
      ) {
        lastStatus = upstream.status;
        // Drain/cancel the retryable error body before trying again.
        await upstream.body?.cancel().catch(() => undefined);
        await sleep(RETRY_DELAYS_MS[attempt]);
        continue;
      }

      const responseHeaders = new Headers(upstream.headers);
      for (const header of HOP_BY_HOP_HEADERS) {
        responseHeaders.delete(header);
      }
      responseHeaders.delete("content-encoding");

      return new Response(upstream.body, {
        status: upstream.status,
        statusText: upstream.statusText,
        headers: responseHeaders,
      });
    } catch (error) {
      lastError = error;
      if (attempt < maxRetries) {
        await sleep(RETRY_DELAYS_MS[attempt]);
      }
    }
  }

  console.error(
    `API proxy error: could not reach ${target.toString()}`,
    lastError ?? `upstream status ${lastStatus}`,
  );

  const message = isProduction
    ? `Could not reach the API server${lastStatus ? ` (upstream returned ${lastStatus})` : ""}. Please try again.`
    : `Could not reach the API server at ${origin} — is the Server running?`;

  return Response.json(
    {
      success: false,
      message,
    },
    { status: 502 },
  );
}

export const GET = proxyRequest;
export const POST = proxyRequest;
export const PUT = proxyRequest;
export const PATCH = proxyRequest;
export const DELETE = proxyRequest;
export const HEAD = proxyRequest;
export const OPTIONS = proxyRequest;
