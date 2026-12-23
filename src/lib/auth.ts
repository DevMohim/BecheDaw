import { betterAuth } from "better-auth";
import { MongoClient, ObjectId } from "mongodb";
import { APIError } from "better-auth/api";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { z } from "zod";
import { jwt } from "better-auth/plugins";

const mongoUri = process.env.MONGODB_URI?.trim();
if (!mongoUri) {
  throw new Error(
    "MONGODB_URI is not defined. Set it in the environment (see web/.env.example).",
  );
}

const authSecret = process.env.BETTER_AUTH_SECRET?.trim();
if (process.env.NODE_ENV === "production" && !authSecret) {
  throw new Error(
    "BETTER_AUTH_SECRET is not defined. Set it in the production environment.",
  );
}

// Keep the database name consistent with the Express API (defaults to BecheDaw).
const dbName = process.env.DB_NAME?.trim() || "BecheDaw";

// Next.js / Vercel serverless re-evaluates modules on cold starts and hot
// reloads. Reuse one MongoClient per warm instance instead of opening a new
// socket pool on every request (which exhausts Atlas's connection limit).
const globalForMongo = globalThis as unknown as {
  __bechedawMongoClient?: MongoClient;
};

const client =
  globalForMongo.__bechedawMongoClient ??
  new MongoClient(mongoUri, {
    serverSelectionTimeoutMS: 10_000,
    connectTimeoutMS: 10_000,
    maxPoolSize: 5,
    minPoolSize: 0,
    maxIdleTimeMS: 30_000,
    retryWrites: true,
  });

if (process.env.NODE_ENV !== "production") {
  globalForMongo.__bechedawMongoClient = client;
}

const db = client.db(dbName);

// Better Auth validates the request Origin against baseURL / trustedOrigins.
// Derive a sensible production URL from Vercel's system variables so preview
// and production deployments work even if BETTER_AUTH_URL was left unset.
const vercelOrigin = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : undefined;

const authBaseURL =
  process.env.BETTER_AUTH_URL?.trim() ||
  vercelOrigin ||
  (process.env.NODE_ENV === "production" ? undefined : "http://localhost:3000");

const trustedOrigins = [
  process.env.CLIENT_URL,
  process.env.NEXT_PUBLIC_CLIENT_URL,
  vercelOrigin,
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
  process.env.VERCEL_BRANCH_URL
    ? `https://${process.env.VERCEL_BRANCH_URL}`
    : undefined,
]
  .flatMap((value) => (value ? value.split(",") : []))
  .map((value) => value.trim())
  .filter(Boolean);

export const auth = betterAuth({
  secret: authSecret,
  baseURL: authBaseURL,
  trustedOrigins: [...new Set(trustedOrigins)],

  database: mongodbAdapter(db, {
    client,
  }),
  emailAndPassword: {
    enabled: true,
    // Keep Better Auth's default auto sign-in during the sign-up request so
    // duplicate emails are reported as errors instead of a synthetic success.
    // The register form always signs the new user back out before redirecting
    // them to the login page.
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_SECREC_KEY as string
    },
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        input: true,
        defaultValue: "user",
        validator: {
          input: z.enum(["user", "seller"]),
        },
        transform: {
          // Buy -> "user" (default), Sell -> "seller"
          input: (value) => (value === "seller" ? "seller" : "user"),
        },
      },
      sellerStatus: {
        type: "string",
        required: false,
        input: false,
      },
      businessName: {
        type: "string",
        required: false,
        input: true,
      },
      businessDescription: {
        type: "string",
        required: false,
        input: true,
      },
      phone: {
        type: "string",
        required: false,
        input: true,
        validator: {
          input: z
            .string()
            .trim()
            .max(20, "Phone number must be 20 characters or fewer.")
            .refine(
              (value) =>
                value === "" ||
                /^(?:\+?880|0)1[3-9]\d{8}$/.test(value.replace(/[\s-]/g, "")),
              "Please enter a valid phone number.",
            ),
        },
      },
      address: {
        type: "string",
        required: false,
        input: true,
        validator: {
          input: z
            .string()
            .trim()
            .max(200, "Address must be 200 characters or fewer."),
        },
      },
    },
  },
  databaseHooks: {
    session: {
      create: {
        before: async (session) => {
          const rawUserId = String(session.userId);
          const userIdFilter = ObjectId.isValid(rawUserId)
            ? { $or: [{ _id: new ObjectId(rawUserId) }, { _id: rawUserId }] }
            : { _id: rawUserId };

          const user = await db
            .collection("user")
            .findOne(userIdFilter as Record<string, unknown>);

          if (user?.isBanned === true) {
            throw new APIError("FORBIDDEN", {
              message: "Your account has been banned. Please contact support.",
            });
          }

          // Sellers who are still pending (or were rejected) keep a normal
          // buyer session so registration succeeds and they can track their
          // application. Seller-only tools stay gated on `sellerStatus ===
          // "approved"` on the server and in the dashboard.
        },
      },
    },
    user: {
      create: {
        before: async (user) => {
          const role = user.role === "seller" ? "seller" : "user";
          return {
            data: {
              ...user,
              role,
              // Pending seller approval is required before a seller can list items.
              ...(role === "seller" ? { sellerStatus: "pending" } : {}),
            },
          };
        },
      },
    },
  },
  plugins: [jwt()],
  session: {
    cookieCache: {
      enabled: true,
      strategy: "jwt",
      maxAge: 7 * 24 * 60 * 60,
    },
  },
});
