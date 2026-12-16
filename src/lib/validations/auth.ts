import { z } from "zod";

export const passwordRules = (password: string) => ({
  length: password.length >= 6,
  uppercase: /[A-Z]/.test(password),
  lowercase: /[a-z]/.test(password),
});

export const emailSchema = z
  .string()
  .trim()
  .min(1, "Email is required")
  .pipe(z.email("Please enter a valid email address"));

const passwordSchema = z
  .string()
  .min(1, "Password is required")
  .min(6, "Password must be at least 6 characters")
  .regex(/[A-Z]/, "Password must contain at least 1 uppercase letter")
  .regex(/[a-z]/, "Password must contain at least 1 lowercase letter");

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required"),
});

export type LoginValues = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    role: z.enum(["buy", "sell"]),
    fullName: z
      .string()
      .trim()
      .min(1, "Full name is required")
      .min(2, "Full name must be at least 2 characters"),
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password"),
    profileImage: z.any().optional(),
    businessName: z.string().trim().optional(),
    businessDescription: z.string().trim().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.confirmPassword !== data.password) {
      ctx.addIssue({
        code: "custom",
        path: ["confirmPassword"],
        message: "Passwords do not match",
      });
    }

    if (data.role === "sell") {
      if (!data.businessName || data.businessName.length < 2) {
        ctx.addIssue({
          code: "custom",
          path: ["businessName"],
          message: "Business name is required (min 2 characters)",
        });
      }
      if (!data.businessDescription || data.businessDescription.length < 10) {
        ctx.addIssue({
          code: "custom",
          path: ["businessDescription"],
          message: "Business description must be at least 10 characters",
        });
      }
    }

    const file = data.profileImage;
    if (file instanceof File && file.size > 0) {
      if (!file.type.startsWith("image/")) {
        ctx.addIssue({
          code: "custom",
          path: ["profileImage"],
          message: "Only image files are allowed",
        });
      } else if (file.size > 5 * 1024 * 1024) {
        ctx.addIssue({
          code: "custom",
          path: ["profileImage"],
          message: "Image must be 5MB or smaller",
        });
      }
    }
  });

export type RegisterValues = z.infer<typeof registerSchema>;
