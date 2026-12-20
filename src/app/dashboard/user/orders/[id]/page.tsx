import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  CreditCard,
  MapPin,
  Package,
  Star,
  TriangleAlert,
  Truck,
  XCircle,
} from "lucide-react";

import { auth } from "@/lib/auth";
import { getOrderById } from "@/lib/apiActions/order/order.action";
import {
  DownloadReceiptButton,
  MarkDeliveredButton,
  ReviewForm,
} from "@/components/dashboard/OrderActions";
import { RetryButton } from "@/components/shared/RetryButton";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = { title: "Order Details" };

type Props = {
  params: Promise<{ id: string }>;
};

type BadgeVariant = "default" | "pending" | "muted" | "destructive" | "outline";

const ORDER_STATUS_META: Record<string, { label: string; variant: BadgeVariant }> = {
  pending: { label: "Pending", variant: "pending" },
  confirmed: { label: "Confirmed", variant: "default" },
  shipped: { label: "Shipped", variant: "outline" },
  delivered: { label: "Delivered", variant: "default" },
  cancelled: { label: "Cancelled", variant: "destructive" },
  refunded: { label: "Refunded", variant: "muted" },
};

const PAYMENT_STATUS_META: Record<string, { label: string; variant: BadgeVariant }> = {
  unpaid: { label: "Unpaid", variant: "pending" },
  paid: { label: "Paid", variant: "default" },
  failed: { label: "Failed", variant: "destructive" },
  refunded: { label: "Refunded", variant: "muted" },
};

const CONDITION_LABELS: Record<string, string> = {
  new: "New",
  "like-new": "Like new",
  used: "Used",
  refurbished: "Refurbished",
};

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

const formatDateTime = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
};

