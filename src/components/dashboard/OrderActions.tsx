"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Download,
  Loader2,
  Star,
  Truck,
} from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import {
  markOrderDelivered,
  type OrderDetail,
} from "@/lib/apiActions/order/order.action";
import { createReview } from "@/lib/apiActions/review/review.action";
import { Button } from "@/components/ui/button";

const formatPrice = (value: number) =>
  `৳${(Number.isFinite(value) ? Math.max(0, value) : 0).toLocaleString("en-US")}`;

const formatDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
};

/** Buyer confirms delivery of a shipped order. */
export function MarkDeliveredButton({
  orderId,
  className,
}: {
  orderId: string;
  className?: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const busy = isSubmitting || isPending;

  const handleDeliver = async () => {
    if (busy) return;
    setIsSubmitting(true);
    try {
      const result = await markOrderDelivered(orderId);
      if (!result.success) {
        toast.error("Could not mark as delivered", {
          description: result.message,
        });
        return;
      }
      toast.success("Order marked as delivered", {
        description: "You can now leave a review for this order.",
      });
      startTransition(() => router.refresh());
    } catch {
      toast.error("Could not mark as delivered", {
        description: "Something went wrong. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Button
      type="button"
      onClick={handleDeliver}
      disabled={busy}
      className={cn("gap-2", className)}
    >
      {busy ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Marking delivered…
        </>
      ) : (
        <>
          <Truck className="h-4 w-4" aria-hidden="true" />
          Mark as Delivered
        </>
      )}
    </Button>
  );
}

/** Star rating + comment form for a delivered order that has no review yet. */
export function ReviewForm({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const activeRating = hovered || rating;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    if (rating < 1) {
      setError("Please select a star rating.");
      return;
    }

    const trimmed = comment.trim();
    if (trimmed.length < 3) {
      setError("Please write at least 3 characters.");
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      const result = await createReview({ orderId, rating, comment: trimmed });
      if (!result.success) {
        setError(result.message);
        toast.error("Could not submit review", {
          description: result.message,
        });
        return;
      }
      toast.success("Review submitted", {
        description: "Thanks for helping the BecheDaw community.",
      });
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div>
        <p className="text-sm font-medium text-[#0F172A]">Your rating</p>
        <div
          className="mt-1.5 flex items-center gap-1"
          role="radiogroup"
          aria-label="Select a star rating"
        >
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={rating === value}
              aria-label={`${value} star${value === 1 ? "" : "s"}`}
              onMouseEnter={() => setHovered(value)}
              onMouseLeave={() => setHovered(0)}
              onClick={() => {
                setRating(value);
                setError(null);
              }}
              className="rounded-lg p-0.5 transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A]/40"
            >
              <Star
                className={cn(
                  "h-7 w-7 transition-colors",
                  value <= activeRating
                    ? "fill-[#F59E0B] text-[#F59E0B]"
                    : "text-[#CBD5E1]",
                )}
                aria-hidden="true"
              />
            </button>
          ))}
          {rating > 0 ? (
            <span className="ml-2 text-xs font-medium text-[#64748B]">
              {rating}/5
            </span>
          ) : null}
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="review-comment"
          className="text-sm font-medium text-[#0F172A]"
        >
          Your review
        </label>
        <textarea
          id="review-comment"
          rows={4}
          maxLength={1000}
          value={comment}
          onChange={(event) => {
            setComment(event.target.value);
            if (error) setError(null);
          }}
          placeholder="Share your experience with the item and the seller…"
          className="w-full resize-y rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-3 text-sm leading-relaxed text-[#0F172A] transition-colors placeholder:text-[#94A3B8] focus:border-[#16A34A] focus:ring-2 focus:ring-[#16A34A]/20 focus:outline-none"
        />
        <div className="flex items-center justify-between text-xs text-[#94A3B8]">
          <span>{error ? <span className="font-medium text-red-600">{error}</span> : "Max 1000 characters"}</span>
          <span className="tabular-nums">{comment.length}/1000</span>
        </div>
      </div>

      <Button type="submit" disabled={isSubmitting} className="gap-2">
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Submitting…
          </>
        ) : (
          <>
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Submit Review
          </>
        )}
      </Button>
    </form>
  );
}

function buildReceipt(order: OrderDetail): string {
  const line = "=".repeat(48);
  const dash = "-".repeat(48);
  const lines = [
    "BECHEDAW.COM — ORDER RECEIPT",
    line,
    `Order ID:        ${order.orderId}`,
    `Placed on:       ${formatDate(order.createdAt)}`,
    `Order status:    ${order.status}`,
    `Payment status:  ${order.paymentStatus}`,
    "",
    "ITEM",
    dash,
    `Title:           ${order.listingTitle}`,
    `Condition:       ${order.condition ?? "—"}`,
    `Item price:      ${formatPrice(order.itemPrice)}`,
    `Delivery fee:    ${order.deliveryFee > 0 ? formatPrice(order.deliveryFee) : "Free"}`,
    `Total:           ${formatPrice(order.totalAmount)}`,
    "",
    "SELLER",
    dash,
    `Name:            ${order.sellerName}`,
    ...(order.sellerBusinessName
      ? [`Business:        ${order.sellerBusinessName}`]
      : []),
    "",
    "SHIPPING",
    dash,
    `Recipient:       ${order.buyerName || "—"}`,
    `Phone:           ${order.buyerPhone || "—"}`,
    `Address:         ${order.shippingAddress || "—"}`,
    ...(order.deliveryNote ? [`Note:            ${order.deliveryNote}`] : []),
    "",
    "PAYMENT",
    dash,
    ...(order.payment
      ? [
          `Transaction ID:  ${order.payment.transactionId || "—"}`,
          `Method:          ${order.payment.method || "—"}`,
          `Status:          ${order.payment.status || "—"}`,
          `Amount:          ${formatPrice(order.payment.amount)}`,
          `Paid at:         ${order.payment.paidAt ? formatDate(order.payment.paidAt) : "—"}`,
        ]
      : ["No payment record was found for this order."]),
    "",
    line,
    `Receipt generated on ${formatDate(new Date().toISOString())}`,
    "Thank you for using BecheDaw.com — Old Things, New Homes.",
  ];
  return lines.join("\n");
}

/** Downloads a plain-text receipt for the order. */
export function DownloadReceiptButton({ order }: { order: OrderDetail }) {
  const handleDownload = () => {
    try {
      const blob = new Blob([buildReceipt(order)], {
        type: "text/plain;charset=utf-8",
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `BecheDaw-Receipt-${order.orderId.slice(-8)}.txt`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch {
      toast.error("Could not download the receipt. Please try again.");
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      onClick={handleDownload}
      className="w-full gap-2"
    >
      <Download className="h-4 w-4" aria-hidden="true" />
      Download Receipt
    </Button>
  );
}
