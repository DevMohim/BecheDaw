import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  // Auth is served by this Next.js app at /api/auth. Leave this unset so the
  // browser uses its current origin (works on localhost, preview and prod).
  // Only set NEXT_PUBLIC_BETTER_AUTH_URL if auth is hosted on another origin.
  baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL || undefined,
  plugins: [
    inferAdditionalFields({
      user: {
        role: {
          type: "string",
          required: false,
        },
        sellerStatus: {
          type: "string",
          required: false,
        },
        businessName: {
          type: "string",
          required: false,
        },
        businessDescription: {
          type: "string",
          required: false,
        },
        phone: {
          type: "string",
          required: false,
        },
        address: {
          type: "string",
          required: false,
        },
      },
    }),
    jwtClient()
  ],
});

export const { signIn, signUp, useSession } = authClient;
