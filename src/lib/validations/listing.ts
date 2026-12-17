import { z } from "zod";

export const LISTING_CONDITIONS = [
  "new",
  "like-new",
  "used",
  "refurbished",
] as const;

export const MAX_LISTING_IMAGES = 5;
export const MAX_LISTING_IMAGE_SIZE = 5 * 1024 * 1024;

export const conditionLabels: Record<(typeof LISTING_CONDITIONS)[number], string> =
  {
    new: "New",
    "like-new": "Like new",
    used: "Used",
    refurbished: "Refurbished",
  };

export const listingSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, "Title must be at least 5 characters")
    .max(120, "Title must be at most 120 characters"),
  description: z
    .string()
    .trim()
    .min(20, "Description must be at least 20 characters")
    .max(5000, "Description must be at most 5000 characters"),
  categoryId: z.string().min(1, "Please select a category"),
  condition: z.enum(LISTING_CONDITIONS, {
    error: "Please select a condition",
  }),
  price: z
    .number({ error: "Price must be a valid number" })
    .positive("Price must be greater than 0")
    .max(100000000, "Price is too large"),
  location: z
    .string()
    .trim()
    .min(2, "Location is required")
    .max(120, "Location must be at most 120 characters"),
  images: z
    .array(z.instanceof(File, { message: "Invalid image file" }))
    .min(1, "Add at least one image")
    .max(
      MAX_LISTING_IMAGES,
      `You can upload at most ${MAX_LISTING_IMAGES} images`,
    )
    .superRefine((files, ctx) => {
      for (const file of files) {
        if (!file.type.startsWith("image/")) {
          ctx.addIssue({
            code: "custom",
            message: `${file.name} is not an image file`,
          });
        }
        if (file.size > MAX_LISTING_IMAGE_SIZE) {
          ctx.addIssue({
            code: "custom",
            message: `${file.name} is larger than 5MB`,
          });
        }
      }
    }),
});

export type CreateListingValues = z.infer<typeof listingSchema>;
