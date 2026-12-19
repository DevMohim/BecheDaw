"use client";

import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  Eye,
  Inbox,
  Loader2,
  Package,
  Search,
  TriangleAlert,
  UserRound,
  X,
} from "lucide-react";

import { cn } from "@/lib/utils";
import type {
  AdminTransaction,
  AdminTransactionsSummary,
} from "@/lib/apiActions/payment/payment.action";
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

export interface AdminTransactionFilters {
  q: string;
  status: string;
  method: string;
}

type BadgeVariant = "default" | "pending" | "muted" | "destructive" | "outline";

const STATUS_TABS: { value: string; label: string }[] = [
  { value: "", label: "All" },
  { value: "paid", label: "Paid" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
];

const METHOD_OPTIONS: { value: string; label: string }[] = [
  { value: "", label: "All methods" },
  { value: "stripe", label: "Stripe" },
  { value: "sslcommerz", label: "SSLCommerz" },
];

const PAYMENT_STATUS_META: Record<
  string,
  { label: string; variant: BadgeVariant }
> = {
  pending: { label: "Pending", variant: "pending" },
  paid: { label: "Paid", variant: "default" },
  failed: { label: "Failed", variant: "destructive" },
  refunded: { label: "Refunded", variant: "muted" },
};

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

function getMethodLabel(method: string) {
  const normalized = method.trim().toLowerCase();
  if (normalized === "stripe") return "Stripe";
  if (normalized === "sslcommerz") return "SSLCommerz";
  if (!normalized) return "Unknown";
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

function formatPrice(value: number) {
  const safe = Number.isFinite(value) ? Math.max(0, value) : 0;
  return `৳${safe.toLocaleString("en-US")}`;
}

function formatDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatDateTime(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function buildUrl(
  pathname: string,
  filters: AdminTransactionFilters,
  page: number,
) {
  const params = new URLSearchParams();
  const trimmedQuery = filters.q.trim();
  if (trimmedQuery) params.set("q", trimmedQuery);
  if (filters.status) params.set("status", filters.status);
  if (filters.method) params.set("method", filters.method);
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
  kind: "payment" | "order";
  value: string;
}) {
  const key = value.trim().toLowerCase();
  const meta = (kind === "payment"
    ? PAYMENT_STATUS_META[key]
    : ORDER_STATUS_META[key]) ?? {
    label: value || "—",
    variant: "outline" as BadgeVariant,
  };

  return <Badge variant={meta.variant}>{meta.label}</Badge>;
}

function ListingThumb({ src, alt }: { src: string | null; alt: string }) {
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

function DetailItem({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <p className="text-[10px] font-semibold tracking-wide text-[#94A3B8] uppercase">
        {label}
      </p>
      <div className="mt-0.5 text-sm leading-relaxed break-words text-[#0F172A]">
        {children}
      </div>
    </div>
  );
}

function DetailSection({
  icon: Icon,
  title,
  action,
  children,
}: {
  icon: typeof UserRound;
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-xl border border-[#E2E8F0] p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#16A34A]/10 text-[#16A34A]">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
          <h3 className="font-heading text-sm font-bold text-[#0F172A]">
            {title}
          </h3>
        </div>
        {action}
      </div>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function TransactionDetail({ transaction }: { transaction: AdminTransaction }) {
  return (
    <div className="space-y-4 p-5">
      <div className="flex flex-wrap items-center gap-1.5">
        <StatusBadge kind="payment" value={transaction.status} />
        <Badge variant="outline">{getMethodLabel(transaction.method)}</Badge>
        <span className="ml-auto text-xs text-[#64748B]">
          {formatDate(transaction.createdAt)}
        </span>
      </div>

      <section className="rounded-xl border border-[#E2E8F0] p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold tracking-wide text-[#94A3B8] uppercase">
              Transaction Amount
            </p>
            <p className="mt-1 font-heading text-2xl font-extrabold text-[#0F172A] tabular-nums">
              {formatPrice(transaction.amount)}
            </p>
          </div>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#16A34A]/10 text-[#16A34A]">
            <CreditCard className="h-5 w-5" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-4 grid gap-3 border-t border-[#E2E8F0] pt-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <DetailItem label="Transaction ID">
              <span className="font-mono text-xs break-all text-[#334155]">
                {transaction.transactionId || "—"}
              </span>
            </DetailItem>
          </div>
          <DetailItem label="Payment Record ID">
            <span className="font-mono text-xs break-all text-[#64748B]">
              {transaction.paymentId || "—"}
            </span>
          </DetailItem>
          <DetailItem label="Method">
            {getMethodLabel(transaction.method)}
          </DetailItem>
          <DetailItem label="Gateway Status">
            <span className="capitalize">{transaction.gatewayStatus || "—"}</span>
          </DetailItem>
          <DetailItem label="Gateway Payment Intent">
            <span className="font-mono text-xs break-all text-[#64748B]">
              {transaction.gatewayIntent || "—"}
            </span>
          </DetailItem>
        </div>
      </section>

      <DetailSection
        icon={Package}
        title="Linked Order"
        action={
          transaction.orderFound ? (
            <Button
              asChild
              variant="outline"
              size="sm"
              className="h-8 gap-1.5 px-2.5 text-xs"
            >
              <Link
                href={`/dashboard/admin/orders?q=${encodeURIComponent(transaction.orderId)}`}
              >
                <Eye className="h-3.5 w-3.5" />
                View Order
              </Link>
            </Button>
          ) : undefined
        }
      >
        {transaction.orderFound ? (
          <>
            <div className="flex items-start gap-3">
              <ListingThumb
                src={transaction.listingImage}
                alt={transaction.listingTitle}
              />
              <div className="min-w-0 flex-1">
                <p className="font-heading text-sm leading-snug font-bold text-[#0F172A]">
                  {transaction.listingTitle}
                </p>
                <p className="mt-0.5 font-mono text-[11px] break-all text-[#64748B]">
                  #{transaction.orderId}
                </p>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              {transaction.orderStatus ? (
                <StatusBadge
                  kind="order"
                  value={transaction.orderStatus}
                />
              ) : null}
              {transaction.orderPaymentStatus ? (
                <StatusBadge
                  kind="payment"
                  value={transaction.orderPaymentStatus}
                />
              ) : null}
            </div>

            <div className="mt-4 grid gap-3 border-t border-[#E2E8F0] pt-3 sm:grid-cols-2">
              <DetailItem label="Order Total">
                <span className="font-semibold tabular-nums">
                  {formatPrice(transaction.orderTotalAmount)}
                </span>
              </DetailItem>
              <DetailItem label="Seller">
                {transaction.sellerBusinessName ||
                  transaction.sellerName ||
                  "—"}
              </DetailItem>
              {transaction.sellerBusinessName &&
              transaction.sellerName &&
              transaction.sellerBusinessName !== transaction.sellerName ? (
                <DetailItem label="Seller Contact">
                  {transaction.sellerName}
                </DetailItem>
              ) : null}
              <DetailItem label="Seller Email">
                <span className="break-all">
                  {transaction.sellerEmail || "—"}
                </span>
              </DetailItem>
            </div>
          </>
        ) : (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-800">
            <TriangleAlert
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p>
                No order is linked to this payment record. It may belong to an
                abandoned checkout or an order that was removed.
              </p>
              {transaction.orderId ? (
                <p className="mt-1 font-mono text-[11px] break-all">
                  Order ID: {transaction.orderId}
                </p>
              ) : null}
            </div>
          </div>
        )}
      </DetailSection>

      <DetailSection icon={UserRound} title="Buyer">
        <div className="grid gap-3 sm:grid-cols-2">
          <DetailItem label="Name">{transaction.buyerName || "—"}</DetailItem>
          <DetailItem label="Phone">
            <span className="tabular-nums">{transaction.buyerPhone || "—"}</span>
          </DetailItem>
          <div className="sm:col-span-2">
            <DetailItem label="Email">
              <span className="break-all">
                {transaction.buyerEmail || "—"}
              </span>
            </DetailItem>
          </div>
        </div>
      </DetailSection>

      <DetailSection icon={Clock} title="Timeline">
        <div className="grid gap-3 sm:grid-cols-2">
          <DetailItem label="Created At">
            {formatDateTime(transaction.createdAt)}
          </DetailItem>
          <DetailItem label="Last Updated">
            {formatDateTime(transaction.updatedAt)}
          </DetailItem>
          <DetailItem label="Paid At">
            {transaction.paidAt
              ? formatDateTime(transaction.paidAt)
              : "Not paid yet"}
          </DetailItem>
        </div>
      </DetailSection>
    </div>
  );
}

export default function AdminTransactionsBrowser({
  transactions,
  summary,
  total,
  page,
  limit,
  totalPages,
  initialFilters,
}: {
  transactions: AdminTransaction[];
  summary: AdminTransactionsSummary;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  initialFilters: AdminTransactionFilters;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isNavigating, startNavigation] = useTransition();

  const [query, setQuery] = useState(initialFilters.q);
  const [prevInitialQuery, setPrevInitialQuery] = useState(initialFilters.q);
  const requestedQueryRef = useRef(initialFilters.q);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  if (initialFilters.q !== prevInitialQuery) {
    setPrevInitialQuery(initialFilters.q);
    setQuery(initialFilters.q);
  }

  const navigate = (next: AdminTransactionFilters, nextPage: number) => {
    requestedQueryRef.current = next.q.trim();
    startNavigation(() => {
      router.replace(buildUrl(pathname, next, nextPage), { scroll: false });
    });
  };

  useEffect(() => {
    requestedQueryRef.current = initialFilters.q;
  }, [initialFilters.q]);

  // Debounce search input into the URL query string.
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed === initialFilters.q) return;
    if (trimmed === requestedQueryRef.current) return;

    const timer = setTimeout(() => {
      requestedQueryRef.current = trimmed;
      startNavigation(() => {
        router.replace(
          buildUrl(pathname, { ...initialFilters, q: trimmed }, 1),
          { scroll: false },
        );
      });
    }, 300);

    return () => clearTimeout(timer);
  }, [query, initialFilters, pathname, router]);

  const currentFilters: AdminTransactionFilters = {
    q: query.trim(),
    status: initialFilters.status,
    method: initialFilters.method,
  };

  const hasActiveFilters =
    query.trim().length > 0 ||
    initialFilters.status !== "" ||
    initialFilters.method !== "";

  const clearFilters = () => {
    requestedQueryRef.current = "";
    setQuery("");
    navigate({ q: "", status: "", method: "" }, 1);
  };

  const selectStatus = (nextStatus: string) => {
    if (nextStatus === initialFilters.status && page === 1) return;
    navigate({ ...currentFilters, status: nextStatus }, 1);
  };

  const selectMethod = (nextMethod: string) => {
    if (nextMethod === initialFilters.method && page === 1) return;
    navigate({ ...currentFilters, method: nextMethod }, 1);
  };

  const statusCounts: Record<string, number> = {
    "": summary.totalTransactions,
    paid: summary.paidTransactions,
    pending: summary.pendingTransactions,
    failed: summary.failedTransactions,
    refunded: summary.refundedTransactions,
  };

  const selected = selectedId
    ? (transactions.find(
        (transaction) => transaction.paymentId === selectedId,
      ) ?? null)
    : null;

  const showingStart =
    total === 0 ? 0 : Math.min(Math.max(1, total), (page - 1) * limit + 1);
  const showingEnd = Math.min(page * limit, total);
  const pageItems = totalPages > 1 ? getPageItems(page, totalPages) : [];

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
                placeholder="Search transaction ID, order ID, buyer, or listing…"
                aria-label="Search transactions"
                className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-white pr-3 pl-9 text-sm text-[#0F172A] outline-none transition-colors placeholder:text-[#94A3B8] focus:border-[#16A34A] focus:ring-2 focus:ring-[#16A34A]/20"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="transaction-method-filter" className="sr-only">
                Filter by payment method
              </label>
              <select
                id="transaction-method-filter"
                value={initialFilters.method}
                onChange={(event) => selectMethod(event.target.value)}
                className="h-10 rounded-xl border border-[#E2E8F0] bg-white px-3 text-sm font-medium text-[#0F172A] outline-none transition-colors focus:border-[#16A34A] focus:ring-2 focus:ring-[#16A34A]/20"
              >
                {METHOD_OPTIONS.map((option) => (
                  <option key={option.value || "all"} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {hasActiveFilters ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-10 px-3"
                  onClick={clearFilters}
                >
                  <X className="h-4 w-4" />
                  Clear
                </Button>
              ) : null}
            </div>
          </div>

          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filter transactions by status"
          >
            {STATUS_TABS.map((tab) => {
              const active = initialFilters.status === tab.value;
              return (
                <button
                  key={tab.value || "all"}
                  type="button"
                  onClick={() => selectStatus(tab.value)}
                  aria-pressed={active}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A]/40 focus-visible:ring-offset-2",
                    active
                      ? "border-[#16A34A] bg-[#16A34A] text-white shadow-sm"
                      : "border-[#E2E8F0] bg-white text-[#475569] hover:border-[#16A34A]/40 hover:text-[#0F172A]",
                  )}
                >
                  {tab.label}
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[10px] leading-none tabular-nums",
                      active
                        ? "bg-white/20 text-white"
                        : "bg-[#F1F5F9] text-[#64748B]",
                    )}
                  >
                    {statusCounts[tab.value] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
            <p>
              Showing{" "}
              <span className="font-semibold text-[#0F172A]">{total}</span>{" "}
              matching{" "}
              {total === 1 ? "transaction" : "transactions"} of{" "}
              <span className="font-semibold text-[#0F172A]">
                {summary.totalTransactions}
              </span>{" "}
              total
            </p>
            {isNavigating ? (
              <span className="inline-flex items-center gap-1 text-[#16A34A]">
                <Loader2 className="h-3 w-3 animate-spin" />
                Updating…
              </span>
            ) : null}
          </div>
        </div>

        {transactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F1F5F9] text-[#64748B]">
              <Inbox className="h-7 w-7" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-heading text-base font-bold text-[#0F172A]">
              {summary.totalTransactions === 0
                ? "No transactions yet"
                : "No transactions match your filters"}
            </h2>
            <p className="mt-1 max-w-sm text-sm text-[#64748B]">
              {summary.totalTransactions === 0
                ? "Payment attempts will appear here once buyers start checking out."
                : "Try a different search term or clear your filters to see all transactions."}
            </p>
            {hasActiveFilters && summary.totalTransactions > 0 ? (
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
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full min-w-[980px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] tracking-wide text-[#64748B] uppercase">
                    <th className="px-4 py-3 font-semibold">Transaction</th>
                    <th className="px-4 py-3 font-semibold">Order</th>
                    <th className="px-4 py-3 font-semibold">Buyer</th>
                    <th className="px-4 py-3 font-semibold">Amount</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Date</th>
                    <th className="px-4 py-3 text-right font-semibold">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {transactions.map((transaction) => (
                    <tr
                      key={transaction.paymentId}
                      className={cn(
                        "align-middle transition-colors hover:bg-[#F8FAFC]/70",
                        isNavigating && "opacity-60",
                      )}
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#16A34A]">
                            <CreditCard
                              className="h-4 w-4"
                              aria-hidden="true"
                            />
                          </span>
                          <div className="min-w-0 max-w-44">
                            <p
                              className="truncate font-mono text-xs font-semibold text-[#0F172A]"
                              title={transaction.transactionId}
                            >
                              {transaction.transactionId || "—"}
                            </p>
                            <p className="mt-0.5 text-[11px] text-[#64748B]">
                              {getMethodLabel(transaction.method)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        {transaction.orderFound ? (
                          <div className="min-w-0 max-w-48">
                            <p
                              className="truncate text-sm font-semibold text-[#0F172A]"
                              title={transaction.listingTitle}
                            >
                              {transaction.listingTitle}
                            </p>
                            <p
                              className="mt-0.5 max-w-36 truncate font-mono text-[11px] text-[#64748B]"
                              title={`#${transaction.orderId}`}
                            >
                              #{transaction.orderId || "—"}
                            </p>
                            {transaction.orderStatus ? (
                              <div className="mt-1">
                                <StatusBadge
                                  kind="order"
                                  value={transaction.orderStatus}
                                />
                              </div>
                            ) : null}
                          </div>
                        ) : (
                          <div className="min-w-0 max-w-44">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F1F5F9] px-2.5 py-1 text-[11px] font-semibold text-[#64748B]">
                              <TriangleAlert
                                className="h-3 w-3"
                                aria-hidden="true"
                              />
                              Order unavailable
                            </span>
                            <p
                              className="mt-1 max-w-36 truncate font-mono text-[11px] text-[#94A3B8]"
                              title={
                                transaction.orderId
                                  ? `#${transaction.orderId}`
                                  : undefined
                              }
                            >
                              {transaction.orderId
                                ? `#${transaction.orderId}`
                                : "—"}
                            </p>
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <p
                          className="max-w-36 truncate text-sm font-medium text-[#0F172A]"
                          title={transaction.buyerName}
                        >
                          {transaction.buyerName || "—"}
                        </p>
                        {transaction.buyerEmail ? (
                          <p
                            className="mt-0.5 max-w-40 truncate text-xs text-[#64748B]"
                            title={transaction.buyerEmail}
                          >
                            {transaction.buyerEmail}
                          </p>
                        ) : null}
                        {transaction.buyerPhone ? (
                          <p className="mt-0.5 text-xs text-[#94A3B8] tabular-nums">
                            {transaction.buyerPhone}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <p className="font-heading text-sm font-bold text-[#0F172A] tabular-nums">
                          {formatPrice(transaction.amount)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge
                          kind="payment"
                          value={transaction.status}
                        />
                      </td>
                      <td className="px-4 py-3.5 text-xs whitespace-nowrap text-[#64748B]">
                        <p>{formatDate(transaction.createdAt)}</p>
                        {transaction.paidAt ? (
                          <p className="mt-0.5 text-[11px] text-[#94A3B8]">
                            Paid {formatDate(transaction.paidAt)}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-8 gap-1.5 px-2.5 text-xs"
                          onClick={() => setSelectedId(transaction.paymentId)}
                          aria-label={`View details for transaction ${transaction.transactionId || transaction.paymentId}`}
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile / tablet cards */}
            <div className="space-y-3 p-4 lg:hidden">
              {transactions.map((transaction) => (
                <div
                  key={transaction.paymentId}
                  className={cn(
                    "rounded-xl border border-[#E2E8F0] bg-white p-4 transition-opacity",
                    isNavigating && "opacity-60",
                  )}
                >
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#16A34A]">
                      <CreditCard className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 font-heading text-sm leading-snug font-semibold text-[#0F172A]">
                        {transaction.orderFound
                          ? transaction.listingTitle
                          : "Order unavailable"}
                      </p>
                      <p
                        className="mt-0.5 max-w-full truncate font-mono text-[11px] text-[#64748B]"
                        title={transaction.transactionId}
                      >
                        {transaction.transactionId || "—"}
                      </p>
                    </div>
                    <p className="shrink-0 font-heading text-sm font-bold text-[#0F172A] tabular-nums">
                      {formatPrice(transaction.amount)}
                    </p>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    <StatusBadge
                      kind="payment"
                      value={transaction.status}
                    />
                    <Badge variant="outline">
                      {getMethodLabel(transaction.method)}
                    </Badge>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs">
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold tracking-wide text-[#94A3B8] uppercase">
                        Buyer
                      </p>
                      <p className="mt-0.5 truncate font-medium text-[#0F172A]">
                        {transaction.buyerName || "—"}
                      </p>
                      {transaction.buyerEmail ? (
                        <p className="mt-0.5 truncate text-[#64748B]">
                          {transaction.buyerEmail}
                        </p>
                      ) : null}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold tracking-wide text-[#94A3B8] uppercase">
                        Date
                      </p>
                      <p className="mt-0.5 font-medium text-[#0F172A]">
                        {formatDate(transaction.createdAt)}
                      </p>
                      {transaction.paidAt ? (
                        <p className="mt-0.5 text-[#64748B]">
                          Paid {formatDate(transaction.paidAt)}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-3">
                    <span
                      className="min-w-0 truncate font-mono text-[11px] text-[#94A3B8]"
                      title={transaction.orderId}
                    >
                      {transaction.orderFound
                        ? `Order #${transaction.orderId}`
                        : "No linked order"}
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-8 shrink-0 gap-1.5 px-2.5 text-xs"
                      onClick={() => setSelectedId(transaction.paymentId)}
                      aria-label={`View details for transaction ${transaction.transactionId || transaction.paymentId}`}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View details
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Pagination */}
        {transactions.length > 0 ? (
          <div className="flex flex-col gap-3 border-t border-[#E2E8F0] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <p className="text-xs text-[#64748B]">
              Showing{" "}
              <span className="font-semibold text-[#0F172A] tabular-nums">
                {showingStart}–{showingEnd}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-[#0F172A] tabular-nums">
                {total}
              </span>{" "}
              {total === 1 ? "transaction" : "transactions"}
            </p>

            {totalPages > 1 ? (
              <nav
                className="flex items-center gap-1"
                aria-label="Transactions pagination"
              >
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  disabled={page <= 1 || isNavigating}
                  onClick={() => navigate(currentFilters, page - 1)}
                  aria-label="Previous page"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                {pageItems.map((item, index) =>
                  item === "ellipsis" ? (
                    <span
                      key={`ellipsis-${index}`}
                      className="px-1 text-xs text-[#94A3B8]"
                      aria-hidden="true"
                    >
                      …
                    </span>
                  ) : (
                    <button
                      key={item}
                      type="button"
                      disabled={isNavigating}
                      onClick={() => {
                        if (item !== page) navigate(currentFilters, item);
                      }}
                      aria-current={item === page ? "page" : undefined}
                      aria-label={`Page ${item}`}
                      className={cn(
                        "h-8 min-w-8 rounded-xl border px-2 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A]/40 focus-visible:ring-offset-2 disabled:opacity-60",
                        item === page
                          ? "border-[#16A34A] bg-[#16A34A] text-white shadow-sm"
                          : "border-[#E2E8F0] bg-white text-[#475569] hover:border-[#16A34A]/40 hover:text-[#0F172A]",
                      )}
                    >
                      {item}
                    </button>
                  ),
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  disabled={page >= totalPages || isNavigating}
                  onClick={() => navigate(currentFilters, page + 1)}
                  aria-label="Next page"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </nav>
            ) : null}
          </div>
        ) : null}
      </Card>

      {/* Transaction detail sheet */}
      <Sheet
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null);
        }}
      >
        <SheetContent className="w-full gap-0 overflow-y-auto p-0 sm:max-w-lg">
          {selected ? (
            <>
              <SheetHeader className="border-b border-[#E2E8F0] pr-14">
                <SheetTitle className="font-heading text-lg font-bold text-[#0F172A]">
                  Transaction Details
                </SheetTitle>
                <SheetDescription className="font-mono text-xs break-all text-[#64748B]">
                  {selected.transactionId || `#${selected.paymentId}`}
                </SheetDescription>
              </SheetHeader>
              <TransactionDetail transaction={selected} />
            </>
          ) : null}
        </SheetContent>
      </Sheet>
    </>
  );
}
