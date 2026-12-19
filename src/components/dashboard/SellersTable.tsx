"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Ban,
  CalendarDays,
  Check,
  Eye,
  Inbox,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  Search,
  Store,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { handleApiAuthError } from "@/lib/apiActions/clientAuthError";
import {
  updateSellerBan,
  updateSellerStatus,
  type Seller,
  type SellerMeta,
  type SellerStatus,
} from "@/lib/apiActions/user/user.action";
import UserAvatar from "@/components/shared/UserAvatar";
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

type StatusFilter = "all" | SellerStatus | "banned";
type ActionType = "approve" | "reject" | "ban" | "unban";

interface ConfirmTarget {
  seller: Seller;
  action: "reject" | "ban" | "unban";
}

const FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "approved", label: "Approved" },
  { value: "pending", label: "Pending" },
  { value: "rejected", label: "Rejected" },
  { value: "banned", label: "Banned" },
];

const STATUS_META: Record<
  SellerStatus,
  { label: string; variant: "default" | "pending" | "muted" | "destructive" }
> = {
  approved: { label: "Approved", variant: "default" },
  pending: { label: "Pending", variant: "pending" },
  rejected: { label: "Rejected", variant: "destructive" },
};

function getStatusBadge(seller: Seller) {
  if (seller.isBanned) {
    return { label: "Banned", variant: "destructive" as const };
  }
  return (
    STATUS_META[seller.sellerStatus ?? "pending"] ?? {
      label: "Unknown",
      variant: "muted" as const,
    }
  );
}

