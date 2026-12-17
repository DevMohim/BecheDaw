"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Ban,
  CalendarDays,
  Eye,
  Inbox,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  Search,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import {
  promoteUserToSeller,
  updateUserBan,
  type User,
  type UserMeta,
} from "@/lib/apiActions.ts/user/user.action";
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

type StatusFilter = "all" | "active" | "banned";
type ActionType = "ban" | "unban" | "promote";

interface ConfirmTarget {
  user: User;
  action: "ban" | "promote";
}

const FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "banned", label: "Banned" },
];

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

function StatusBadge({ user }: { user: User }) {
  return user.isBanned ? (
    <Badge variant="destructive">Banned</Badge>
  ) : (
    <Badge variant="default">Active</Badge>
  );
}

function UserActions({
  user,
  isPending,
  activeAction,
  onAction,
  onRequest,
}: {
  user: User;
  isPending: boolean;
  activeAction: { id: string; action: ActionType } | null;
  onAction: (user: User, action: ActionType) => void;
  onRequest: (user: User, action: "ban" | "promote") => void;
}) {
  const isActing = (action: ActionType) =>
    isPending && activeAction?.id === user._id && activeAction.action === action;

  const actionClass =
    "h-7 gap-1 rounded-lg px-2 text-[11px] [&_svg]:h-3 [&_svg]:w-3";

  return (
    <div className="flex flex-wrap items-center gap-1 sm:flex-nowrap sm:gap-1.5">
      <Button
        type="button"
        size="sm"
        variant="outline"
        className={actionClass}
        disabled={isPending}
        onClick={() => onRequest(user, "promote")}
      >
        <UserPlus className="h-3.5 w-3.5" />
        Promote
      </Button>
      {user.isBanned ? (
        <Button
          type="button"
          size="sm"
          variant="outline"
          className={actionClass}
          disabled={isPending}
          onClick={() => onAction(user, "unban")}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {isActing("unban") ? "Unbanning…" : "Unban"}
        </Button>
      ) : (
        <Button
          type="button"
          size="sm"
          variant="destructive"
          className={actionClass}
          disabled={isPending}
          onClick={() => onRequest(user, "ban")}
        >
          <Ban className="h-3.5 w-3.5" />
          Ban
        </Button>
      )}
    </div>
  );
}

function buildFilterUrl(
  pathname: string,
  query: string,
  status: StatusFilter,
) {
  const params = new URLSearchParams();
  const trimmed = query.trim();
  if (trimmed) params.set("q", trimmed);
  if (status !== "all") params.set("status", status);
  const qs = params.toString();
  return qs ? `${pathname}?${qs}` : pathname;
}