function Stars({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          className={
            value <= rating
              ? "h-4 w-4 fill-[#F59E0B] text-[#F59E0B]"
              : "h-4 w-4 text-[#E2E8F0]"
          }
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

export default async function OrderDetailPage({ params }: Props) {
  const { id } = await params;
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user) {
    redirect("/login");
  }

  const sessionUser = session.user as typeof session.user & {
    role?: string | null;
  };
  const isSellerViewing = sessionUser.role === "seller";
  const backHref = isSellerViewing
    ? "/dashboard/seller/purchases"
    : "/dashboard/user/orders";

  const result = await getOrderById(id);

  if (!result.success) {
    if (result.code === "UNAUTHORIZED") redirect("/login");
    if (result.code === "NOT_FOUND" || result.code === "INVALID_ID") {
      notFound();
    }

    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="flex flex-col items-center px-6 py-14 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-600">
              <TriangleAlert className="h-7 w-7" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-heading text-lg font-bold text-[#0F172A]">
              Couldn&apos;t load this order
            </h2>
            <p className="mt-1 max-w-md text-sm leading-relaxed text-[#64748B]">
              {result.message}
            </p>
            <RetryButton className="mt-5" />
          </CardContent>
        </Card>
      </div>
    );
  }

  const order = result.order;
  const isBuyer = String(sessionUser.id) === order.buyerId;
  const orderStatus = ORDER_STATUS_META[order.status] ?? {
    label: order.status,
    variant: "outline" as BadgeVariant,
  };
  const paymentStatus = PAYMENT_STATUS_META[order.paymentStatus] ?? {
    label: order.paymentStatus,
    variant: "outline" as BadgeVariant,
  };

  const isCancelled =
    order.status === "cancelled" || order.status === "refunded";

  const timelineSteps = [
    {
      key: "placed",
      label: "Order Placed",
      description: `Placed on ${formatDate(order.createdAt)}`,
      done: true,
    },
    {
      key: "confirmed",
      label: "Payment Confirmed",
      description:
        order.status === "pending"
          ? "Waiting for payment confirmation"
          : "Payment verified and order confirmed",
      done: ["confirmed", "shipped", "delivered"].includes(order.status),
    },
    {
      key: "shipped",
      label: "Shipped",
      description: ["shipped", "delivered"].includes(order.status)
        ? "Seller has handed the item to delivery"
        : "Waiting for the seller to ship",
      done: ["shipped", "delivered"].includes(order.status),
    },
    {
      key: "delivered",
      label: "Delivered",
      description:
        order.status === "delivered"
          ? `Delivered on ${formatDate(order.updatedAt)}`
          : "Buyer confirms delivery once the item arrives",
      done: order.status === "delivered",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] transition-colors hover:text-[#16A34A]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            {isSellerViewing ? "Back to my purchases" : "Back to my orders"}
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <h1 className="font-heading text-2xl font-bold tracking-tight text-[#0F172A]">
              Order Details
            </h1>
            <Badge variant={orderStatus.variant}>{orderStatus.label}</Badge>
            <Badge variant={paymentStatus.variant}>{paymentStatus.label}</Badge>
          </div>
          <p className="mt-1 font-mono text-xs break-all text-[#64748B]">
            #{order.orderId}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main column */}
        <div className="space-y-6 lg:col-span-2">
          {/* Item card */}
          <Card>
            <CardContent className="pt-5">
              <div className="flex items-start gap-4">
                {order.listingImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={order.listingImage}
                    alt={order.listingTitle}
                    className="h-20 w-20 shrink-0 rounded-xl border border-[#E2E8F0] object-cover"
                  />
                ) : (
                  <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#94A3B8]">
                    <Package className="h-8 w-8" aria-hidden="true" />
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-heading text-base leading-snug font-bold text-[#0F172A]">
                    {order.listingTitle}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#64748B]">
                    {order.condition ? (
                      <span>
                        Condition:{" "}
                        <span className="font-medium text-[#0F172A]">
                          {CONDITION_LABELS[order.condition] ?? order.condition}
                        </span>
                      </span>
                    ) : null}
                    <span>
                      Category:{" "}
                      <span className="font-medium text-[#0F172A]">
                        {order.categoryName}
                      </span>
                    </span>
                  </div>
                  <p className="mt-2 font-heading text-xl font-extrabold text-[#16A34A] tabular-nums">
                    {formatPrice(order.totalAmount)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Timeline */}
          <Card>
            <CardContent className="pt-5">
              <h2 className="font-heading text-base font-bold text-[#0F172A]">
                Order Timeline
              </h2>
              {isCancelled ? (
                <div className="mt-4 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">
                      This order was {order.status === "refunded" ? "refunded" : "cancelled"}.
                    </p>
                    <p className="mt-0.5 text-xs text-red-600">
                      Last updated {formatDate(order.updatedAt)}.
                    </p>
                  </div>
                </div>
              ) : (
                <ol className="mt-4 space-y-0">
                  {timelineSteps.map((step, index) => {
                    const isLast = index === timelineSteps.length - 1;
                    return (
                      <li key={step.key} className="flex gap-3.5">
                        <div className="flex flex-col items-center">
                          <span
                            className={
                              step.done
                                ? "flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#16A34A]/10 text-[#16A34A]"
                                : "flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F1F5F9] text-[#94A3B8]"
                            }
                          >
                            {step.done ? (
                              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                            ) : (
                              <Circle className="h-4 w-4" aria-hidden="true" />
                            )}
                          </span>
                          {!isLast ? (
                            <span
                              className={
                                step.done
                                  ? "my-1 w-px flex-1 bg-[#16A34A]/40"
                                  : "my-1 w-px flex-1 bg-[#E2E8F0]"
                              }
                              aria-hidden="true"
                            />
                          ) : null}
                        </div>
                        <div className={isLast ? "pb-1" : "pb-6"}>
                          <p
                            className={
                              step.done
                                ? "text-sm font-semibold text-[#0F172A]"
                                : "text-sm font-semibold text-[#64748B]"
                            }
                          >
                            {step.label}
                          </p>
                          <p className="mt-0.5 text-xs text-[#64748B]">
                            {step.description}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}

              {isBuyer && order.status === "shipped" ? (
                <div className="mt-4 flex flex-col gap-2 rounded-xl border border-[#16A34A]/25 bg-[#16A34A]/5 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-2.5">
                    <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" aria-hidden="true" />
                    <p className="text-sm text-[#334155]">
                      Received your item? Confirm delivery to unlock reviews.
                    </p>
                  </div>
                  <MarkDeliveredButton orderId={order.orderId} />
                </div>
              ) : null}
            </CardContent>
          </Card>

          {/* Review section */}
          {order.status === "delivered" ? (
            <Card>
              <CardContent className="pt-5">
                <h2 className="font-heading text-base font-bold text-[#0F172A]">
                  {order.review ? "Your Review" : "Leave a Review"}
                </h2>

                {order.review ? (
                  <div className="mt-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Stars rating={order.review.rating} />
                      <span className="text-xs text-[#64748B]">
                        {formatDate(order.review.createdAt)}
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-[#334155]">
                      {order.review.comment}
                    </p>
                  </div>
                ) : isBuyer ? (
                  <>
                    <p className="mt-1 text-sm text-[#64748B]">
                      Share your experience with the item and the seller.
                    </p>
                    <div className="mt-4">
                      <ReviewForm orderId={order.orderId} />
                    </div>
                  </>
                ) : (
                  <p className="mt-2 text-sm text-[#64748B]">
                    The buyer has not reviewed this order yet.
                  </p>
                )}
              </CardContent>
            </Card>
          ) : null}
        </div>

        {/* Side column */}
        <div className="space-y-6">
          {/* Payment summary */}
          <Card>
            <CardContent className="pt-5">
              <h2 className="font-heading text-base font-bold text-[#0F172A]">
                Payment Summary
              </h2>
              <dl className="mt-3 space-y-2.5 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#64748B]">Item Price</dt>
                  <dd className="font-medium text-[#0F172A] tabular-nums">
                    {formatPrice(order.itemPrice)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#64748B]">Delivery Fee</dt>
                  <dd className="font-medium text-[#0F172A] tabular-nums">
                    {order.deliveryFee > 0 ? formatPrice(order.deliveryFee) : "Free"}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-t border-[#E2E8F0] pt-2.5">
                  <dt className="font-heading text-sm font-semibold text-[#0F172A]">
                    Total
                  </dt>
                  <dd className="font-heading text-base font-bold text-[#16A34A] tabular-nums">
                    {formatPrice(order.totalAmount)}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          {/* Payment info */}
          <Card>
            <CardContent className="pt-5">
              <h2 className="flex items-center gap-2 font-heading text-base font-bold text-[#0F172A]">
                <CreditCard className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
                Payment Information
              </h2>
              {order.payment ? (
                <dl className="mt-3 space-y-3 text-sm">
                  <div>
                    <dt className="text-[11px] font-semibold tracking-wide text-[#94A3B8] uppercase">
                      Transaction ID
                    </dt>
                    <dd className="mt-0.5 font-mono text-xs break-all text-[#0F172A]">
                      {order.payment.transactionId || "—"}
                    </dd>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <dt className="text-[11px] font-semibold tracking-wide text-[#94A3B8] uppercase">
                        Method
                      </dt>
                      <dd className="mt-0.5 font-medium text-[#0F172A]">
                        {order.payment.method || "—"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] font-semibold tracking-wide text-[#94A3B8] uppercase">
                        Status
                      </dt>
                      <dd className="mt-0.5 font-medium text-[#0F172A]">
                        {order.payment.status || "—"}
                      </dd>
                    </div>
                  </div>
                  <div>
                    <dt className="text-[11px] font-semibold tracking-wide text-[#94A3B8] uppercase">
                      Paid at
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#0F172A]">
                      {order.payment.paidAt
                        ? formatDateTime(order.payment.paidAt)
                        : "—"}
                    </dd>
                  </div>
                </dl>
              ) : (
                <p className="mt-2 text-sm text-[#64748B]">
                  No payment record found for this order yet.
                </p>
              )}
            </CardContent>
          </Card>

          {/* Shipping details */}
          <Card>
            <CardContent className="pt-5">
              <h2 className="flex items-center gap-2 font-heading text-base font-bold text-[#0F172A]">
                <MapPin className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
                Shipping Details
              </h2>
              <dl className="mt-3 space-y-3 text-sm">
                <div>
                  <dt className="text-[11px] font-semibold tracking-wide text-[#94A3B8] uppercase">
                    Recipient
                  </dt>
                  <dd className="mt-0.5 font-medium text-[#0F172A]">
                    {order.buyerName || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold tracking-wide text-[#94A3B8] uppercase">
                    Phone
                  </dt>
                  <dd className="mt-0.5 font-medium text-[#0F172A]">
                    {order.buyerPhone || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold tracking-wide text-[#94A3B8] uppercase">
                    Address
                  </dt>
                  <dd className="mt-0.5 leading-relaxed text-[#334155]">
                    {order.shippingAddress || "—"}
                  </dd>
                </div>
                {order.deliveryNote ? (
                  <div>
                    <dt className="text-[11px] font-semibold tracking-wide text-[#94A3B8] uppercase">
                      Delivery note
                    </dt>
                    <dd className="mt-0.5 leading-relaxed text-[#334155]">
                      {order.deliveryNote}
                    </dd>
                  </div>
                ) : null}
                <div className="border-t border-[#E2E8F0] pt-3">
                  <dt className="text-[11px] font-semibold tracking-wide text-[#94A3B8] uppercase">
                    Seller
                  </dt>
                  <dd className="mt-0.5 font-medium text-[#0F172A]">
                    {order.sellerName}
                    {order.sellerBusinessName ? (
                      <span className="block text-xs font-normal text-[#64748B]">
                        {order.sellerBusinessName}
                      </span>
                    ) : null}
                  </dd>
                </div>
              </dl>
              <div className="mt-4">
                <DownloadReceiptButton order={order} />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
