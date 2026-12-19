import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";

export interface ApiAuthFailure {
  code?: string | null;
  message?: string | null;
  requiresAuth?: boolean;
}

/**
 * Client-side handling for API auth failures returned by server actions.
 * 401 clears the Better Auth session and redirects to login.
 * 403 shows an unauthorized toast without signing the user out.
 */
export async function handleApiAuthError(
  result: ApiAuthFailure,
): Promise<boolean> {
  const code =
    result.code ?? (result.requiresAuth === true ? "UNAUTHORIZED" : null);

  if (code === "UNAUTHORIZED") {
    try {
      await authClient.signOut();
    } catch {
      // Continue to login even if sign-out fails.
    }

    toast.error("Session expired", {
      description: "Please sign in again to continue.",
    });

    if (typeof window !== "undefined") {
      // Full reload clears client state after the session is signed out.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.href = "/login";
    }

    return true;
  }

  if (code === "FORBIDDEN") {
    toast.error("Unauthorized", {
      description:
        result.message ||
        "You do not have permission to perform this action.",
    });
    return true;
  }

  return false;
}