export default function UsersTable({
  users,
  meta,
  initialQuery,
  initialStatus,
}: {
  users: User[];
  meta: UserMeta;
  initialQuery: string;
  initialStatus: StatusFilter;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [query, setQuery] = useState(initialQuery);
  const [prevInitialQuery, setPrevInitialQuery] = useState(initialQuery);
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>(initialStatus);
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
    Record<string, Partial<Pick<User, "isBanned">>>
  >({});
  const [promotedIds, setPromotedIds] = useState<Set<string>>(new Set());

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

  const displayUsers = useMemo(
    () =>
      users
        .filter((user) => !promotedIds.has(user._id))
        .map((user) =>
          overrides[user._id] ? { ...user, ...overrides[user._id] } : user,
        ),
    [users, overrides, promotedIds],
  );

  const counts: Record<StatusFilter, number> = {
    all: meta.total,
    active: meta.active,
    banned: meta.banned,
  };

  const selected = useMemo(
    () => displayUsers.find((user) => user._id === selectedId) ?? null,
    [displayUsers, selectedId],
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

  const runAction = (user: User, action: ActionType) => {
    setConfirmTarget(null);
    setActiveAction({ id: user._id, action });
    startTransition(async () => {
      try {
        const result =
          action === "promote"
            ? await promoteUserToSeller(user._id)
            : await updateUserBan(user._id, action === "ban");

        if (result.success) {
          if (action === "promote") {
            setPromotedIds((prev) => new Set(prev).add(user._id));
            if (user._id === selectedId) setSelectedId(null);
          } else {
            setOverrides((prev) => ({
              ...prev,
              [user._id]: { ...prev[user._id], isBanned: action === "ban" },
            }));
          }
          toast.success(result.message);
          router.refresh();
        } else {
          toast.error("Action failed", { description: result.message });
        }
      } finally {
        setActiveAction(null);
      }
    });
  };

  const requestAction = (user: User, action: "ban" | "promote") => {
    setConfirmTarget({ user, action });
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
                placeholder="Search name, email, phone, or address…"
                aria-label="Search users"
                className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-white pr-3 pl-9 text-sm text-[#0F172A] outline-none transition-colors placeholder:text-[#94A3B8] focus:border-[#16A34A] focus:ring-2 focus:ring-[#16A34A]/20"
              />
            </div>
            <p className="text-xs text-[#64748B]">
              Showing{" "}
              <span className="font-semibold text-[#0F172A]">
                {meta.filteredTotal}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-[#0F172A]">
                {meta.total}
              </span>{" "}
              {meta.total === 1 ? "user" : "users"}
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
        {displayUsers.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F1F5F9] text-[#64748B]">
              <Inbox className="h-7 w-7" />
            </span>
            <h2 className="mt-4 font-heading text-base font-bold text-[#0F172A]">
              {meta.total === 0
                ? "No users yet"
                : "No users match your filters"}
            </h2>
            <p className="mt-1 max-w-sm text-sm text-[#64748B]">
              {meta.total === 0
                ? "Buyer accounts will appear here once users register on BecheDaw."
                : "Try a different search term or clear your filters to see all users."}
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
              <table className="w-full min-w-[880px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] tracking-wide text-[#64748B] uppercase">
                    <th className="px-5 py-3 font-semibold">User</th>
                    <th className="px-5 py-3 font-semibold">Contact</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold">Joined</th>
                    <th className="px-5 py-3 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {displayUsers.map((user) => (
                    <tr
                      key={user._id}
                      className="align-top transition-colors hover:bg-[#F8FAFC]/70"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <UserAvatar
                            name={user.name}
                            image={user.image ?? user.profileImage}
                          />
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-[#0F172A]">
                              {user.name}
                            </p>
                            <p className="truncate text-xs text-[#64748B]">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-xs text-[#475569]">
                        <p className="whitespace-nowrap">{user.phone || "—"}</p>
                        <p className="mt-0.5 max-w-[220px] truncate text-[#64748B]">
                          {user.address || "—"}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge user={user} />
                      </td>
                      <td className="px-5 py-4 text-xs whitespace-nowrap text-[#475569]">
                        {formatDate(user.createdAt)}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-nowrap items-center justify-end gap-1.5 whitespace-nowrap">
                          <UserActions
                            user={user}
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
                            aria-label={`View details for ${user.name}`}
                            onClick={() => setSelectedId(user._id)}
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
              {displayUsers.map((user) => (
                <li key={user._id} className="p-4">
                  <div className="flex items-start gap-3">
                    <UserAvatar
                      name={user.name}
                      image={user.image ?? user.profileImage}
                      className="h-10 w-10"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#0F172A]">
                            {user.name}
                          </p>
                          <p className="truncate text-xs text-[#64748B]">
                            {user.email}
                          </p>
                        </div>
                        <StatusBadge user={user} />
                      </div>
                      <div className="mt-2 space-y-1 text-xs text-[#475569]">
                        <p className="flex items-center gap-1.5">
                          <Phone className="h-3.5 w-3.5 shrink-0 text-[#64748B]" />
                          <span>{user.phone || "No phone"}</span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#64748B]" />
                          <span className="truncate">
                            {user.address || "No address"}
                          </span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <CalendarDays className="h-3.5 w-3.5 shrink-0 text-[#64748B]" />
                          <span>Joined {formatDate(user.createdAt)}</span>
                        </p>
                      </div>
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <UserActions
                          user={user}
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
                          onClick={() => setSelectedId(user._id)}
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
                  <StatusBadge user={selected} />
                  <Badge variant="muted">Buyer</Badge>
                </div>
              </SheetHeader>

              <div className="space-y-5 p-5">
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
                    <UserActions
                      user={selected}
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
          className="fixed inset-0 z-[60] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="user-confirm-title"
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
                confirmTarget.action === "promote"
                  ? "bg-[#16A34A]/10 text-[#16A34A]"
                  : "bg-red-100 text-red-600",
              )}
            >
              {confirmTarget.action === "promote" ? (
                <UserPlus className="h-5 w-5" />
              ) : (
                <Ban className="h-5 w-5" />
              )}
            </span>
            <h2
              id="user-confirm-title"
              className="mt-3 font-heading text-base font-bold text-[#0F172A]"
            >
              {confirmTarget.action === "ban"
                ? `Ban ${confirmTarget.user.name}?`
                : `Promote ${confirmTarget.user.name} to seller?`}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
              {confirmTarget.action === "ban"
                ? "Banned users cannot sign in or use the marketplace. You can unban them at any time."
                : "They will be moved to Manage Sellers as a pending seller application, where you can approve or reject them."}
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
                  confirmTarget.action === "ban" ? "destructive" : "default"
                }
                disabled={isPending}
                onClick={() =>
                  runAction(confirmTarget.user, confirmTarget.action)
                }
              >
                {isPending
                  ? "Please wait…"
                  : confirmTarget.action === "ban"
                    ? "Ban user"
                    : "Promote to seller"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
