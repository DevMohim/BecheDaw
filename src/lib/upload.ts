import { authClient } from "@/lib/auth-client";
import { getTokenFromClient } from "@/lib/getToken/getTokenFromClient";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";

async function redirectToLogin(message: string): Promise<never> {
  try {
    await authClient.signOut();
  } catch {
    // Even if sign-out fails, send the user to login.
  }
  // Full reload clears client state after the session is signed out.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.href = "/login";
  throw new Error(message);
}

/**
 * Uploads a single image file to the BecheDaw backend (Cloudinary) and
 * returns the uploaded image URL(s) as an array.
 */
export async function uploadImage(file: File): Promise<string[]> {
  const token = await getTokenFromClient();

  if (!token) {
    return redirectToLogin("Your session has expired. Please sign in again.");
  }

  const formData = new FormData();
  formData.append("image", file);

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/upload/image`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
  } catch {
    throw new Error("Could not reach the upload server. Please try again.");
  }

  if (response.status === 401) {
    return redirectToLogin("Your session has expired. Please sign in again.");
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    // Non-JSON response; handled below.
  }

  const payload = body as {
    success?: boolean;
    message?: string;
    data?: unknown;
  } | null;

  if (response.status === 403) {
    throw new Error(
      payload?.message ||
        "You do not have permission to upload images. Please try again.",
    );
  }

  if (!response.ok || payload?.success === false) {
    throw new Error(payload?.message || "Image upload failed. Please try again.");
  }

  const data = payload?.data;

  // Handle array-shaped responses:
  // data: ["url"], data: { images: ["url"] }, data: { imageUrls: ["url"] }, data: { urls: ["url"] }
  if (Array.isArray(data)) {
    return data.filter((item): item is string => typeof item === "string");
  }

  if (data && typeof data === "object") {
    const record = data as Record<string, unknown>;
    for (const key of ["images", "imageUrls", "urls"]) {
      const value = record[key];
      if (Array.isArray(value)) {
        const urls = value.filter(
          (item): item is string => typeof item === "string",
        );
        if (urls.length > 0) return urls;
      }
    }

    // Fallback to current single-URL backend response: data: { imageUrl: "url" }
    if (typeof record.imageUrl === "string" && record.imageUrl) {
      return [record.imageUrl];
    }
  }

  throw new Error("Upload succeeded but no image URL was returned.");
}