function formatDate(value?: string | Date | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function StatusBadge({ seller }: { seller: Seller }) {
  const { label, variant } = getStatusBadge(seller);
  return <Badge variant={variant}>{label}</Badge>;
}

function SellerActions({
  seller,
  size = "sm",
  isPending,
  activeAction,
  onAction,
  onRequest,
}: {
  seller: Seller;
  size?: "sm" | "default";
  isPending: boolean;
  activeAction: { id: string; action: ActionType } | null;
  onAction: (seller: Seller, action: ActionType) => void;
  onRequest: (seller: Seller, action: "reject" | "ban" | "unban") => void;
}) {
  const status = seller.sellerStatus ?? "pending";
  const isActing = (action: ActionType) =>
    isPending &&
    activeAction?.id === seller._id &&
    activeAction.action === action;

  const actionClass =
    size === "sm"
      ? "h-7 gap-1 rounded-lg px-2 text-[11px] [&_svg]:h-3 [&_svg]:w-3"
      : undefined;

  return (
    <div className="flex flex-wrap items-center gap-1 sm:flex-nowrap sm:gap-1.5">
      {status !== "approved" && (
        <Button
          type="button"
          size={size}
          className={actionClass}
          disabled={isPending}
          onClick={() => onAction(seller, "approve")}
        >
          <Check className="h-3.5 w-3.5" />
          {isActing("approve") ? "Approving…" : "Approve"}
        </Button>
      )}
      {status === "pending" && (
        <Button
          type="button"
          size={size}
          variant="destructive"
          className={actionClass}
          disabled={isPending}
          onClick={() => onRequest(seller, "reject")}
        >
          <X className="h-3.5 w-3.5" />
          Reject
        </Button>
      )}
      <Button
        type="button"
        size={size}
        variant={seller.isBanned ? "outline" : "destructive"}
        className={actionClass}
        disabled={isPending}
        onClick={() =>
          seller.isBanned ? onAction(seller, "unban") : onRequest(seller, "ban")
        }
      >
        {seller.isBanned ? (
          <RotateCcw className="h-3.5 w-3.5" />
        ) : (
          <Ban className="h-3.5 w-3.5" />
        )}
        {seller.isBanned ? (isActing("unban") ? "Unbanning…" : "Unban") : "Ban"}
      </Button>
    </div>
  );
}

function buildFilterUrl(pathname: string, query: string, status: StatusFilter) {
  const params = new URLSearchParams();
  const trimmed = query.trim();
  if (trimmed) params.set("q", trimmed);
  if (status !== "all") params.set("status", status);
  const qs = params.toString();
  return qs ? `${pathname}?${qs}` : pathname;
}

export default function SellersTable({
  sellers,
  meta,
  initialQuery,
  initialStatus,
}: {
  sellers: Seller[];
  meta: SellerMeta;
  initialQuery: string;
  initialStatus: StatusFilter;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [query, setQuery] = useState(initialQuery);
  const [prevInitialQuery, setPrevInitialQuery] = useState(initialQuery);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(initialStatus);
  const [prevInitialStatus, setPrevInitialStatus] =
    useState<StatusFilter>(initialStatus);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<ConfirmTarget | null>(
    null,
  );
  const [activeAction, setActiveAction] = useState<{
    id: string;
    action: ActionType;
  } | null>(null);
  const [overrides, setOverrides] = useState<
    Record<string, Partial<Pick<Seller, "sellerStatus" | "isBanned">>>
  >({});

  if (initialQuery !== prevInitialQuery) {
    setPrevInitialQuery(initialQuery);
    setQuery(initialQuery);
  }
  if (initialStatus !== prevInitialStatus) {
    setPrevInitialStatus(initialStatus);
    setStatusFilter(initialStatus);
  }

  const navigate = (nextQuery: string, nextStatus: StatusFilter) => {
    startTransition(() => {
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
      startTransition(() => {
        router.replace(buildFilterUrl(pathname, trimmed, statusFilter), {
          scroll: false,
        });
      });
    }, 300);

    return () => clearTimeout(timer);
  }, [query, initialQuery, statusFilter, pathname, router]);

  const displaySellers = useMemo(
    () =>
      sellers.map((seller) =>
        overrides[seller._id]
          ? { ...seller, ...overrides[seller._id] }
          : seller,
      ),
    [sellers, overrides],
  );

  const counts: Record<StatusFilter, number> = {
    all: meta.total,
    approved: meta.approved,
    pending: meta.pending,
    rejected: meta.rejected,
    banned: meta.banned,
  };

  const selected = useMemo(
    () => displaySellers.find((seller) => seller._id === selectedId) ?? null,
    [displaySellers, selectedId],
  );

  const hasActiveFilters = query.trim().length > 0 || statusFilter !== "all";

  const selectStatusFilter = (nextStatus: StatusFilter) => {
    setStatusFilter(nextStatus);
    navigate(query, nextStatus);
  };

  const clearFilters = () => {
    setQuery("");
    setStatusFilter("all");
    navigate("", "all");
  };

  const runAction = (seller: Seller, action: ActionType) => {
    setConfirmTarget(null);
    setActiveAction({ id: seller._id, action });
    startTransition(async () => {
      try {
        const result =
          action === "approve"
            ? await updateSellerStatus(seller._id, "approved")
            : action === "reject"
              ? await updateSellerStatus(seller._id, "rejected")
              : await updateSellerBan(seller._id, action === "ban");

        if (result.success) {
          const nextState: Partial<Pick<Seller, "sellerStatus" | "isBanned">> =
            action === "approve"
              ? { sellerStatus: "approved" }
              : action === "reject"
                ? { sellerStatus: "rejected" }
                : { isBanned: action === "ban" };
          setOverrides((prev) => ({
            ...prev,
            [seller._id]: { ...prev[seller._id], ...nextState },
          }));
          toast.success(result.message);
          router.refresh();
        } else if (!(await handleApiAuthError(result))) {
          toast.error("Action failed", { description: result.message });
        }
      } finally {
        setActiveAction(null);
      }
    });
  };

  const requestAction = (
    seller: Seller,
    action: "reject" | "ban" | "unban",
  ) => {
    setConfirmTarget({ seller, action });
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
                placeholder="Search name, email, or business…"
                aria-label="Search sellers"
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
              {meta.total === 1 ? "seller" : "sellers"}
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
        {displaySellers.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F1F5F9] text-[#64748B]">
              <Inbox className="h-7 w-7" />
            </span>
            <h2 className="mt-4 font-heading text-base font-bold text-[#0F172A]">
              {meta.total === 0
                ? "No sellers yet"
                : "No sellers match your filters"}
            </h2>
            <p className="mt-1 max-w-sm text-sm text-[#64748B]">
              {meta.total === 0
                ? "Seller applications will appear here once users apply to sell on BecheDaw."
                : "Try a different search term or clear your filters to see all sellers."}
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
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-220 text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] tracking-wide text-[#64748B] uppercase">
                    <th className="px-5 py-3 font-semibold">Seller</th>
                    <th className="px-5 py-3 font-semibold">Business</th>
                    <th className="px-5 py-3 font-semibold">Contact</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold">Joined</th>
                    <th className="px-5 py-3 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {displaySellers.map((seller) => (
                    <tr
                      key={seller._id}
                      className="align-top transition-colors hover:bg-[#F8FAFC]/70"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <UserAvatar
                            name={seller.name}
                            image={seller.image ?? seller.profileImage}
                          />
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-[#0F172A]">
                              {seller.name}
                            </p>
                            <p className="truncate text-xs text-[#64748B]">
                              {seller.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="max-w-55 px-5 py-4">
                        <p className="truncate font-medium text-[#0F172A]">
                          {seller.businessName || "—"}
                        </p>
                        <p className="line-clamp-2 text-xs text-[#64748B]">
                          {seller.businessDescription || "No description"}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-xs text-[#475569]">
                        <p className="whitespace-nowrap">
                          {seller.phone || "—"}
                        </p>
                        <p className="mt-0.5 max-w-40 truncate text-[#64748B]">
                          {seller.address || "—"}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge seller={seller} />
                      </td>
                      <td className="px-5 py-4 text-xs whitespace-nowrap text-[#475569]">
                        {formatDate(seller.createdAt)}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-nowrap items-center justify-end gap-1.5 whitespace-nowrap">
                          <SellerActions
                            seller={seller}
                            isPending={isPending}
                            activeAction={activeAction}
                            onAction={runAction}
                            onRequest={requestAction}
                          />
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            className="h-7 w-7 rounded-lg p-0"
                            title="View details"
                            aria-label={`View details for ${seller.name}`}
                            onClick={() => setSelectedId(seller._id)}
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <ul className="divide-y divide-[#E2E8F0] md:hidden">
              {displaySellers.map((seller) => (
                <li key={seller._id} className="p-4">
                  <div className="flex items-start gap-3">
                    <UserAvatar
                      name={seller.name}
                      image={seller.image ?? seller.profileImage}
                      className="h-10 w-10"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#0F172A]">
                            {seller.name}
                          </p>
                          <p className="truncate text-xs text-[#64748B]">
                            {seller.email}
                          </p>
                        </div>
                        <StatusBadge seller={seller} />
                      </div>
                      <div className="mt-2 space-y-1 text-xs text-[#475569]">
                        <p className="flex items-center gap-1.5">
                          <Store className="h-3.5 w-3.5 shrink-0 text-[#64748B]" />
                          <span className="truncate">
                            {seller.businessName || "No business name"}
                          </span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Phone className="h-3.5 w-3.5 shrink-0 text-[#64748B]" />
                          <span>{seller.phone || "No phone"}</span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <CalendarDays className="h-3.5 w-3.5 shrink-0 text-[#64748B]" />
                          <span>Joined {formatDate(seller.createdAt)}</span>
                        </p>
                      </div>
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <SellerActions
                          seller={seller}
                          isPending={isPending}
                          activeAction={activeAction}
                          onAction={runAction}
                          onRequest={requestAction}
                        />
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          className="h-7 gap-1 rounded-lg px-2 text-[11px] [&_svg]:h-3 [&_svg]:w-3"
                          onClick={() => setSelectedId(seller._id)}
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </Button>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>

      {/* Details sheet */}
      <Sheet
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null);
        }}
      >
        <SheetContent className="w-full max-w-md gap-0 overflow-y-auto">
          {selected && (
            <>
              <SheetHeader className="border-b border-[#E2E8F0] pr-14">
                <div className="flex items-center gap-3">
                  <UserAvatar
                    name={selected.name}
                    image={selected.image ?? selected.profileImage}
                    className="h-12 w-12 text-sm"
                  />
                  <div className="min-w-0">
                    <SheetTitle className="truncate">
                      {selected.name}
                    </SheetTitle>
                    <SheetDescription className="truncate">
                      {selected.email}
                    </SheetDescription>
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <StatusBadge seller={selected} />
                  {selected.isBanned && (
                    <Badge variant="destructive">Account banned</Badge>
                  )}
                </div>
              </SheetHeader>

              <div className="space-y-5 p-5">
                <section>
                  <h3 className="text-[11px] font-semibold tracking-wide text-[#64748B] uppercase">
                    Business
                  </h3>
                  <div className="mt-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                    <p className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
                      <Store className="h-4 w-4 shrink-0 text-[#16A34A]" />
                      {selected.businessName || "No business name"}
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                      {selected.businessDescription ||
                        "No business description provided."}
                    </p>
                  </div>
                </section>

                <section>
                  <h3 className="text-[11px] font-semibold tracking-wide text-[#64748B] uppercase">
                    Contact
                  </h3>
                  <dl className="mt-2 space-y-2.5 text-sm">
                    <div className="flex items-start gap-2.5">
                      <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#64748B]" />
                      <div className="min-w-0">
                        <dt className="text-xs text-[#64748B]">Email</dt>
                        <dd className="break-all text-[#0F172A]">
                          {selected.email || "—"}
                        </dd>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#64748B]" />
                      <div className="min-w-0">
                        <dt className="text-xs text-[#64748B]">Phone</dt>
                        <dd className="text-[#0F172A]">
                          {selected.phone || "—"}
                        </dd>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#64748B]" />
                      <div className="min-w-0">
                        <dt className="text-xs text-[#64748B]">Address</dt>
                        <dd className="text-[#0F172A]">
                          {selected.address || "—"}
                        </dd>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-[#64748B]" />
                      <div className="min-w-0">
                        <dt className="text-xs text-[#64748B]">Joined</dt>
                        <dd className="text-[#0F172A]">
                          {formatDate(selected.createdAt)}
                        </dd>
                      </div>
                    </div>
                  </dl>
                </section>

                <section className="border-t border-[#E2E8F0] pt-4">
                  <h3 className="text-[11px] font-semibold tracking-wide text-[#64748B] uppercase">
                    Actions
                  </h3>
                  <div className="mt-2">
                    <SellerActions
                      seller={selected}
                      size="default"
                      isPending={isPending}
                      activeAction={activeAction}
                      onAction={runAction}
                      onRequest={requestAction}
                    />
                  </div>
                </section>
              </div>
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
          aria-labelledby="seller-confirm-title"
        >
          <button
            type="button"
            aria-label="Cancel"
            className="absolute inset-0 cursor-default bg-slate-900/40 backdrop-blur-[2px]"
            onClick={() => !isPending && setConfirmTarget(null)}
          />
          <div className="relative w-full max-w-sm rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-lg">
            <span
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-xl",
                confirmTarget.action === "unban"
                  ? "bg-[#16A34A]/10 text-[#16A34A]"
                  : "bg-red-100 text-red-600",
              )}
            >
              {confirmTarget.action === "unban" ? (
                <RotateCcw className="h-5 w-5" />
              ) : confirmTarget.action === "ban" ? (
                <Ban className="h-5 w-5" />
              ) : (
                <X className="h-5 w-5" />
              )}
            </span>
            <h2
              id="seller-confirm-title"
              className="mt-3 font-heading text-base font-bold text-[#0F172A]"
            >
              {confirmTarget.action === "reject"
                ? "Reject seller application?"
                : confirmTarget.action === "ban"
                  ? `Ban ${confirmTarget.seller.name}?`
                  : `Unban ${confirmTarget.seller.name}?`}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
              {confirmTarget.action === "reject"
                ? `${confirmTarget.seller.name} will not be able to sign in or create listings until approved again.`
                : confirmTarget.action === "ban"
                  ? "Banned sellers cannot sign in or use the marketplace. You can unban them at any time."
                  : "This seller will be able to sign in again if their application is approved."}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                onClick={() => setConfirmTarget(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant={
                  confirmTarget.action === "unban" ? "default" : "destructive"
                }
                disabled={isPending}
                onClick={() =>
                  runAction(confirmTarget.seller, confirmTarget.action)
                }
              >
                {isPending
                  ? "Please wait…"
                  : confirmTarget.action === "reject"
                    ? "Reject seller"
                    : confirmTarget.action === "ban"
                      ? "Ban seller"
                      : "Unban seller"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
