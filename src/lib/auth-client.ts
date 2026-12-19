import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  /** The base URL of the server (optional if you're using the same domain) */
  baseURL: process.env.BETTER_AUTH_URL,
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
