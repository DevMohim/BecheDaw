"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Check,
  Eye,
  Inbox,
  Loader2,
  MapPin,
  Package,
  Search,
  Star,
  Tag,
  Trash2,
  UserRound,
  Wrench,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { handleApiAuthError } from "@/lib/apiActions/clientAuthError";
import {
  deleteListingAdmin,
  toggleListingFeatured,
  updateListingStatus,
  type AdminListing,
  type ListingMeta,
} from "@/lib/apiActions/listing/listing.action";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

export type ListingStatusFilter =
  | "all"
  | "pending"
  | "approved"
  | "rejected"
  | "active"
  | "sold";

type RowAction = "approve" | "reject" | "delete" | "feature" | "unfeature";

interface ConfirmTarget {
  listing: AdminListing;
  action: "approve" | "reject" | "delete";
}

const FILTERS: { value: ListingStatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "active", label: "Active" },
  { value: "sold", label: "Sold" },
];

const CONDITION_LABELS: Record<string, string> = {
  new: "New",
  "like-new": "Like new",
  used: "Used",
  refurbished: "Refurbished",
};

type BadgeVariant = "default" | "pending" | "muted" | "destructive" | "outline";

const STATUS_META: Record<string, { label: string; variant: BadgeVariant }> = {
  pending: { label: "Pending", variant: "pending" },
  approved: { label: "Approved", variant: "default" },
  active: { label: "Active", variant: "default" },
  rejected: { label: "Rejected", variant: "destructive" },
  sold: { label: "Sold", variant: "muted" },
};

function getStatusMeta(status: string) {
  return (
    STATUS_META[status] ?? { label: status, variant: "outline" as BadgeVariant }
  );
}

function formatPrice(price: number) {
  return `৳${price.toLocaleString("en-US")}`;
}

function formatDate(value?: string | Date | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function buildFilterUrl(
  pathname: string,
  query: string,
  status: ListingStatusFilter,
) {
  const params = new URLSearchParams();
  const trimmed = query.trim();
  if (trimmed) params.set("q", trimmed);
  if (status !== "all") params.set("status", status);
  const qs = params.toString();
  return qs ? `${pathname}?${qs}` : pathname;
}

function StatusBadge({ status }: { status: string }) {
  const meta = getStatusMeta(status);
  return <Badge variant={meta.variant}>{meta.label}</Badge>;
}

function ListingThumb({ listing }: { listing: AdminListing }) {
  const cover = listing.images[0];
  if (!cover) {
    return (
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F1F5F9] text-[#94A3B8]">
        <Package className="h-5 w-5" />
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={cover}
      alt={listing.title}
      className="h-11 w-11 shrink-0 rounded-xl border border-[#E2E8F0] object-cover"
    />
  );
}

function ListingActions({
  listing,
  busyAction,
  onReview,
  onRequestConfirm,
  onToggleFeatured,
}: {
  listing: AdminListing;
  busyAction: RowAction | null;
  onReview: () => void;
  onRequestConfirm: (action: "approve" | "reject" | "delete") => void;
  onToggleFeatured: () => void;
}) {
  const isBusy = busyAction !== null;
  const isPendingRow = listing.status === "pending";

  return (
    <div className="flex flex-col items-end gap-1.5">
      <div className="flex items-center justify-end gap-1">
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="h-7 w-7"
          onClick={onReview}
          aria-label={`View details for ${listing.title}`}
          title="Review listing"
        >
          <Eye className="h-3.5 w-3.5" />
        </Button>

        {isPendingRow && (
          <>
            <Button
              type="button"
              variant="default"
              size="sm"
              className="h-7 gap-1 px-2.5 text-[11px]"
              disabled={isBusy}
              onClick={() => onRequestConfirm("approve")}
            >
              {busyAction === "approve" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Check className="h-3.5 w-3.5" />
              )}
              Approve
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              className="h-7 gap-1 px-2.5 text-[11px]"
              disabled={isBusy}
              onClick={() => onRequestConfirm("reject")}
            >
              {busyAction === "reject" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <X className="h-3.5 w-3.5" />
              )}
              Reject
            </Button>
          </>
        )}

        <Button
          type="button"
          variant="outline"
          size="icon"
          className={cn(
            "h-7 w-7",
            listing.isFeatured &&
              "border-[#F59E0B]/50 bg-[#F59E0B]/10 text-[#B45309] hover:border-[#F59E0B] hover:bg-[#F59E0B]/15 hover:text-[#B45309]",
          )}
          disabled={isBusy}
          onClick={onToggleFeatured}
          aria-label={
            listing.isFeatured
              ? `Remove ${listing.title} from featured`
              : `Feature ${listing.title}`
          }
          title={
            listing.isFeatured ? "Remove from featured" : "Mark as featured"
          }
        >
          {busyAction === "feature" || busyAction === "unfeature" ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Star
              className={cn(
                "h-3.5 w-3.5",
                listing.isFeatured && "fill-current",
              )}
            />
          )}
        </Button>

        <Button
          type="button"
          variant="destructive"
          size="icon"
          className="h-7 w-7"
          disabled={isBusy}
          onClick={() => onRequestConfirm("delete")}
          aria-label={`Delete ${listing.title}`}
          title="Delete listing"
        >
          {busyAction === "delete" ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Trash2 className="h-3.5 w-3.5" />
          )}
        </Button>
      </div>
    </div>
  );
}

