"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleCheckBig,
  Clock,
  Inbox,
  ListPlus,
  Loader2,
  MoreHorizontal,
  Package,
  ShoppingBag,
  Truck,
  Wallet,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { handleApiAuthError } from "@/lib/apiActions/clientAuthError";
import {
  updateSellerOrderStatus,
  type SellerOrderUpdateStatus,
  type SellerSale,
  type SellerSalesSummary,
} from "@/lib/apiActions/order/order.action";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SellerSalesSkeleton } from "./SellerSalesSkeleton";

type BadgeVariant = "default" | "pending" | "muted" | "destructive" | "outline";

const STATUS_TABS: { value: string; label: string }[] = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

const ORDER_STATUS_META: Record<
  string,
  { label: string; variant: BadgeVariant }
> = {
  pending: { label: "Pending", variant: "pending" },
  confirmed: { label: "Confirmed", variant: "default" },
  shipped: { label: "Shipped", variant: "outline" },
  delivered: { label: "Delivered", variant: "default" },
  cancelled: { label: "Cancelled", variant: "destructive" },
  refunded: { label: "Refunded", variant: "muted" },
};

const PAYMENT_STATUS_META: Record<
  string,
  { label: string; variant: BadgeVariant }
> = {
  unpaid: { label: "Unpaid", variant: "pending" },
  paid: { label: "Paid", variant: "default" },
  failed: { label: "Failed", variant: "destructive" },
  refunded: { label: "Refunded", variant: "muted" },
};

const SUCCESS_MESSAGES: Record<SellerOrderUpdateStatus, string> = {
  confirmed: "Order confirmed",
  shipped: "Order marked as shipped",
  cancelled: "Order cancelled",
};

