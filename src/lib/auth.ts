import { betterAuth } from "better-auth";
import { MongoClient, ObjectId } from "mongodb";
import { APIError } from "better-auth/api";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { z } from "zod";
import { jwt } from "better-auth/plugins";

const client = new MongoClient(
  process.env.MONGODB_URI ?? "mongodb://localhost:27017/database",
);
const db = client.db(process.env.DB_NAME);

export const auth = betterAuth({
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,

  database: mongodbAdapter(db, {
    client,
  }),
  emailAndPassword: {
    enabled: true,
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

          if (user?.role === "seller" && user?.sellerStatus !== "approved") {
            throw new APIError("FORBIDDEN", {
              message:
                user.sellerStatus === "rejected"
                  ? "Your seller application was rejected. Contact support for help."
                  : "Your seller account is pending admin approval. You can log in once approved.",
            });
          }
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
