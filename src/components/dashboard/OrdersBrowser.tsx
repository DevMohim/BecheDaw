"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Eye,
  Package,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";

import { cn } from "@/lib/utils";
import type { MyOrder } from "@/lib/apiActions.ts/order/order.action";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { OrdersSkeleton } from "./OrdersSkeleton";

type BadgeVariant = "default" | "pending" | "muted" | "destructive" | "outline";

const STATUS_TABS: { value: string; label: string }[] = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "refunded", label: "Refunded" },
];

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

function formatPrice(value: number) {
  return `৳${(Number.isFinite(value) ? Math.max(0, value) : 0).toLocaleString("en-US")}`;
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

function buildUrl(
  pathname: string,
  filters: { status: string; q: string },
  page: number,
) {
  const params = new URLSearchParams();
  if (filters.status) params.set("status", filters.status);
  if (filters.q.trim()) params.set("q", filters.q.trim());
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

function StatusBadge({
  kind,
  value,
}: {
  kind: "order" | "payment";
  value: string;
}) {
  const meta =
    (kind === "order" ? ORDER_STATUS_META[value] : PAYMENT_STATUS_META[value]) ?? {
      label: value || "—",
      variant: "outline" as BadgeVariant,
    };

  return <Badge variant={meta.variant}>{meta.label}</Badge>;
}

function OrderThumb({
  src,
  alt,
  large = false,
}: {
  src: string | null;
  alt: string;
  large?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const [prevSrc, setPrevSrc] = useState(src);

  if (src !== prevSrc) {
    setPrevSrc(src);
    setFailed(false);
  }

  const sizeClass = large ? "h-14 w-14" : "h-11 w-11";

  if (!src || failed) {
    return (
      <span
        className={cn(
          "flex shrink-0 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#94A3B8]",
          sizeClass,
        )}
      >
        <Package
          className={large ? "h-6 w-6" : "h-5 w-5"}
          aria-hidden="true"
        />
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
      className={cn(
        "shrink-0 rounded-xl border border-[#E2E8F0] object-cover",
        sizeClass,
      )}
    />
  );
}

function OrderDetails({ order }: { order: MyOrder }) {
  return (
    <div className="flex-1 space-y-5 overflow-y-auto px-5 pt-5 pb-6">
      <div className="flex items-start gap-3.5">
        <OrderThumb src={order.listingImage} alt={order.listingTitle} large />

        <div className="min-w-0 flex-1 space-y-1">
          <p className="font-heading text-sm leading-snug font-semibold text-[#0F172A]">
            {order.listingTitle}
          </p>
          {order.condition ? (
            <p className="text-xs text-[#64748B]">
              Condition:{" "}
              <span className="font-medium text-[#0F172A]">
                {CONDITION_LABELS[order.condition] ?? order.condition}
              </span>
            </p>
          ) : null}
          <p className="font-heading text-lg font-bold text-[#16A34A] tabular-nums">
            {formatPrice(order.totalAmount)}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <StatusBadge kind="order" value={order.status} />
        <StatusBadge kind="payment" value={order.paymentStatus} />
      </div>

      <section
        aria-labelledby="order-payment-summary-heading"
        className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4"
      >
        <h3
          id="order-payment-summary-heading"
          className="font-heading text-sm font-semibold text-[#0F172A]"
        >
          Payment summary
        </h3>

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
              Total Payable
            </dt>
            <dd className="font-heading text-base font-bold text-[#16A34A] tabular-nums">
              {formatPrice(order.totalAmount)}
            </dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="order-shipping-details-heading" className="space-y-2.5">
        <h3
          id="order-shipping-details-heading"
          className="font-heading text-sm font-semibold text-[#0F172A]"
        >
          Shipping details
        </h3>

        <dl className="space-y-3 rounded-xl border border-[#E2E8F0] p-4 text-sm">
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
        </dl>
      </section>

      <section aria-labelledby="order-info-heading" className="space-y-2.5">
        <h3
          id="order-info-heading"
          className="font-heading text-sm font-semibold text-[#0F172A]"
        >
          Order information
        </h3>

        <dl className="space-y-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-sm">
          <div>
            <dt className="text-[11px] font-semibold tracking-wide text-[#94A3B8] uppercase">
              Order ID
            </dt>
            <dd className="mt-0.5 font-mono text-xs break-all text-[#0F172A]">
              {order.orderId || "—"}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-semibold tracking-wide text-[#94A3B8] uppercase">
              Seller
            </dt>
            <dd className="mt-0.5 font-medium text-[#0F172A]">
              {order.sellerName}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-semibold tracking-wide text-[#94A3B8] uppercase">
              Placed on
            </dt>
            <dd className="mt-0.5 font-medium text-[#0F172A]">
              {formatDate(order.createdAt)}
            </dd>
          </div>
        </dl>
      </section>
    </div>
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
          icon: Search,
          title: "No orders match your filters",
          description:
            "Try a different status or search term, or clear the filters to see all your orders.",
        }
      : mode === "page"
        ? {
            icon: ClipboardList,
            title: "Nothing on this page",
            description:
              "This page has no orders. Go back to the first page to keep browsing.",
          }
        : {
            icon: ShoppingBag,
            title: "No orders yet",
            description:
              "Items you buy will show up here with their delivery and payment status.",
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
          <Button asChild>
            <Link href="/listings">
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              Browse Listings
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

interface OrdersBrowserProps {
  orders: MyOrder[];
  total: number;
  page: number;
  totalPages: number;
  limit: number;
  initialFilters: { status: string; q: string };
}

export default function OrdersBrowser({
  orders,
  total,
  page,
  totalPages,
  limit,
  initialFilters,
}: OrdersBrowserProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState(initialFilters.status);
  const [search, setSearch] = useState(initialFilters.q);
  const [prevInitial, setPrevInitial] = useState(initialFilters);
  const [viewOrder, setViewOrder] = useState<MyOrder | null>(null);

  if (
    initialFilters.status !== prevInitial.status ||
    initialFilters.q !== prevInitial.q
  ) {
    setPrevInitial(initialFilters);
    setStatus(initialFilters.status);
    setSearch(initialFilters.q);
  }

  const navigate = (
    nextStatus: string,
    nextQ: string,
    nextPage: number,
    scrollToTop = false,
  ) => {
    startTransition(() => {
      router.replace(
        buildUrl(pathname, { status: nextStatus, q: nextQ }, nextPage),
        { scroll: scrollToTop },
      );
    });
  };

  // Debounced search into the URL (all filtering happens on the server).
  useEffect(() => {
    const trimmed = search.trim();
    if (trimmed === initialFilters.q.trim()) return;
    const timer = setTimeout(() => {
      navigate(initialFilters.status, trimmed, 1);
    }, 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, initialFilters.q, initialFilters.status]);

  const handleStatusChange = (value: string) => {
    if (value === status && page === 1) return;
    setStatus(value);
    navigate(value, search.trim(), 1);
  };

  const clearSearch = () => {
    if (!search) return;
    setSearch("");
    navigate(status, "", 1);
  };

  const clearFilters = () => {
    setStatus("");
    setSearch("");
    navigate("", "", 1);
  };

  const hasFilters = Boolean(initialFilters.status || initialFilters.q.trim());
  const showingStart =
    total === 0 ? 0 : Math.min(total, (page - 1) * limit + 1);
  const showingEnd = Math.min(page * limit, total);
  const pageItems = totalPages > 1 ? getPageItems(page, totalPages) : [];

  return (
    <>
      <div className="space-y-3">
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filter orders by status"
        >
          {STATUS_TABS.map((tab) => {
            const active = status === tab.value;
            return (
              <button
                key={tab.value || "all"}
                type="button"
                aria-pressed={active}
                onClick={() => handleStatusChange(tab.value)}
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

        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by order ID, item or seller…"
            aria-label="Search orders"
            maxLength={100}
            className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-white pr-10 pl-10 text-sm text-[#0F172A] shadow-sm transition-colors placeholder:text-[#94A3B8] focus:border-[#16A34A] focus:ring-2 focus:ring-[#16A34A]/20 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {search ? (
            <button
              type="button"
              onClick={clearSearch}
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-[#F8FAFC] hover:text-[#0F172A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A]/40"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>

      {isPending ? (
        <OrdersSkeleton rows={Math.min(limit, 5)} />
      ) : orders.length === 0 ? (
        <EmptyState
          mode={hasFilters ? "filtered" : total > 0 ? "page" : "none"}
          onClear={clearFilters}
          onFirstPage={() => navigate(status, search.trim(), 1)}
        />
      ) : (
        <div className="space-y-4">
          {/* Desktop table */}
          <Card className="hidden md:block">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[860px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-semibold tracking-wide text-[#64748B] uppercase">
                      <th className="px-2.5 py-3">Listing</th>
                      <th className="px-2.5 py-3">Order ID</th>
                      <th className="px-2.5 py-3">Seller</th>
                      <th className="px-2.5 py-3">Total Amount</th>
                      <th className="px-2.5 py-3">Order Status</th>
                      <th className="px-2.5 py-3">Payment Status</th>
                      <th className="px-2.5 py-3">Date</th>
                      <th className="px-2.5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {orders.map((order) => (
                      <tr
                        key={order.orderId}
                        className="align-middle transition-colors hover:bg-[#F8FAFC]/70"
                      >
                        <td className="px-2.5 py-3">
                          <div className="flex items-center gap-3">
                            <OrderThumb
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
                              {order.condition ? (
                                <p className="mt-0.5 text-[11px] text-[#64748B]">
                                  {CONDITION_LABELS[order.condition] ??
                                    order.condition}
                                </p>
                              ) : null}
                            </div>
                          </div>
                        </td>
                        <td className="px-2.5 py-3">
                          <span
                            className="block max-w-24 truncate font-mono text-[11px] font-medium text-[#334155]"
                            title={order.orderId}
                          >
                            {order.orderId ? `#${order.orderId}` : "—"}
                          </span>
                        </td>
                        <td className="px-2.5 py-3">
                          <span
                            className="block max-w-24 truncate text-sm text-[#334155]"
                            title={order.sellerName}
                          >
                            {order.sellerName}
                          </span>
                        </td>
                        <td className="px-2.5 py-3">
                          <span className="font-heading text-sm font-bold whitespace-nowrap text-[#0F172A] tabular-nums">
                            {formatPrice(order.totalAmount)}
                          </span>
                        </td>
                        <td className="px-2.5 py-3">
                          <StatusBadge kind="order" value={order.status} />
                        </td>
                        <td className="px-2.5 py-3">
                          <StatusBadge
                            kind="payment"
                            value={order.paymentStatus}
                          />
                        </td>
                        <td className="px-2.5 py-3 text-sm whitespace-nowrap text-[#64748B]">
                          {formatDate(order.createdAt)}
                        </td>
                        <td className="px-2.5 py-3">
                          <div className="flex justify-end">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="gap-1.5 px-2.5 text-[11px]"
                              onClick={() => setViewOrder(order)}
                            >
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              View Details
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Mobile card list */}
          <div className="space-y-3 md:hidden">
            {orders.map((order) => (
              <Card key={order.orderId}>
                <CardContent className="space-y-3 p-4">
                  <div className="flex items-start gap-3">
                    <OrderThumb
                      src={order.listingImage}
                      alt={order.listingTitle}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 font-heading text-sm leading-snug font-semibold text-[#0F172A]">
                        {order.listingTitle}
                      </p>
                      {order.condition ? (
                        <p className="mt-0.5 text-[11px] text-[#64748B]">
                          {CONDITION_LABELS[order.condition] ??
                            order.condition}
                        </p>
                      ) : null}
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
                        Seller
                      </p>
                      <p className="mt-0.5 truncate font-medium text-[#0F172A]">
                        {order.sellerName}
                      </p>
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold tracking-wide text-[#94A3B8] uppercase">
                        Date
                      </p>
                      <p className="mt-0.5 font-medium text-[#0F172A]">
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    className="h-10 w-full gap-2 text-sm"
                    onClick={() => setViewOrder(order)}
                  >
                    <Eye className="h-4 w-4" aria-hidden="true" />
                    View Details
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Result count + pagination */}
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-xs text-[#64748B]">
              Showing{" "}
              <span className="font-semibold text-[#0F172A]">
                {showingStart}
              </span>
              –<span className="font-semibold text-[#0F172A]">{showingEnd}</span>{" "}
              of <span className="font-semibold text-[#0F172A]">{total}</span>{" "}
              {total === 1 ? "order" : "orders"}
            </p>

            {totalPages > 1 ? (
              <nav
                aria-label="Orders pagination"
                className="flex items-center gap-1"
              >
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-label="Previous page"
                  disabled={page <= 1}
                  onClick={() =>
                    navigate(status, search.trim(), page - 1, true)
                  }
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
                      onClick={() =>
                        navigate(status, search.trim(), item, true)
                      }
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
                  onClick={() =>
                    navigate(status, search.trim(), page + 1, true)
                  }
                  className="h-8 w-8 px-0"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </nav>
            ) : null}
          </div>
        </div>
      )}

      {/* Order details sheet */}
      <Sheet
        open={viewOrder !== null}
        onOpenChange={(open) => {
          if (!open) setViewOrder(null);
        }}
      >
        <SheetContent
          className="w-full max-w-md gap-0 p-0 sm:max-w-md"
          closeLabel="Close order details"
        >
          <SheetHeader className="border-b border-[#E2E8F0] px-5 py-4 pr-12">
            <SheetTitle className="font-heading text-base font-bold text-[#0F172A]">
              Order Details
            </SheetTitle>
          </SheetHeader>
          {viewOrder ? <OrderDetails order={viewOrder} /> : null}
        </SheetContent>
      </Sheet>
    </>
  );
}
