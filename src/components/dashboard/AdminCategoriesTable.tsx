"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  FolderOpen,
  FolderTree,
  Inbox,
  Loader2,
  Pencil,
  Plus,
  Power,
  PowerOff,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { handleApiAuthError } from "@/lib/apiActions/clientAuthError";
import {
  createCategory,
  deleteCategory,
  toggleCategoryActive,
  updateCategory,
  type AdminCategory,
  type AdminCategoryMeta,
  type CategoryStatusFilter,
} from "@/lib/apiActions/category/adminCategory.action";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  FieldError,
  FieldLabel,
  TextField,
  fieldClassName,
} from "@/components/ui/text-field";

const FILTERS: { value: CategoryStatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function buildFilterUrl(
  pathname: string,
  query: string,
  status: CategoryStatusFilter,
) {
  const params = new URLSearchParams();
  const trimmed = query.trim();
  if (trimmed) params.set("q", trimmed);
  if (status !== "all") params.set("status", status);
  const qs = params.toString();
  return qs ? `${pathname}?${qs}` : pathname;
}

function formatDate(value: string) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function slugify(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

function CategoryThumb({ category }: { category: AdminCategory }) {
  const [failed, setFailed] = useState(false);

  if (!category.image || failed) {
    return (
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F0FDF4] text-[#16A34A]">
        <FolderTree className="h-5 w-5" />
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={category.image}
      alt=""
      className="h-11 w-11 shrink-0 rounded-xl border border-[#E2E8F0] object-cover"
      onError={() => setFailed(true)}
    />
  );
}

interface FormErrors {
  name?: string;
  slug?: string;
  description?: string;
  image?: string;
}

function CategoryFormDialog({
  open,
  onOpenChange,
  category,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category: AdminCategory | null;
  onSaved: () => void;
}) {
  const isEditing = Boolean(category);
  const [name, setName] = useState(category?.name ?? "");
  const [slug, setSlug] = useState(category?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(isEditing);
  const [description, setDescription] = useState(category?.description ?? "");
  const [image, setImage] = useState(category?.image ?? "");
  const [isActive, setIsActive] = useState(category?.isActive ?? true);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const clearError = (field: keyof FormErrors) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const nextErrors: FormErrors = {};
    const trimmedName = name.trim();
    const trimmedSlug = slug.trim().toLowerCase();
    const trimmedDescription = description.trim();
    const trimmedImage = image.trim();

    if (trimmedName.length < 2) {
      nextErrors.name = "Category name must be at least 2 characters.";
    } else if (trimmedName.length > 60) {
      nextErrors.name = "Category name must be 60 characters or fewer.";
    }

    if (!trimmedSlug) {
      nextErrors.slug = "Slug is required.";
    } else if (!SLUG_REGEX.test(trimmedSlug)) {
      nextErrors.slug =
        "Use lowercase letters, numbers, and single hyphens only.";
    } else if (trimmedSlug.length > 80) {
      nextErrors.slug = "Slug must be 80 characters or fewer.";
    }

    if (trimmedDescription.length > 300) {
      nextErrors.description = "Description must be 300 characters or fewer.";
    }

    if (trimmedImage) {
      try {
        const parsed = new URL(trimmedImage);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
          throw new Error("Unsupported protocol");
        }
      } catch {
        nextErrors.image = "Enter a valid image URL starting with https://";
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const payload = {
        name: trimmedName,
        slug: trimmedSlug,
        description: trimmedDescription,
        image: trimmedImage,
        isActive,
      };
      const result = category
        ? await updateCategory(category._id, payload)
        : await createCategory(payload);

      if (!result.success) {
        if (await handleApiAuthError(result)) return;
        toast.error(
          category ? "Could not update category" : "Could not create category",
          { description: result.message },
        );
        return;
      }

      toast.success(result.message);
      onSaved();
    } catch (error) {
      console.error("Category save error", error);
      toast.error("Could not save category", {
        description: "Something went wrong. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!submitting) onOpenChange(next);
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex min-h-0 flex-col"
        >
          <DialogHeader className="border-b border-[#E2E8F0] p-5 pr-14">
            <DialogTitle>
              {isEditing ? "Edit Category" : "Create Category"}
            </DialogTitle>
            <DialogDescription>
              {isEditing
                ? "Update how this category appears to buyers on the marketplace."
                : "Add a new category buyers can browse on the marketplace."}
            </DialogDescription>
          </DialogHeader>

          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
            <TextField
              id="category-name"
              label="Category name"
              value={name}
              error={errors.name}
              maxLength={80}
              placeholder="e.g. Cameras & Photography"
              disabled={submitting}
              onChange={(event) => {
                const value = event.target.value;
                setName(value);
                if (!isEditing && !slugTouched) {
                  setSlug(slugify(value));
                }
                clearError("name");
              }}
            />

            <div className="space-y-1.5">
              <TextField
                id="category-slug"
                label="Slug"
                value={slug}
                error={errors.slug}
                maxLength={80}
                placeholder="cameras-photography"
                disabled={submitting}
                onChange={(event) => {
                  setSlugTouched(true);
                  setSlug(event.target.value.toLowerCase());
                  clearError("slug");
                }}
              />
              <p className="text-xs text-[#64748B]">
                Public URL:{" "}
                <span className="font-mono text-[#475569]">
                  /categories/{slug.trim() || "your-slug"}
                </span>
              </p>
            </div>

            <div className="space-y-1.5">
              <FieldLabel htmlFor="category-description" optional>
                Description
              </FieldLabel>
              <textarea
                id="category-description"
                rows={3}
                maxLength={300}
                value={description}
                disabled={submitting}
                aria-invalid={Boolean(errors.description)}
                aria-describedby={
                  errors.description
                    ? "category-description-error"
                    : undefined
                }
                placeholder="What kind of items belong in this category?"
                onChange={(event) => {
                  setDescription(event.target.value);
                  clearError("description");
                }}
                className={fieldClassName(
                  Boolean(errors.description),
                  "min-h-24 resize-y py-2.5",
                )}
              />
              <div className="flex items-start justify-between gap-3">
                <FieldError
                  id="category-description-error"
                  message={errors.description}
                />
                <span className="ml-auto shrink-0 text-[11px] text-[#94A3B8]">
                  {description.trim().length}/300
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <TextField
                id="category-image"
                label="Image URL"
                value={image}
                error={errors.image}
                maxLength={500}
                placeholder="https://example.com/category.jpg"
                disabled={submitting}
                onChange={(event) => {
                  setImage(event.target.value);
                  clearError("image");
                }}
              />
              <p className="text-xs text-[#64748B]">
                Optional. Use a public https image URL.
              </p>
            </div>

            <label
              htmlFor="category-active"
              className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5"
            >
              <input
                id="category-active"
                type="checkbox"
                checked={isActive}
                disabled={submitting}
                onChange={(event) => setIsActive(event.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-[#16A34A]"
              />
              <span className="min-w-0">
                <span className="block text-sm font-medium text-[#0F172A]">
                  Active category
                </span>
                <span className="mt-0.5 block text-xs leading-relaxed text-[#64748B]">
                  Active categories appear on the public categories page.
                  Inactive categories stay hidden but keep their listings.
                </span>
              </span>
            </label>
          </div>

          <DialogFooter className="border-t border-[#E2E8F0] p-4">
            <Button
              type="button"
              variant="outline"
              disabled={submitting}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving…
                </>
              ) : isEditing ? (
                "Save Changes"
              ) : (
                "Create Category"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminCategoriesTable({
  categories,
  meta,
  initialQuery,
  initialStatus,
}: {
  categories: AdminCategory[];
  meta: AdminCategoryMeta;
  initialQuery: string;
  initialStatus: CategoryStatusFilter;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isNavigating, startNavigation] = useTransition();

  const [query, setQuery] = useState(initialQuery);
  const [statusFilter, setStatusFilter] =
    useState<CategoryStatusFilter>(initialStatus);
  const [prevInitialQuery, setPrevInitialQuery] = useState(initialQuery);
  const [prevInitialStatus, setPrevInitialStatus] =
    useState<CategoryStatusFilter>(initialStatus);

  const [dialogState, setDialogState] = useState<{
    category: AdminCategory | null;
  } | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<AdminCategory | null>(
    null,
  );
  const [activeAction, setActiveAction] = useState<{
    id: string;
    action: "toggle" | "delete";
  } | null>(null);
  const [statusOverrides, setStatusOverrides] = useState<
    Record<string, boolean>
  >({});
  const [removedIds, setRemovedIds] = useState<string[]>([]);

  if (initialQuery !== prevInitialQuery) {
    setPrevInitialQuery(initialQuery);
    setQuery(initialQuery);
  }
  if (initialStatus !== prevInitialStatus) {
    setPrevInitialStatus(initialStatus);
    setStatusFilter(initialStatus);
  }

  const navigate = (nextQuery: string, nextStatus: CategoryStatusFilter) => {
    startNavigation(() => {
      router.replace(buildFilterUrl(pathname, nextQuery, nextStatus), {
        scroll: false,
      });
    });
  };

  // Debounce search input into the URL query string.
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed === initialQuery) return;

    const timer = setTimeout(() => {
      startNavigation(() => {
        router.replace(buildFilterUrl(pathname, trimmed, statusFilter), {
          scroll: false,
        });
      });
    }, 300);

    return () => clearTimeout(timer);
  }, [query, initialQuery, statusFilter, pathname, router]);

  const displayCategories = useMemo(
    () =>
      categories
        .filter((category) => !removedIds.includes(category._id))
        .map((category) =>
          statusOverrides[category._id] === undefined
            ? category
            : { ...category, isActive: statusOverrides[category._id] },
        ),
    [categories, removedIds, statusOverrides],
  );

  const counts: Record<CategoryStatusFilter, number> = {
    all: meta.total,
    active: meta.active,
    inactive: meta.inactive,
  };

  const hasActiveFilters =
    query.trim().length > 0 || statusFilter !== "all";

  const selectStatusFilter = (nextStatus: CategoryStatusFilter) => {
    setStatusFilter(nextStatus);
    navigate(query, nextStatus);
  };

  const clearFilters = () => {
    setQuery("");
    setStatusFilter("all");
    navigate("", "all");
  };

  const handleToggleActive = async (category: AdminCategory) => {
    const nextActive = !category.isActive;
    setActiveAction({ id: category._id, action: "toggle" });

    try {
      const result = await toggleCategoryActive(category._id, nextActive);

      if (!result.success) {
        if (await handleApiAuthError(result)) return;
        toast.error("Could not update category", {
          description: result.message,
        });
        return;
      }

      setStatusOverrides((prev) => ({
        ...prev,
        [category._id]: nextActive,
      }));
      toast.success(result.message);
      router.refresh();
    } catch (error) {
      console.error("Toggle category error", error);
      toast.error("Could not update category", {
        description: "Something went wrong. Please try again.",
      });
    } finally {
      setActiveAction(null);
    }
  };

  const handleDelete = async () => {
    if (!confirmTarget) return;

    const target = confirmTarget;
    setActiveAction({ id: target._id, action: "delete" });

    try {
      const result = await deleteCategory(target._id);

      if (!result.success) {
        if (await handleApiAuthError(result)) return;
        toast.error("Could not delete category", {
          description: result.message,
        });
        return;
      }

      setRemovedIds((prev) => [...prev, target._id]);
      toast.success(result.message);
      router.refresh();
    } catch (error) {
      console.error("Delete category error", error);
      toast.error("Could not delete category", {
        description: "Something went wrong. Please try again.",
      });
    } finally {
      setActiveAction(null);
      setConfirmTarget(null);
    }
  };

  return (
    <>
      <Card className="overflow-hidden">
        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b border-[#E2E8F0] p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-sm">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search categories by name, slug, or description…"
                aria-label="Search categories"
                className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-white pr-3 pl-9 text-sm text-[#0F172A] outline-none transition-colors placeholder:text-[#94A3B8] focus:border-[#16A34A] focus:ring-2 focus:ring-[#16A34A]/20"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <p className="text-xs text-[#64748B]">
                Showing{" "}
                <span className="font-semibold text-[#0F172A]">
                  {meta.filteredTotal}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-[#0F172A]">
                  {meta.total}
                </span>{" "}
                {meta.total === 1 ? "category" : "categories"}
                {isNavigating && (
                  <span className="ml-2 inline-flex items-center gap-1 text-[#16A34A]">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    Updating…
                  </span>
                )}
              </p>
              <Button
                type="button"
                onClick={() => setDialogState({ category: null })}
              >
                <Plus className="h-4 w-4" />
                Create Category
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {FILTERS.map((filter) => {
              const active = statusFilter === filter.value;
              return (
                <button
                  key={filter.value}
                  type="button"
                  onClick={() => selectStatusFilter(filter.value)}
                  aria-pressed={active}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                    active
                      ? "border-[#16A34A] bg-[#16A34A] text-white"
                      : "border-[#E2E8F0] bg-white text-[#475569] hover:border-[#16A34A]/40 hover:text-[#0F172A]",
                  )}
                >
                  {filter.label}
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[10px] leading-none",
                      active
                        ? "bg-white/20 text-white"
                        : "bg-[#F1F5F9] text-[#64748B]",
                    )}
                  >
                    {counts[filter.value]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Empty state */}
        {displayCategories.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F1F5F9] text-[#64748B]">
              {meta.total === 0 ? (
                <FolderOpen className="h-7 w-7" />
              ) : (
                <Inbox className="h-7 w-7" />
              )}
            </span>
            <h2 className="mt-4 font-heading text-base font-bold text-[#0F172A]">
              {meta.total === 0
                ? "No categories yet"
                : "No categories match your filters"}
            </h2>
            <p className="mt-1 max-w-sm text-sm text-[#64748B]">
              {meta.total === 0
                ? "Create your first category so sellers can organize their listings."
                : "Try a different search term or clear your filters to see all categories."}
            </p>
            {meta.total === 0 ? (
              <Button
                type="button"
                className="mt-4"
                onClick={() => setDialogState({ category: null })}
              >
                <Plus className="h-4 w-4" />
                Create Category
              </Button>
            ) : hasActiveFilters ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={clearFilters}
              >
                Clear filters
              </Button>
            ) : null}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] tracking-wide text-[#64748B] uppercase">
                  <th className="px-5 py-3 font-semibold">Category</th>
                  <th className="px-5 py-3 font-semibold">Description</th>
                  <th className="px-5 py-3 font-semibold">Listings</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Created</th>
                  <th className="px-5 py-3 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {displayCategories.map((category) => {
                  const busy = activeAction?.id === category._id;
                  return (
                    <tr
                      key={category._id}
                      className="align-middle transition-colors hover:bg-[#F8FAFC]/70"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <CategoryThumb category={category} />
                          <div className="min-w-0">
                            <p className="max-w-52 truncate font-semibold text-[#0F172A]">
                              {category.name}
                            </p>
                            <p className="mt-0.5 max-w-52 truncate font-mono text-xs text-[#64748B]">
                              /{category.slug}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="max-w-70 px-5 py-4">
                        <p className="line-clamp-2 text-sm leading-relaxed text-[#64748B]">
                          {category.description || "—"}
                        </p>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <p className="font-heading text-sm font-bold text-[#0F172A]">
                          {category.listingCount}
                        </p>
                        <p className="text-xs text-[#64748B]">
                          {category.activeListingCount} active
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <Badge
                          variant={category.isActive ? "default" : "muted"}
                        >
                          {category.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </td>
                      <td className="px-5 py-4 text-sm whitespace-nowrap text-[#64748B]">
                        {formatDate(category.createdAt)}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            disabled={busy}
                            onClick={() =>
                              setDialogState({ category })
                            }
                            aria-label={`Edit ${category.name}`}
                            title="Edit category"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            disabled={busy}
                            onClick={() => handleToggleActive(category)}
                            aria-label={
                              category.isActive
                                ? `Deactivate ${category.name}`
                                : `Activate ${category.name}`
                            }
                            title={
                              category.isActive
                                ? "Deactivate category"
                                : "Activate category"
                            }
                          >
                            {busy && activeAction?.action === "toggle" ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : category.isActive ? (
                              <PowerOff className="h-3.5 w-3.5" />
                            ) : (
                              <Power className="h-3.5 w-3.5" />
                            )}
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 border-red-200 text-red-600 hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                            disabled={busy}
                            onClick={() => setConfirmTarget(category)}
                            aria-label={`Delete ${category.name}`}
                            title="Delete category"
                          >
                            {busy && activeAction?.action === "delete" ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="h-3.5 w-3.5" />
                            )}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Create / Edit dialog */}
      {dialogState && (
        <CategoryFormDialog
          key={dialogState.category?._id ?? "new"}
          open
          onOpenChange={(open) => {
            if (!open) setDialogState(null);
          }}
          category={dialogState.category}
          onSaved={() => {
            setDialogState(null);
            router.refresh();
          }}
        />
      )}

      {/* Delete confirmation */}
      {confirmTarget && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="category-confirm-title"
        >
          <button
            type="button"
            aria-label="Cancel"
            className="absolute inset-0 cursor-default bg-slate-900/40 backdrop-blur-[2px]"
            onClick={() => {
              if (!activeAction) setConfirmTarget(null);
            }}
          />
          <div className="relative w-full max-w-sm rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-lg">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-100 text-red-600">
              <Trash2 className="h-5 w-5" />
            </span>
            <h2
              id="category-confirm-title"
              className="mt-3 font-heading text-base font-bold text-[#0F172A]"
            >
              Delete this category?
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
              <span className="font-semibold text-[#0F172A]">
                {confirmTarget.name}
              </span>{" "}
              will be permanently removed.{" "}
              {confirmTarget.listingCount > 0
                ? `It still has ${confirmTarget.listingCount} ${
                    confirmTarget.listingCount === 1
                      ? "listing"
                      : "listings"
                  }, so deletion will be blocked until those listings are moved or removed. Deactivate it instead to hide it from buyers.`
                : "This action cannot be undone."}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={Boolean(activeAction)}
                onClick={() => setConfirmTarget(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={Boolean(activeAction)}
                onClick={handleDelete}
              >
                {activeAction?.action === "delete"
                  ? "Deleting…"
                  : "Delete category"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
