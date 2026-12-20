import { NextResponse } from "next/server";

/**
 * Same-origin proxy for Google profile photos.
 *
 * Google's avatar CDN (lh3.googleusercontent.com) frequently answers direct
 * browser requests with `429` HTML (rate limiting / hotlink protection).
 * Chrome's Opaque Response Blocking then drops the response and the avatar
 * silently falls back to initials. Fetching the photo server-side and serving
 * it from our own origin avoids that, and lets us cache the bytes at the edge.
 *
 * Only known Google avatar hosts are allowed so this cannot be abused as an
 * open proxy (SSRF).
 */
const ALLOWED_HOSTS = new Set([
  "lh3.googleusercontent.com",
  "lh4.googleusercontent.com",
  "lh5.googleusercontent.com",
  "lh6.googleusercontent.com",
]);

const MAX_SRC_LENGTH = 2048;
const MAX_BYTES = 2 * 1024 * 1024;
const FETCH_TIMEOUT_MS = 8000;

function parseAllowedUrl(raw: string): URL | null {
  if (!raw || raw.length > MAX_SRC_LENGTH) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:") return null;
    if (!ALLOWED_HOSTS.has(url.hostname)) return null;
    return url;
  } catch {
    return null;
  }
}

/**
 * Google serves the same photo under different size suffixes and throttles
 * some of them independently, so retry once with a different size when the
 * requested variant is refused.
 */
function getSizeVariant(url: URL): URL | null {
  if (!/=s\d+(?:-c)?$/.test(url.pathname)) return null;
  const variant = new URL(url.toString());
  variant.pathname = url.pathname.replace(/=s\d+(?:-c)?$/, "=s128-c");
  return variant.toString() === url.toString() ? null : variant;
}

async function fetchImage(url: URL): Promise<Response | null> {
  try {
    const upstream = await fetch(url, {
      headers: {
        Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
      },
      cache: "no-store",
      redirect: "follow",
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });

    const contentType = upstream.headers.get("content-type") ?? "";
    if (!upstream.ok || !contentType.toLowerCase().startsWith("image/")) {
      return null;
    }

    const buffer = await upstream.arrayBuffer();
    if (buffer.byteLength === 0 || buffer.byteLength > MAX_BYTES) return null;

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(buffer.byteLength),
        "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  const raw = new URL(request.url).searchParams.get("src") ?? "";
  const target = parseAllowedUrl(raw);

  if (!target) {
    return new NextResponse("Not found", {
      status: 404,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const variant = getSizeVariant(target);
  const image =
    (await fetchImage(target)) ??
    (variant ? await fetchImage(variant) : null);

  if (!image) {
    return new NextResponse("Avatar unavailable", {
      status: 404,
      headers: { "Cache-Control": "no-store" },
    });
  }

  return image;
}