function ListingDetail({ listing }: { listing: AdminListing }) {
  return (
    <div className="flex-1 space-y-5 overflow-y-auto px-5 pt-5 pb-6">
      {/* Photos */}
      {listing.images.length > 0 ? (
        <div className="grid grid-cols-2 gap-2">
          {listing.images.map((url, index) => (
            <div
              key={`${url}-${index}`}
              className={cn(
                "relative overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]",
                index === 0 ? "col-span-2 aspect-16/10" : "aspect-square",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt={`${listing.title} photo ${index + 1}`}
                className="h-full w-full object-cover"
              />
              {index === 0 && (
                <span className="absolute bottom-2 left-2 rounded-full bg-[#0F172A]/75 px-2 py-0.5 text-[10px] font-semibold text-white">
                  Cover
                </span>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="flex aspect-video items-center justify-center rounded-xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC] text-[#94A3B8]">
          <Package className="h-8 w-8" />
        </div>
      )}

      {/* Summary */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusBadge status={listing.status} />
          {listing.isFeatured && (
            <Badge variant="outline">
              <Star className="h-3 w-3 fill-current" />
              Featured
            </Badge>
          )}
        </div>
        <h2 className="font-heading text-lg leading-snug font-bold text-[#0F172A]">
          {listing.title}
        </h2>
        <p className="font-heading text-xl font-extrabold text-[#16A34A]">
          {formatPrice(listing.price)}
        </p>
      </div>

      {/* Seller */}
      <div className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#16A34A]/10 text-[#16A34A]">
          <UserRound className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <p className="text-[10px] font-semibold tracking-wide text-[#94A3B8] uppercase">
            Seller
          </p>
          <p className="truncate text-sm font-semibold text-[#0F172A]">
            {listing.sellerName}
          </p>
          {listing.sellerBusinessName && (
            <p className="truncate text-xs text-[#475569]">
              {listing.sellerBusinessName}
            </p>
          )}
          {listing.sellerEmail && (
            <p className="truncate text-xs text-[#64748B]">
              {listing.sellerEmail}
            </p>
          )}
        </div>
      </div>

      {/* Meta */}
      <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#E2E8F0] bg-white p-3.5 text-xs">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold tracking-wide text-[#94A3B8] uppercase">
            Category
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 font-medium text-[#0F172A]">
            <Tag className="h-3.5 w-3.5 shrink-0 text-[#16A34A]" />
            <span className="truncate">{listing.categoryName}</span>
          </p>
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-semibold tracking-wide text-[#94A3B8] uppercase">
            Condition
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 font-medium text-[#0F172A]">
            <Wrench className="h-3.5 w-3.5 shrink-0 text-[#16A34A]" />
            <span className="truncate">
              {CONDITION_LABELS[listing.condition] ?? listing.condition}
            </span>
          </p>
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-semibold tracking-wide text-[#94A3B8] uppercase">
            Location
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 font-medium text-[#0F172A]">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#16A34A]" />
            <span className="truncate">{listing.location}</span>
          </p>
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-semibold tracking-wide text-[#94A3B8] uppercase">
            Views
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 font-medium text-[#0F172A]">
            <Eye className="h-3.5 w-3.5 shrink-0 text-[#16A34A]" />
            {listing.views}
          </p>
        </div>
      </div>

      {/* Description */}
      <div className="space-y-1.5">
        <h3 className="text-xs font-semibold tracking-wide text-[#94A3B8] uppercase">
          Description
        </h3>
        <p className="text-sm leading-relaxed whitespace-pre-line text-[#64748B]">
          {listing.description}
        </p>
      </div>

      <p className="text-[11px] text-[#94A3B8]">
        Submitted on {formatDate(listing.createdAt)} · Last updated{" "}
        {formatDate(listing.updatedAt)}
      </p>
    </div>
  );
}

export default function AdminListingsTable({
  listings,
  meta,
  initialQuery,
  initialStatus,
}: {
  listings: AdminListing[];
  meta: ListingMeta;
  initialQuery: string;
  initialStatus: ListingStatusFilter;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isNavigating, startNavigation] = useTransition();
  const [query, setQuery] = useState(initialQuery);
  const [prevInitialQuery, setPrevInitialQuery] = useState(initialQuery);
  const [statusFilter, setStatusFilter] =
    useState<ListingStatusFilter>(initialStatus);
  const [prevInitialStatus, setPrevInitialStatus] =
    useState<ListingStatusFilter>(initialStatus);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<ConfirmTarget | null>(
    null,
  );
  const [activeAction, setActiveAction] = useState<{
    id: string;
    action: RowAction;
  } | null>(null);
  const [overrides, setOverrides] = useState<
    Record<string, Partial<Pick<AdminListing, "status" | "isFeatured">>>
  >({});
  const [deletedIds, setDeletedIds] = useState<string[]>([]);

  if (initialQuery !== prevInitialQuery) {
    setPrevInitialQuery(initialQuery);
    setQuery(initialQuery);
  }
  if (initialStatus !== prevInitialStatus) {
    setPrevInitialStatus(initialStatus);
    setStatusFilter(initialStatus);
  }

  const navigate = (nextQuery: string, nextStatus: ListingStatusFilter) => {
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

  const displayListings = useMemo(
    () =>
      listings
        .filter((listing) => !deletedIds.includes(listing._id))
        .map((listing) =>
          overrides[listing._id]
            ? { ...listing, ...overrides[listing._id] }
            : listing,
        ),
    [listings, overrides, deletedIds],
  );

  const counts: Record<ListingStatusFilter, number> = {
    all: meta.total,
    pending: meta.pending,
    approved: meta.approved,
    rejected: meta.rejected,
    active: meta.active,
    sold: meta.sold,
  };

  const selected = useMemo(
    () => displayListings.find((listing) => listing._id === selectedId) ?? null,
    [displayListings, selectedId],
  );

  const isConfirmPending =
    activeAction !== null && activeAction.id === confirmTarget?.listing._id;

  const hasActiveFilters = query.trim().length > 0 || statusFilter !== "all";

  const selectStatusFilter = (nextStatus: ListingStatusFilter) => {
    setStatusFilter(nextStatus);
    navigate(query, nextStatus);
  };

  const clearFilters = () => {
    setQuery("");
    setStatusFilter("all");
    navigate("", "all");
  };

  const runAction = async (
    listing: AdminListing,
    action: "approve" | "reject" | "delete",
  ) => {
    setConfirmTarget(null);
    setActiveAction({ id: listing._id, action });

    try {
      const result =
        action === "delete"
          ? await deleteListingAdmin(listing._id)
          : await updateListingStatus(
              listing._id,
              action === "approve" ? "approved" : "rejected",
            );

      if (!result.success) {
        if (await handleApiAuthError(result)) return;
        toast.error("Action failed", { description: result.message });
        return;
      }

      if (action === "delete") {
        setDeletedIds((prev) => [...prev, listing._id]);
        if (selectedId === listing._id) setSelectedId(null);
      } else {
        setOverrides((prev) => ({
          ...prev,
          [listing._id]: {
            ...prev[listing._id],
            status: action === "approve" ? "approved" : "rejected",
          },
        }));
      }

      toast.success(result.message);
      router.refresh();
    } catch {
      toast.error("Action failed", {
        description: "Something went wrong. Please try again.",
      });
    } finally {
      setActiveAction(null);
    }
  };

  const runToggleFeatured = async (listing: AdminListing) => {
    const nextFeatured = !listing.isFeatured;
    const action: RowAction = nextFeatured ? "feature" : "unfeature";
    setActiveAction({ id: listing._id, action });

    try {
      const result = await toggleListingFeatured(listing._id, nextFeatured);

      if (!result.success) {
        if (await handleApiAuthError(result)) return;
        toast.error("Action failed", { description: result.message });
        return;
      }

      setOverrides((prev) => ({
        ...prev,
        [listing._id]: { ...prev[listing._id], isFeatured: nextFeatured },
      }));
      toast.success(result.message);
      router.refresh();
    } catch {
      toast.error("Action failed", {
        description: "Something went wrong. Please try again.",
      });
    } finally {
      setActiveAction(null);
    }
  };

  return (
    <>
      <Card className="overflow-hidden">
        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b border-[#E2E8F0] p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-xs">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search title, description, or location…"
                aria-label="Search listings"
                className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-white pr-3 pl-9 text-sm text-[#0F172A] outline-none transition-colors placeholder:text-[#94A3B8] focus:border-[#16A34A] focus:ring-2 focus:ring-[#16A34A]/20"
              />
            </div>
            <p className="text-xs text-[#64748B]">
              Showing{" "}
              <span className="font-semibold text-[#0F172A]">
                {meta.filteredTotal}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-[#0F172A]">{meta.total}</span>{" "}
              {meta.total === 1 ? "listing" : "listings"}
              {isNavigating && (
                <span className="ml-2 inline-flex items-center gap-1 text-[#16A34A]">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Updating…
                </span>
              )}
            </p>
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
        {displayListings.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F1F5F9] text-[#64748B]">
              <Inbox className="h-7 w-7" />
            </span>
            <h2 className="mt-4 font-heading text-base font-bold text-[#0F172A]">
              {meta.total === 0
                ? "No listings yet"
                : "No listings match your filters"}
            </h2>
            <p className="mt-1 max-w-sm text-sm text-[#64748B]">
              {meta.total === 0
                ? "Listings created by sellers will appear here for review."
                : "Try a different search term or clear your filters to see all listings."}
            </p>
            {hasActiveFilters && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={clearFilters}
              >
                Clear filters
              </Button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-260 text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] tracking-wide text-[#64748B] uppercase">
                  <th className="px-5 py-3 font-semibold">Listing</th>
                  <th className="px-5 py-3 font-semibold">Seller</th>
                  <th className="px-5 py-3 font-semibold">Category</th>
                  <th className="px-5 py-3 font-semibold">Price</th>
                  <th className="px-5 py-3 font-semibold">Condition</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Featured</th>
                  <th className="px-5 py-3 font-semibold">Submitted</th>
                  <th className="px-5 py-3 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {displayListings.map((listing) => (
                  <tr
                    key={listing._id}
                    className="align-middle transition-colors hover:bg-[#F8FAFC]/70"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <ListingThumb listing={listing} />
                        <div className="min-w-0">
                          <p className="max-w-50 truncate font-semibold text-[#0F172A]">
                            {listing.title}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1 text-xs text-[#64748B]">
                            <MapPin className="h-3 w-3 shrink-0" />
                            <span className="max-w-45 truncate">
                              {listing.location}
                            </span>
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="max-w-45 px-5 py-4">
                      <p className="truncate text-sm font-medium text-[#0F172A]">
                        {listing.sellerName}
                      </p>
                      <p className="truncate text-xs text-[#64748B]">
                        {listing.sellerEmail || "—"}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-sm whitespace-nowrap text-[#334155]">
                      {listing.categoryName}
                    </td>
                    <td className="px-5 py-4 font-heading text-sm font-bold whitespace-nowrap text-[#0F172A]">
                      {formatPrice(listing.price)}
                    </td>
                    <td className="px-5 py-4 text-sm whitespace-nowrap text-[#334155]">
                      {CONDITION_LABELS[listing.condition] ?? listing.condition}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={listing.status} />
                    </td>
                    <td className="px-5 py-4">
                      {listing.isFeatured ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#F59E0B]/10 px-2 py-0.5 text-[11px] font-semibold text-[#B45309]">
                          <Star className="h-3 w-3 fill-current" />
                          Featured
                        </span>
                      ) : (
                        <span className="text-xs text-[#94A3B8]">—</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-sm whitespace-nowrap text-[#64748B]">
                      {formatDate(listing.createdAt)}
                    </td>
                    <td className="px-5 py-4">
                      <ListingActions
                        listing={listing}
                        busyAction={
                          activeAction?.id === listing._id
                            ? activeAction.action
                            : null
                        }
                        onReview={() => setSelectedId(listing._id)}
                        onRequestConfirm={(action) =>
                          setConfirmTarget({ listing, action })
                        }
                        onToggleFeatured={() => runToggleFeatured(listing)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Review sheet */}
      <Sheet
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null);
        }}
      >
        <SheetContent className="w-full gap-0 overflow-y-auto p-0 sm:max-w-md">
          {selected && (
            <>
              <SheetHeader className="border-b border-[#E2E8F0] pr-14">
                <SheetTitle className="font-heading text-base font-bold text-[#0F172A]">
                  Listing Details
                </SheetTitle>
                <SheetDescription className="sr-only">
                  Full details for {selected.title}
                </SheetDescription>
              </SheetHeader>
              <ListingDetail listing={selected} />
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Confirmation modal */}
      {confirmTarget && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="listing-confirm-title"
        >
          <button
            type="button"
            aria-label="Cancel"
            className="absolute inset-0 cursor-default bg-slate-900/40 backdrop-blur-[2px]"
            onClick={() => !isConfirmPending && setConfirmTarget(null)}
          />
          <div className="relative w-full max-w-sm rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-lg">
            <span
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-xl",
                confirmTarget.action === "approve"
                  ? "bg-[#16A34A]/10 text-[#16A34A]"
                  : "bg-red-100 text-red-600",
              )}
            >
              {confirmTarget.action === "approve" ? (
                <Check className="h-5 w-5" />
              ) : confirmTarget.action === "reject" ? (
                <X className="h-5 w-5" />
              ) : (
                <Trash2 className="h-5 w-5" />
              )}
            </span>
            <h2
              id="listing-confirm-title"
              className="mt-3 font-heading text-base font-bold text-[#0F172A]"
            >
              {confirmTarget.action === "approve"
                ? "Approve this listing?"
                : confirmTarget.action === "reject"
                  ? "Reject this listing?"
                  : "Delete this listing?"}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
              {confirmTarget.action === "approve" ? (
                <>
                  <span className="font-semibold text-[#0F172A]">
                    {confirmTarget.listing.title}
                  </span>{" "}
                  will become visible to buyers on the marketplace.
                </>
              ) : confirmTarget.action === "reject" ? (
                <>
                  <span className="font-semibold text-[#0F172A]">
                    {confirmTarget.listing.title}
                  </span>{" "}
                  will be hidden from buyers. The seller can delete it and
                  submit a new listing.
                </>
              ) : (
                <>
                  <span className="font-semibold text-[#0F172A]">
                    {confirmTarget.listing.title}
                  </span>{" "}
                  will be permanently removed along with its images. This cannot
                  be undone.
                </>
              )}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={isConfirmPending}
                onClick={() => setConfirmTarget(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant={
                  confirmTarget.action === "approve" ? "default" : "destructive"
                }
                disabled={isConfirmPending}
                onClick={() =>
                  runAction(confirmTarget.listing, confirmTarget.action)
                }
              >
                {isConfirmPending
                  ? "Please wait…"
                  : confirmTarget.action === "approve"
                    ? "Approve listing"
                    : confirmTarget.action === "reject"
                      ? "Reject listing"
                      : "Delete listing"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
