"use client";

import { useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePlus, Loader2, Trash2, TriangleAlert } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { handleApiAuthError } from "@/lib/apiActions/clientAuthError";
import {
  updateListing,
  type Category,
  type MyListing,
} from "@/lib/apiActions/listing/listing.action";
import {
  LISTING_CONDITIONS,
  MAX_LISTING_IMAGES,
  MAX_LISTING_IMAGE_SIZE,
  conditionLabels,
  editListingSchema,
  type EditListingValues,
} from "@/lib/validations/listing";
import { Button } from "@/components/ui/button";
import {
  FieldError,
  FieldLabel,
  TextField,
  fieldClassName,
} from "@/components/ui/text-field";

const toCondition = (value: string): EditListingValues["condition"] =>
  (LISTING_CONDITIONS as readonly string[]).includes(value)
    ? (value as EditListingValues["condition"])
    : "used";

export default function EditListingForm({
  listing,
  categories,
}: {
  listing: MyListing;
  categories: Category[];
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Make sure the listing's current category is selectable even if it is
  // missing from the active categories list.
  const categoryOptions = useMemo(() => {
    if (
      listing.categoryId &&
      !categories.some((category) => category._id === listing.categoryId)
    ) {
      return [
        ...categories,
        {
          _id: listing.categoryId,
          name: listing.categoryName || "Current category",
        },
      ];
    }
    return categories;
  }, [categories, listing.categoryId, listing.categoryName]);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<EditListingValues>({
    resolver: zodResolver(editListingSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: {
      title: listing.title,
      description: listing.description,
      categoryId: listing.categoryId,
      condition: toCondition(listing.condition),
      price: Number.isFinite(Number(listing.price))
        ? Number(listing.price)
        : undefined,
      location: listing.location,
      existingImages: listing.images,
      images: [],
    },
  });

  const watchedExisting = useWatch({ control, name: "existingImages" });
  const existingImages = useMemo(
    () => watchedExisting ?? [],
    [watchedExisting],
  );

  const watchedImages = useWatch({ control, name: "images" });
  const newImages = useMemo(() => watchedImages ?? [], [watchedImages]);

  const previews = useMemo(
    () =>
      newImages.map((file, index) => ({
        key: `${index}-${file.name}-${file.size}-${file.lastModified}`,
        name: file.name,
        url: URL.createObjectURL(file),
      })),
    [newImages],
  );

  // Revoke object URLs whenever previews change or the form unmounts.
  useEffect(() => {
    return () => {
      previews.forEach((preview) => URL.revokeObjectURL(preview.url));
    };
  }, [previews]);

  const totalImages = existingImages.length + newImages.length;

  const handleFilesSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (selected.length === 0) return;

    const current = getValues("images") ?? [];
    const keptCount = (getValues("existingImages") ?? []).length;
    const next = [...current];
    const skipped: string[] = [];

    for (const file of selected) {
      if (keptCount + next.length >= MAX_LISTING_IMAGES) {
        skipped.push(`You can upload at most ${MAX_LISTING_IMAGES} images`);
        break;
      }
      if (!file.type.startsWith("image/")) {
        skipped.push(`${file.name} is not an image file`);
        continue;
      }
      if (file.size > MAX_LISTING_IMAGE_SIZE) {
        skipped.push(`${file.name} is larger than 5MB`);
        continue;
      }
      next.push(file);
    }

    if (skipped.length > 0) {
      toast.error("Some images were skipped", { description: skipped[0] });
    }

    if (next.length !== current.length) {
      setValue("images", next, { shouldValidate: true, shouldDirty: true });
    }
  };

  const removeExistingImage = (url: string) => {
    const next = (getValues("existingImages") ?? []).filter(
      (item) => item !== url,
    );
    setValue("existingImages", next, {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  const removeNewImage = (index: number) => {
    const next = (getValues("images") ?? []).filter((_, i) => i !== index);
    setValue("images", next, { shouldValidate: true, shouldDirty: true });
  };

  const onSubmit = async (values: EditListingValues) => {
    const formData = new FormData();
    formData.append("title", values.title);
    formData.append("description", values.description);
    formData.append("categoryId", values.categoryId);
    formData.append("condition", values.condition);
    formData.append("price", String(values.price));
    formData.append("location", values.location);
    formData.append("existingImages", JSON.stringify(values.existingImages));
    values.images.forEach((file) => formData.append("images", file));

    try {
      const result = await updateListing(listing._id, formData);

      if (!result.success) {
        if (await handleApiAuthError(result)) return;
        toast.error("Could not update listing", {
          description: result.message,
        });
        return;
      }

      toast.success("Listing updated", { description: result.message });
      router.push("/dashboard/seller/listings");
      router.refresh();
    } catch {
      toast.error("Could not update listing", {
        description: "Something went wrong. Please try again.",
      });
    }
  };

  const noCategories = categoryOptions.length === 0;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <div
        role="note"
        className="flex items-start gap-2.5 rounded-xl border border-[#F59E0B]/30 bg-[#F59E0B]/10 px-3.5 py-3 text-xs leading-relaxed font-medium text-amber-800"
      >
        <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          Saving changes sends this listing back to admin review. It will be
          hidden from buyers as Pending until it is approved again, and any
          Featured badge is removed.
        </span>
      </div>

      {noCategories && (
        <div
          role="alert"
          className="rounded-xl border border-[#F59E0B]/30 bg-[#F59E0B]/10 px-3.5 py-3 text-xs leading-relaxed font-medium text-amber-800"
        >
          No categories are available yet. Ask an admin to add categories before
          editing this listing.
        </div>
      )}

      <TextField
        id="title"
        label="Title"
        placeholder="e.g. Samsung Galaxy S21 128GB"
        error={errors.title?.message}
        {...register("title")}
      />

      <div className="space-y-1.5">
        <FieldLabel htmlFor="description">Description</FieldLabel>
        <textarea
          id="description"
          rows={5}
          placeholder="Describe the item's condition, age, accessories, and any flaws…"
          aria-invalid={Boolean(errors.description)}
          aria-describedby={
            errors.description ? "description-error" : undefined
          }
          className={fieldClassName(
            Boolean(errors.description),
            "min-h-28 resize-y py-3 leading-relaxed",
          )}
          {...register("description")}
        />
        <FieldError
          id="description-error"
          message={errors.description?.message}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <FieldLabel htmlFor="categoryId">Category</FieldLabel>
          <select
            id="categoryId"
            disabled={noCategories}
            aria-invalid={Boolean(errors.categoryId)}
            aria-describedby={
              errors.categoryId ? "categoryId-error" : undefined
            }
            className={fieldClassName(
              Boolean(errors.categoryId),
              "h-11 appearance-none pr-9 disabled:cursor-not-allowed disabled:bg-[#F8FAFC]",
            )}
            {...register("categoryId")}
          >
            <option value="">
              {noCategories ? "No categories available" : "Select a category"}
            </option>
            {categoryOptions.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>
          <FieldError
            id="categoryId-error"
            message={errors.categoryId?.message}
          />
        </div>

        <div className="space-y-1.5">
          <FieldLabel htmlFor="condition">Condition</FieldLabel>
          <select
            id="condition"
            aria-invalid={Boolean(errors.condition)}
            aria-describedby={errors.condition ? "condition-error" : undefined}
            className={fieldClassName(
              Boolean(errors.condition),
              "h-11 appearance-none pr-9",
            )}
            {...register("condition")}
          >
            {LISTING_CONDITIONS.map((condition) => (
              <option key={condition} value={condition}>
                {conditionLabels[condition]}
              </option>
            ))}
          </select>
          <FieldError
            id="condition-error"
            message={errors.condition?.message}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          id="price"
          label="Price (৳)"
          type="number"
          step="0.01"
          min="0"
          inputMode="decimal"
          placeholder="0.00"
          error={errors.price?.message}
          {...register("price", { valueAsNumber: true })}
        />

        <TextField
          id="location"
          label="Location"
          placeholder="e.g. Dhanmondi, Dhaka"
          error={errors.location?.message}
          {...register("location")}
        />
      </div>

      {/* Images */}
      <div className="space-y-2">
        <FieldLabel htmlFor="listing-images">Images</FieldLabel>
        <p className="text-xs text-[#64748B]">
          Keep, remove, or replace images (1–{MAX_LISTING_IMAGES} total, max 5MB
          each). The first image is used as the cover.
        </p>

        <input
          ref={fileInputRef}
          id="listing-images"
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          onChange={handleFilesSelected}
        />

        <div
          className={cn(
            "grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4",
            errors.images && "rounded-xl ring-2 ring-red-400/60 ring-offset-2",
          )}
        >
          {existingImages.map((url, index) => (
            <div
              key={`existing-${url}`}
              className="group relative aspect-square overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt={`${listing.title} photo ${index + 1}`}
                className="h-full w-full object-cover"
              />
              {index === 0 && (
                <span className="absolute bottom-1.5 left-1.5 rounded-full bg-[#0F172A]/75 px-2 py-0.5 text-[10px] font-semibold text-white">
                  Cover
                </span>
              )}
              <button
                type="button"
                onClick={() => removeExistingImage(url)}
                aria-label={`Remove current image ${index + 1}`}
                title="Remove image"
                className="absolute top-1.5 right-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#0F172A]/70 text-white transition-colors hover:bg-red-600 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}

          {previews.map((preview, index) => {
            const position = existingImages.length + index;
            return (
              <div
                key={preview.key}
                className="group relative aspect-square overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={preview.url}
                  alt={preview.name}
                  className="h-full w-full object-cover"
                />
                {position === 0 && (
                  <span className="absolute bottom-1.5 left-1.5 rounded-full bg-[#0F172A]/75 px-2 py-0.5 text-[10px] font-semibold text-white">
                    Cover
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => removeNewImage(index)}
                  aria-label={`Remove ${preview.name}`}
                  title="Remove image"
                  className="absolute top-1.5 right-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#0F172A]/70 text-white transition-colors hover:bg-red-600 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}

          {totalImages < MAX_LISTING_IMAGES && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex aspect-square flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B] transition-colors hover:border-[#16A34A]/50 hover:bg-[#16A34A]/5 hover:text-[#15803D] focus-visible:ring-2 focus-visible:ring-[#16A34A]/40 focus-visible:outline-none"
            >
              <ImagePlus className="h-6 w-6" />
              <span className="text-xs font-semibold">Add images</span>
              <span className="text-[10px]">
                {totalImages}/{MAX_LISTING_IMAGES}
              </span>
            </button>
          )}
        </div>

        <FieldError id="images-error" message={errors.images?.message} />
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-[#E2E8F0] pt-5 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          disabled={isSubmitting}
          onClick={() => router.push("/dashboard/seller/listings")}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting || noCategories}>
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving changes…
            </>
          ) : (
            "Save changes"
          )}
        </Button>
      </div>
    </form>
  );
}