function formatPrice(value: number) {
  const safe = Number.isFinite(value) ? Math.max(0, value) : 0;
  return `৳${safe.toLocaleString("en-US")}`;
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

function buildUrl(pathname: string, status: string, page: number) {
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (page > 1) params.set("page", String(page));
  const qs = params.toString();
  return qs ? `${pathname}?${qs}` : pathname;
}

function getPageItems(current: number, total: number) {
  const pages = new Set<number>([1, total]);
  for (let p = current - 1; p <= current + 1; p += 1) {
    if (p >= 1 && p <= total) pages.add(p);
  }
  const sorted = Array.from(pages).sort((a, b) => a - b);
  const items: (number | "ellipsis")[] = [];
  sorted.forEach((page, index) => {
    if (index > 0 && page - sorted[index - 1] > 1) items.push("ellipsis");
    items.push(page);
  });
  return items;
}

function getAllowedActions(status: string): SellerOrderUpdateStatus[] {
  if (status === "pending") return ["confirmed", "cancelled"];
  if (status === "confirmed") return ["shipped"];
  return [];
}

function StatusBadge({
  kind,
  value,
}: {
  kind: "order" | "payment";
  value: string;
}) {
  const meta = (kind === "order"
    ? ORDER_STATUS_META[value]
    : PAYMENT_STATUS_META[value]) ?? {
    label: value || "—",
    variant: "outline" as BadgeVariant,
  };

  return <Badge variant={meta.variant}>{meta.label}</Badge>;
}

function SaleThumb({ src, alt }: { src: string | null; alt: string }) {
  const [failed, setFailed] = useState(false);
  const [prevSrc, setPrevSrc] = useState(src);

  if (src !== prevSrc) {
    setPrevSrc(src);
    setFailed(false);
  }

  if (!src || failed) {
    return (
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#94A3B8]">
        <Package className="h-5 w-5" aria-hidden="true" />
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className="h-11 w-11 shrink-0 rounded-xl border border-[#E2E8F0] object-cover"
    />
  );
}

function OrderActions({
  order,
  isBusy,
  busyAction,
  fullWidth = false,
  onUpdate,
  onCancelRequest,
}: {
  order: SellerSale;
  isBusy: boolean;
  busyAction: SellerOrderUpdateStatus | null;
  fullWidth?: boolean;
  onUpdate: (order: SellerSale, status: SellerOrderUpdateStatus) => void;
  onCancelRequest: (order: SellerSale) => void;
}) {
  const actions = getAllowedActions(order.status);

  if (actions.length === 0) {
    return (
      <span
        className={cn(
          "inline-flex items-center justify-center text-xs text-[#94A3B8]",
          fullWidth && "w-full",
        )}
      >
        No actions available
      </span>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isBusy}
          aria-label={`Update status for order ${order.orderId}`}
          className={cn(
            "gap-1.5 px-2.5 text-[11px]",
            fullWidth && "h-10 w-full text-sm",
          )}
        >
          {isBusy ? (
            <Loader2
              className={cn(
                "animate-spin",
                fullWidth ? "h-4 w-4" : "h-3.5 w-3.5",
              )}
              aria-hidden="true"
            />
          ) : fullWidth ? (
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          ) : (
            <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
          )}
          {fullWidth ? "Update Status" : "Actions"}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-48">
        <DropdownMenuLabel className="text-[11px] font-semibold tracking-wide text-[#94A3B8] uppercase">
          {busyAction ? "Updating…" : "Update Order"}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {actions.map((action) => {
          if (action === "confirmed") {
            return (
              <DropdownMenuItem
                key={action}
                onSelect={() => onUpdate(order, "confirmed")}
              >
                <Check className="text-[#16A34A]" aria-hidden="true" />
                Confirm Order
              </DropdownMenuItem>
            );
          }
          if (action === "shipped") {
            return (
              <DropdownMenuItem
                key={action}
                onSelect={() => onUpdate(order, "shipped")}
              >
                <Truck className="text-[#16A34A]" aria-hidden="true" />
                Mark as Shipped
              </DropdownMenuItem>
            );
          }
          return (
            <DropdownMenuItem
              key={action}
              variant="destructive"
              onSelect={() => onCancelRequest(order)}
            >
              <X aria-hidden="true" />
              Cancel Order
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function EmptyState({
  mode,
  onClear,
  onFirstPage,
}: {
  mode: "none" | "filtered" | "page";
  onClear: () => void;
  onFirstPage: () => void;
}) {
  const meta =
    mode === "filtered"
      ? {
          icon: X,
          title: "No sales match your filters",
          description:
            "Try a different status filter, or clear it to see all your sales again.",
        }
      : mode === "page"
        ? {
            icon: ListPlus,
            title: "Nothing on this page",
            description:
              "This page has no sales. Go back to the first page to keep browsing.",
          }
        : {
            icon: Inbox,
            title: "No sales yet",
            description:
              "When buyers order your listings, they'll show up here for you to confirm and ship.",
          };
  const Icon = meta.icon;

  return (
    <Card>
      <CardContent className="flex flex-col items-center px-6 py-14 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#16A34A]/10 text-[#16A34A]">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </span>
        <h2 className="mt-4 font-heading text-lg font-bold text-[#0F172A]">
          {meta.title}
        </h2>
        <p className="mt-1 max-w-md text-sm leading-relaxed text-[#64748B]">
          {meta.description}
        </p>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          {mode === "filtered" ? (
            <Button type="button" variant="outline" onClick={onClear}>
              Clear filters
            </Button>
          ) : null}
          {mode === "page" ? (
            <Button type="button" variant="outline" onClick={onFirstPage}>
              Go to first page
            </Button>
          ) : null}
          {mode === "none" ? (
            <>
              <Button asChild>
                <Link href="/dashboard/seller/listings/create">
                  <ListPlus className="h-4 w-4" aria-hidden="true" />
                  Create Listing
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/dashboard/seller/listings">
                  <Package className="h-4 w-4" aria-hidden="true" />
                  View My Listings
                </Link>
              </Button>
            </>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}

interface SellerSalesBrowserProps {
  orders: SellerSale[];
  summary: SellerSalesSummary;
  total: number;
  page: number;
  totalPages: number;
  limit: number;
  initialFilters: { status: string };
}

export default function SellerSalesBrowser({
  orders,
  summary,
  total,
  page,
  totalPages,
  limit,
  initialFilters,
}: SellerSalesBrowserProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [isRefreshing, startRefresh] = useTransition();
  const [busy, setBusy] = useState<{
    orderId: string;
    status: SellerOrderUpdateStatus;
  } | null>(null);
  const [cancelTarget, setCancelTarget] = useState<SellerSale | null>(null);

  const status = initialFilters.status;

  const navigate = (
    nextStatus: string,
    nextPage: number,
    scrollToTop = false,
  ) => {
    startTransition(() => {
      router.replace(buildUrl(pathname, nextStatus, nextPage), {
        scroll: scrollToTop,
      });
    });
  };

  const refresh = () => {
    startRefresh(() => {
      router.refresh();
    });
  };

  const performUpdate = async (
    order: SellerSale,
    nextStatus: SellerOrderUpdateStatus,
  ) => {
    if (busy) return;

    setBusy({ orderId: order.orderId, status: nextStatus });

    try {
      const result = await updateSellerOrderStatus(order.orderId, nextStatus);

      if (!result.success) {
        if (await handleApiAuthError(result)) return;
        toast.error("Couldn't update order", {
          description: result.message,
        });
        if (result.code === "CONFLICT" || result.code === "NOT_FOUND") {
          setCancelTarget(null);
          refresh();
        }
        return;
      }

      toast.success(SUCCESS_MESSAGES[nextStatus]);
      setCancelTarget(null);
      refresh();
    } finally {
      setBusy(null);
    }
  };

  const handleUpdate = (
    order: SellerSale,
    nextStatus: SellerOrderUpdateStatus,
  ) => {
    if (nextStatus === "cancelled") {
      setCancelTarget(order);
      return;
    }
    void performUpdate(order, nextStatus);
  };

  const clearFilters = () => navigate("", 1);
  const showingStart =
    total === 0 ? 0 : Math.min(Math.max(1, total), (page - 1) * limit + 1);
  const showingEnd = Math.min(page * limit, total);
  const pageItems = totalPages > 1 ? getPageItems(page, totalPages) : [];

  const summaryCards = [
    {
      label: "Total Sales",
      value: summary.totalSales.toLocaleString("en-US"),
      icon: ShoppingBag,
      tone: "bg-[#16A34A]/10 text-[#16A34A]",
    },
    {
      label: "Pending Orders",
      value: summary.pendingOrders.toLocaleString("en-US"),
      icon: Clock,
      tone: "bg-[#F59E0B]/15 text-amber-700",
    },
    {
      label: "Completed Orders",
      value: summary.completedOrders.toLocaleString("en-US"),
      icon: CircleCheckBig,
      tone: "bg-[#16A34A]/10 text-[#16A34A]",
    },
    {
      label: "Revenue",
      value: formatPrice(summary.revenue),
      icon: Wallet,
      tone: "bg-[#16A34A]/10 text-[#16A34A]",
    },
  ];

  return (
    <div className="space-y-4">
      {/* Summary strip */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label}>
              <CardContent className="flex items-center gap-3 p-4">
                <span
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                    card.tone,
                  )}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-[#64748B]">
                    {card.label}
                  </p>
                  <p className="mt-0.5 truncate font-heading text-xl font-bold text-[#0F172A] tabular-nums">
                    {card.value}
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Status pills */}
      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label="Filter sales by order status"
      >
        {STATUS_TABS.map((tab) => {
          const active = status === tab.value;
          return (
            <button
              key={tab.value || "all"}
              type="button"
              aria-pressed={active}
              onClick={() => {
                if (tab.value === status && page === 1) return;
                navigate(tab.value, 1);
              }}
              className={cn(
                "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A]/40 focus-visible:ring-offset-2",
                active
                  ? "border-[#16A34A] bg-[#16A34A] text-white shadow-sm"
                  : "border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#16A34A]/40 hover:text-[#0F172A]",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {isPending || isRefreshing ? (
        <SellerSalesSkeleton rows={Math.min(limit, 5)} />
      ) : orders.length === 0 ? (
        <EmptyState
          mode={
            summary.totalSales === 0 ? "none" : status ? "filtered" : "page"
          }
          onClear={clearFilters}
          onFirstPage={() => navigate(status, 1)}
        />
      ) : (
        <div className="space-y-4">
          {/* Desktop table */}
          <Card className="hidden md:block">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full min-w-245 border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-semibold tracking-wide text-[#64748B] uppercase">
                      <th className="px-3 py-3">Listing</th>
                      <th className="px-3 py-3">Order ID</th>
                      <th className="px-3 py-3">Buyer &amp; Shipping</th>
                      <th className="px-3 py-3">Total Amount</th>
                      <th className="px-3 py-3">Payment</th>
                      <th className="px-3 py-3">Order Status</th>
                      <th className="px-3 py-3">Date</th>
                      <th className="px-3 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {orders.map((order) => {
                      const isRowBusy = busy?.orderId === order.orderId;
                      return (
                        <tr
                          key={order.orderId}
                          className="align-top transition-colors hover:bg-[#F8FAFC]/70"
                        >
                          <td className="px-3 py-3">
                            <div className="flex items-center gap-2.5">
                              <SaleThumb
                                src={order.listingImage}
                                alt={order.listingTitle}
                              />
                              <div className="min-w-0">
                                <p
                                  className="max-w-36 truncate text-sm font-semibold text-[#0F172A]"
                                  title={order.listingTitle}
                                >
                                  {order.listingTitle}
                                </p>
                                <p className="mt-0.5 text-[11px] text-[#64748B] tabular-nums">
                                  {formatPrice(order.itemPrice)} +{" "}
                                  {formatPrice(order.deliveryFee)} delivery
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-3 py-3">
                            <span
                              className="block max-w-24 truncate font-mono text-[11px] font-medium text-[#334155]"
                              title={order.orderId}
                            >
                              {order.orderId ? `#${order.orderId}` : "—"}
                            </span>
                          </td>
                          <td className="px-3 py-3">
                            <div className="max-w-48 space-y-0.5 text-xs">
                              <p
                                className="truncate font-semibold text-[#0F172A]"
                                title={order.buyerName}
                              >
                                {order.buyerName || "—"}
                              </p>
                              {order.buyerPhone ? (
                                <p className="text-[#64748B] tabular-nums">
                                  {order.buyerPhone}
                                </p>
                              ) : null}
                              <p
                                className="truncate text-[#64748B]"
                                title={order.shippingAddress}
                              >
                                {order.shippingAddress || "—"}
                              </p>
                              {order.deliveryNote ? (
                                <p
                                  className="truncate text-[11px] text-[#94A3B8] italic"
                                  title={order.deliveryNote}
                                >
                                  Note: {order.deliveryNote}
                                </p>
                              ) : null}
                            </div>
                          </td>
                          <td className="px-3 py-3">
                            <span className="font-heading text-sm font-bold whitespace-nowrap text-[#0F172A] tabular-nums">
                              {formatPrice(order.totalAmount)}
                            </span>
                          </td>
                          <td className="px-3 py-3">
                            <StatusBadge
                              kind="payment"
                              value={order.paymentStatus}
                            />
                          </td>
                          <td className="px-3 py-3">
                            <StatusBadge kind="order" value={order.status} />
                          </td>
                          <td className="px-3 py-3 text-xs whitespace-nowrap text-[#64748B]">
                            {formatDate(order.createdAt)}
                          </td>
                          <td className="px-3 py-3">
                            <div className="flex justify-end">
                              <OrderActions
                                order={order}
                                isBusy={isRowBusy}
                                busyAction={
                                  isRowBusy ? (busy?.status ?? null) : null
                                }
                                onUpdate={handleUpdate}
                                onCancelRequest={setCancelTarget}
                              />
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Mobile card list */}
          <div className="space-y-3 md:hidden">
            {orders.map((order) => {
              const isRowBusy = busy?.orderId === order.orderId;
              return (
                <Card key={order.orderId}>
                  <CardContent className="space-y-3 p-4">
                    <div className="flex items-start gap-3">
                      <SaleThumb
                        src={order.listingImage}
                        alt={order.listingTitle}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 font-heading text-sm leading-snug font-semibold text-[#0F172A]">
                          {order.listingTitle}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#64748B]">
                          Placed on {formatDate(order.createdAt)}
                        </p>
                      </div>
                      <p className="shrink-0 font-heading text-sm font-bold text-[#0F172A] tabular-nums">
                        {formatPrice(order.totalAmount)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <StatusBadge kind="order" value={order.status} />
                      <StatusBadge kind="payment" value={order.paymentStatus} />
                    </div>

                    <div className="grid grid-cols-2 gap-x-3 gap-y-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs">
                      <div className="col-span-2">
                        <p className="text-[10px] font-semibold tracking-wide text-[#94A3B8] uppercase">
                          Order ID
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] break-all text-[#0F172A]">
                          {order.orderId ? `#${order.orderId}` : "—"}
                        </p>
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold tracking-wide text-[#94A3B8] uppercase">
                          Buyer
                        </p>
                        <p className="mt-0.5 truncate font-medium text-[#0F172A]">
                          {order.buyerName || "—"}
                        </p>
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold tracking-wide text-[#94A3B8] uppercase">
                          Phone
                        </p>
                        <p className="mt-0.5 text-[#0F172A] tabular-nums">
                          {order.buyerPhone || "—"}
                        </p>
                      </div>
                      <div className="col-span-2">
                        <p className="text-[10px] font-semibold tracking-wide text-[#94A3B8] uppercase">
                          Shipping Address
                        </p>
                        <p className="mt-0.5 leading-relaxed text-[#334155]">
                          {order.shippingAddress || "—"}
                        </p>
                      </div>
                      {order.deliveryNote ? (
                        <div className="col-span-2">
                          <p className="text-[10px] font-semibold tracking-wide text-[#94A3B8] uppercase">
                            Delivery Note
                          </p>
                          <p className="mt-0.5 leading-relaxed text-[#334155]">
                            {order.deliveryNote}
                          </p>
                        </div>
                      ) : null}
                    </div>

                    <OrderActions
                      order={order}
                      isBusy={isRowBusy}
                      busyAction={isRowBusy ? (busy?.status ?? null) : null}
                      fullWidth
                      onUpdate={handleUpdate}
                      onCancelRequest={setCancelTarget}
                    />
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Result count + pagination */}
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-xs text-[#64748B]">
              Showing{" "}
              <span className="font-semibold text-[#0F172A]">
                {showingStart}
              </span>
              –
              <span className="font-semibold text-[#0F172A]">{showingEnd}</span>{" "}
              of <span className="font-semibold text-[#0F172A]">{total}</span>{" "}
              {total === 1 ? "sale" : "sales"}
            </p>

            {totalPages > 1 ? (
              <nav
                aria-label="Sales pagination"
                className="flex items-center gap-1"
              >
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-label="Previous page"
                  disabled={page <= 1}
                  onClick={() => navigate(status, page - 1, true)}
                  className="h-8 w-8 px-0"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </Button>

                {pageItems.map((item, index) =>
                  item === "ellipsis" ? (
                    <span
                      key={`ellipsis-${index}`}
                      className="px-1.5 text-xs text-[#94A3B8]"
                      aria-hidden="true"
                    >
                      …
                    </span>
                  ) : (
                    <Button
                      key={item}
                      type="button"
                      variant={item === page ? "default" : "outline"}
                      size="sm"
                      aria-current={item === page ? "page" : undefined}
                      onClick={() => navigate(status, item, true)}
                      className="h-8 min-w-8 px-2 text-xs"
                    >
                      {item}
                    </Button>
                  ),
                )}

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-label="Next page"
                  disabled={page >= totalPages}
                  onClick={() => navigate(status, page + 1, true)}
                  className="h-8 w-8 px-0"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </nav>
            ) : null}
          </div>
        </div>
      )}

      {/* Cancel confirmation dialog */}
      <Dialog
        open={cancelTarget !== null}
        onOpenChange={(open) => {
          if (!open && !busy) setCancelTarget(null);
        }}
      >
        <DialogContent className="max-w-md p-6">
          <DialogHeader>
            <DialogTitle>Cancel this order?</DialogTitle>
            <DialogDescription>
              {cancelTarget
                ? `Order #${cancelTarget.orderId} from ${cancelTarget.buyerName} will be cancelled. This cannot be undone.`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-6">
            <DialogClose asChild>
              <Button type="button" variant="outline" disabled={busy !== null}>
                Keep Order
              </Button>
            </DialogClose>
            <Button
              type="button"
              variant="destructive"
              disabled={busy !== null}
              onClick={() => {
                if (cancelTarget) void performUpdate(cancelTarget, "cancelled");
              }}
              className="gap-2"
            >
              {busy?.status === "cancelled" ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <X className="h-4 w-4" aria-hidden="true" />
              )}
              Cancel Order
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
