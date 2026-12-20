"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Eye,
  Loader2,
  MapPin,
  Package,
  Pencil,
  Tag,
  Trash2,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { handleApiAuthError } from "@/lib/apiActions/clientAuthError";
import {
  deleteListing,
  type MyListing,
} from "@/lib/apiActions/listing/listing.action";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

const conditionLabels: Record<string, string> = {
  new: "New",
  "like-new": "Like new",
  used: "Used",
  refurbished: "Refurbished",
};

type BadgeVariant = "default" | "pending" | "muted" | "destructive" | "outline";

const statusMeta: Record<string, { label: string; variant: BadgeVariant }> = {
  pending: { label: "Pending", variant: "pending" },
  approved: { label: "Approved", variant: "default" },
  active: { label: "Active", variant: "default" },
  rejected: { label: "Rejected", variant: "destructive" },
  sold: { label: "Sold", variant: "muted" },
};

function formatPrice(price: number) {
  return `৳${price.toLocaleString("en-US")}`;
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function getStatusMeta(status: string) {
  return (
    statusMeta[status] ?? {
      label: status,
      variant: "outline" as BadgeVariant,
    }
  );
}

function canDelete(status: string) {
  return status === "pending" || status === "rejected";
}

function canEdit(status: string) {
  return status !== "sold";
}

function ListingThumb({ listing }: { listing: MyListing }) {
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

function StatusBadge({ status }: { status: string }) {
  const meta = getStatusMeta(status);
  return <Badge variant={meta.variant}>{meta.label}</Badge>;
}

function ListingDetail({ listing }: { listing: MyListing }) {
  const status = getStatusMeta(listing.status);

  return (
    <div className="flex-1 space-y-5 overflow-y-auto px-5 pt-5 pb-6">
      {/* Photos */}
      <div className="space-y-2">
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
      </div>

      {/* Summary */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusBadge status={listing.status} />
          {listing.isFeatured && <Badge variant="outline">Featured</Badge>}
        </div>
        <h2 className="font-heading text-lg font-bold leading-snug text-[#0F172A]">
          {listing.title}
        </h2>
        <p className="font-heading text-xl font-extrabold text-[#16A34A]">
          {formatPrice(listing.price)}
        </p>
      </div>

      {/* Meta */}
      <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-xs">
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
              {conditionLabels[listing.condition] ?? listing.condition}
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

      {/* Status note */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-3.5 text-xs leading-relaxed text-[#64748B]">
        {listing.status === "pending" &&
          "This listing is waiting for admin review. It will go live once approved."}
        {listing.status === "approved" &&
          "This listing has been approved and is visible to buyers."}
        {listing.status === "active" &&
          "This listing is live and visible to buyers."}
        {listing.status === "rejected" &&
          "This listing was rejected by admin. Edit it to resubmit for review, or delete it."}
        {listing.status === "sold" && "This listing has been marked as sold."}
        <span className="mt-1.5 block text-[11px] text-[#94A3B8]">
          Submitted on {formatDate(listing.createdAt)}
          {status.label !== listing.status ? ` · ${status.label}` : ""}
        </span>
      </div>
    </div>
  );
}

export default function SellerListingsTable({
  listings,
}: {
  listings: MyListing[];
}) {
  const router = useRouter();
  const [, startTransition] = useTransition();

  const [deletedIds, setDeletedIds] = useState<string[]>([]);
  const [reviewListing, setReviewListing] = useState<MyListing | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MyListing | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const visibleListings = listings.filter(
    (listing) => !deletedIds.includes(listing._id),
  );

  const closeDeleteModal = () => {
    if (isDeleting) return;
    setDeleteTarget(null);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;

    setIsDeleting(true);
    try {
      const result = await deleteListing(target._id);

      if (!result.success) {
        if (await handleApiAuthError(result)) return;
        toast.error("Delete failed", { description: result.message });
        return;
      }

      setDeletedIds((prev) => [...prev, target._id]);
      setDeleteTarget(null);
      if (reviewListing?._id === target._id) setReviewListing(null);
      toast.success("Listing deleted", { description: result.message });
      startTransition(() => router.refresh());
    } catch {
      toast.error("Delete failed", {
        description: "Something went wrong. Please try again.",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-225 border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-semibold tracking-wide text-[#64748B] uppercase">
                  <th className="px-4 py-3">Listing</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Condition</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Views</th>
                  <th className="px-4 py-3">Submitted</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {visibleListings.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-10 text-center">
                      <div className="flex flex-col items-center gap-2 text-[#64748B]">
                        <Package className="h-7 w-7 text-[#94A3B8]" />
                        <p className="text-sm font-medium text-[#0F172A]">
                          No listings yet
                        </p>
                        <p className="text-xs">
                          Create your first listing to get started.
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  visibleListings.map((listing) => (
                    <tr
                      key={listing._id}
                      className="align-middle transition-colors hover:bg-[#F8FAFC]/70"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <ListingThumb listing={listing} />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p className="max-w-52.5 truncate text-sm font-semibold text-[#0F172A]">
                                {listing.title}
                              </p>
                              {listing.isFeatured && (
                                <Badge variant="outline">Featured</Badge>
                              )}
                            </div>
                            <p className="mt-0.5 flex items-center gap-1 text-xs text-[#64748B]">
                              <MapPin className="h-3 w-3 shrink-0" />
                              <span className="max-w-50 truncate">
                                {listing.location}
                              </span>
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-[#334155]">
                        <span className="inline-flex items-center gap-1.5">
                          <Tag className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" />
                          {listing.categoryName}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-[#334155]">
                        {conditionLabels[listing.condition] ??
                          listing.condition}
                      </td>
                      <td className="px-4 py-3 font-heading text-sm font-bold whitespace-nowrap text-[#0F172A]">
                        {formatPrice(listing.price)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={listing.status} />
                      </td>
                      <td className="px-4 py-3 text-sm text-[#334155]">
                        {listing.views}
                      </td>
                      <td className="px-4 py-3 text-sm whitespace-nowrap text-[#64748B]">
                        {formatDate(listing.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-7 gap-1 px-2.5 text-[11px]"
                            onClick={() => setReviewListing(listing)}
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Review
                          </Button>
                          {canEdit(listing.status) ? (
                            <Button
                              asChild
                              variant="outline"
                              size="sm"
                              className="h-7 gap-1 px-2.5 text-[11px]"
                            >
                              <Link
                                href={`/dashboard/seller/listings/${listing._id}/edit`}
                                title="Edit listing"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                                Edit
                              </Link>
                            </Button>
                          ) : (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-7 gap-1 px-2.5 text-[11px]"
                              disabled
                              title="Sold listings can no longer be edited"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              Edit
                            </Button>
                          )}
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            className="h-7 gap-1 px-2.5 text-[11px]"
                            disabled={!canDelete(listing.status)}
                            title={
                              canDelete(listing.status)
                                ? "Delete listing"
                                : "Only pending or rejected listings can be deleted"
                            }
                            onClick={() => setDeleteTarget(listing)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Review / details sheet */}
      <Sheet
        open={reviewListing !== null}
        onOpenChange={(open) => {
          if (!open) setReviewListing(null);
        }}
      >
        <SheetContent className="w-full max-w-md gap-0 p-0 sm:max-w-md">
          <SheetHeader className="border-b border-[#E2E8F0] px-5 py-4 pr-12">
            <SheetTitle className="font-heading text-base font-bold text-[#0F172A]">
              Listing Details
            </SheetTitle>
          </SheetHeader>
          {reviewListing && <ListingDetail listing={reviewListing} />}
        </SheetContent>
      </Sheet>

      {/* Delete confirmation modal */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-listing-title"
          className="fixed inset-0 z-60 flex items-center justify-center p-4"
        >
          <button
            type="button"
            aria-label="Close dialog"
            className="absolute inset-0 bg-[#0F172A]/45 backdrop-blur-[2px]"
            onClick={closeDeleteModal}
          />
          <div className="relative z-10 w-full max-w-sm rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xl">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <Trash2 className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h2
                  id="delete-listing-title"
                  className="font-heading text-base font-bold text-[#0F172A]"
                >
                  Delete this listing?
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-[#64748B]">
                  <span className="font-semibold text-[#0F172A]">
                    {deleteTarget.title}
                  </span>{" "}
                  will be permanently removed along with its images. This cannot
                  be undone.
                </p>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isDeleting}
                onClick={closeDeleteModal}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                disabled={isDeleting}
                onClick={confirmDelete}
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Deleting…
                  </>
                ) : (
                  <>
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete listing
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
