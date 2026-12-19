"use client";

import {
  useEffect,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import {
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  FileText,
  Inbox,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Search,
  Store,
  TriangleAlert,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { handleApiAuthError } from "@/lib/apiActions/clientAuthError";
import {
  reviewSellerApplication,
  type AdminSellerApplication,
  type AdminSellerApplicationsSummary,
  type SellerApplicationStatus,
} from "@/lib/apiActions/sellerApplication/sellerApplication.action";
import { RetryButton } from "@/components/shared/RetryButton";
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

export interface AdminSellerApplicationFilters {
  q: string;
  status: string;
}

type StatusFilter = "" | SellerApplicationStatus;
type BadgeVariant = "default" | "pending" | "muted" | "destructive" | "outline";

interface ConfirmTarget {
  application: AdminSellerApplication;
  action: "approved" | "rejected";
}

const STATUS_TABS: { value: StatusFilter; label: string }[] = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

const STATUS_META: Record<
  SellerApplicationStatus,
  { label: string; variant: BadgeVariant }
> = {
  pending: { label: "Pending", variant: "pending" },
  approved: { label: "Approved", variant: "default" },
  rejected: { label: "Rejected", variant: "destructive" },
};

function formatDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function formatDateTime(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function maskDocument(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "—";
  if (trimmed.length <= 4) return "•".repeat(trimmed.length);
  return `${"•".repeat(Math.min(trimmed.length - 4, 14))}${trimmed.slice(-4)}`;
}

function StatusBadge({ status }: { status: SellerApplicationStatus }) {
  const meta = STATUS_META[status] ?? {
    label: status || "Unknown",
    variant: "outline" as BadgeVariant,
  };
  return <Badge variant={meta.variant}>{meta.label}</Badge>;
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
  children,
}: {
  icon: typeof UserRound;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-xl border border-[#E2E8F0] p-4">
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#16A34A]/10 text-[#16A34A]">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
        <h3 className="font-heading text-sm font-bold text-[#0F172A]">
          {title}
        </h3>
      </div>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function ApplicationDetail({
  application,
}: {
  application: AdminSellerApplication;
}) {
  const [showDocument, setShowDocument] = useState(false);

  return (
    <div className="space-y-4 p-5">
      <div className="flex flex-wrap items-center gap-1.5">
        <StatusBadge status={application.status} />
        <span className="ml-auto text-xs text-[#64748B]">
          Submitted {formatDate(application.submittedAt)}
        </span>
      </div>

      <DetailSection icon={Store} title="Business">
        <p className="font-heading text-base leading-snug font-bold text-[#0F172A]">
          {application.businessName || "—"}
        </p>
        <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-line text-[#475569]">
          {application.businessDescription || "No description provided."}
        </p>
      </DetailSection>

      <DetailSection icon={UserRound} title="Applicant">
        <div className="mb-3 flex items-center gap-3">
          <UserAvatar
            name={application.applicantName}
            image={application.applicantImage}
            className="h-10 w-10"
          />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#0F172A]">
              {application.applicantName}
            </p>
            <p className="truncate text-xs text-[#64748B]">
              {application.applicantEmail || "No email"}
            </p>
          </div>
        </div>
        <div className="grid gap-3 border-t border-[#E2E8F0] pt-3 sm:grid-cols-2">
          <DetailItem label="Phone">
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Phone
                className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]"
                aria-hidden="true"
              />
              {application.applicantPhone || "—"}
            </span>
          </DetailItem>
          <DetailItem label="Email">
            <span className="inline-flex items-center gap-1.5 break-all">
              <Mail
                className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]"
                aria-hidden="true"
              />
              {application.applicantEmail || "—"}
            </span>
          </DetailItem>
          <div className="sm:col-span-2">
            <DetailItem label="Address">
              <span className="inline-flex items-start gap-1.5">
                <MapPin
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#94A3B8]"
                  aria-hidden="true"
                />
                {application.applicantAddress || "—"}
              </span>
            </DetailItem>
          </div>
        </div>
      </DetailSection>

      <DetailSection icon={FileText} title="Verification Document">
        <div className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold tracking-wide text-[#94A3B8] uppercase">
              NID / Document Number
            </p>
            <p className="mt-1 font-mono text-sm break-all text-[#0F172A]">
              {showDocument
                ? application.nidOrDocument || "—"
                : maskDocument(application.nidOrDocument)}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 shrink-0 gap-1.5 px-2.5 text-xs"
            onClick={() => setShowDocument((previous) => !previous)}
            aria-label={
              showDocument
                ? "Hide document number"
                : "Show full document number"
            }
          >
            {showDocument ? (
              <EyeOff className="h-3.5 w-3.5" />
            ) : (
              <Eye className="h-3.5 w-3.5" />
            )}
            {showDocument ? "Hide" : "Reveal"}
          </Button>
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-[#64748B]">
          Sensitive applicant information. Visible to admins only — do not share
          outside the review team.
        </p>
      </DetailSection>

      <DetailSection icon={Clock} title="Review Timeline">
        <div className="grid gap-3 sm:grid-cols-2">
          <DetailItem label="Submitted At">
            {formatDateTime(application.submittedAt)}
          </DetailItem>
          <DetailItem label="Last Updated">
            {formatDateTime(application.updatedAt)}
          </DetailItem>
          <DetailItem label="Reviewed At">
            {formatDateTime(application.reviewedAt)}
          </DetailItem>
          <DetailItem label="Reviewed By">
            {application.reviewedByName || "—"}
            {application.reviewedByEmail ? (
              <p className="mt-0.5 text-xs break-all text-[#64748B]">
                {application.reviewedByEmail}
              </p>
            ) : null}
          </DetailItem>
          {application.status === "rejected" ? (
            <div className="sm:col-span-2">
              <DetailItem label="Reviewer Note">
                {application.reviewNote || "No reason was provided."}
              </DetailItem>
            </div>
          ) : null}
          {application.status === "pending" ? (
            <div className="sm:col-span-2">
              <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-800">
                This application is waiting for review. Approving it promotes
                the applicant to an approved seller account.
              </p>
            </div>
          ) : null}
        </div>
      </DetailSection>
    </div>
  );
}

export default function AdminSellerApplications({
  applications,
  summary,
  total,
  page,
  limit,
  totalPages,
  initialFilters,
  loadError,
}: {
  applications: AdminSellerApplication[];
  summary: AdminSellerApplicationsSummary;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  initialFilters: AdminSellerApplicationFilters;
  loadError?: string | null;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const initialQuery = initialFilters.q;
  const initialStatus = initialFilters.status;

  const [query, setQuery] = useState(initialQuery);
  const [prevInitialQuery, setPrevInitialQuery] = useState(initialQuery);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<ConfirmTarget | null>(
    null,
  );
  const [reviewNote, setReviewNote] = useState("");
  const [activeAction, setActiveAction] = useState<{
    id: string;
    action: "approved" | "rejected";
  } | null>(null);

  if (initialQuery !== prevInitialQuery) {
    setPrevInitialQuery(initialQuery);
    setQuery(initialQuery);
  }

  const buildUrl = (
    nextQuery: string,
    nextStatus: string,
    nextPage: number,
  ) => {
    const params = new URLSearchParams(searchParams.toString());
    const trimmed = nextQuery.trim();

    if (trimmed) params.set("appQ", trimmed);
    else params.delete("appQ");

    if (nextStatus) params.set("appStatus", nextStatus);
    else params.delete("appStatus");

    if (nextPage > 1) params.set("appPage", String(nextPage));
    else params.delete("appPage");

    const qs = params.toString();
    return qs ? `${pathname}?${qs}` : pathname;
  };

  const navigate = (
    nextQuery: string,
    nextStatus: string,
    nextPage: number,
  ) => {
    startTransition(() => {
      router.replace(buildUrl(nextQuery, nextStatus, nextPage), {
        scroll: false,
      });
    });
  };

  // Debounce application search into the URL while preserving user filters.
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed === initialQuery) return;

    const timer = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      if (trimmed) params.set("appQ", trimmed);
      else params.delete("appQ");
      if (initialStatus) params.set("appStatus", initialStatus);
      else params.delete("appStatus");
      params.delete("appPage");
      const qs = params.toString();

      startTransition(() => {
        router.replace(qs ? `${pathname}?${qs}` : pathname, {
          scroll: false,
        });
      });
    }, 300);

    return () => clearTimeout(timer);
  }, [query, initialQuery, initialStatus, pathname, router, searchParams]);

  const statusCounts: Record<StatusFilter, number> = {
    "": summary.total,
    pending: summary.pending,
    approved: summary.approved,
    rejected: summary.rejected,
  };

  const hasActiveFilters = query.trim().length > 0 || initialStatus !== "";

  const selectStatus = (nextStatus: StatusFilter) => {
    if (nextStatus === initialStatus && page === 1) return;
    navigate(query, nextStatus, 1);
  };

  const clearFilters = () => {
    setQuery("");
    navigate("", "", 1);
  };

  const selected = selectedId
    ? (applications.find(
        (application) => application.applicationId === selectedId,
      ) ?? null)
    : null;

  const requestReview = (
    application: AdminSellerApplication,
    action: "approved" | "rejected",
  ) => {
    setReviewNote("");
    setConfirmTarget({ application, action });
  };

  const confirmReview = () => {
    if (!confirmTarget) return;
    const { application, action } = confirmTarget;
    setActiveAction({ id: application.applicationId, action });

    startTransition(async () => {
      try {
        const result = await reviewSellerApplication(
          application.applicationId,
          {
            status: action,
            ...(action === "rejected" ? { reviewNote } : {}),
          },
        );

        if (!result.success) {
          if (await handleApiAuthError(result)) return;
          toast.error("Could not review application", {
            description: result.message,
          });
          return;
        }

        setConfirmTarget(null);
        if (selectedId === application.applicationId) {
          setSelectedId(null);
        }
        toast.success(result.message);
        router.refresh();
      } finally {
        setActiveAction(null);
      }
    });
  };

  const showingStart =
    total === 0 ? 0 : Math.min(Math.max(1, total), (page - 1) * limit + 1);
  const showingEnd = Math.min(page * limit, total);

  return (
    <>
      <Card className="overflow-hidden">
        {/* Header + toolbar */}
        <div className="flex flex-col gap-3 border-b border-[#E2E8F0] p-4 sm:p-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#16A34A]/10 text-[#16A34A]">
              <Store className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-heading text-base font-bold text-[#0F172A]">
                Seller Applications
              </h2>
              <p className="text-xs text-[#64748B]">
                Review users who applied to become sellers.
              </p>
            </div>
          </div>

          {loadError ? null : (
            <>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative w-full sm:max-w-xs">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                  <input
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search applicant, email, or business…"
                    aria-label="Search seller applications"
                    className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-white pr-3 pl-9 text-sm text-[#0F172A] outline-none transition-colors placeholder:text-[#94A3B8] focus:border-[#16A34A] focus:ring-2 focus:ring-[#16A34A]/20"
                  />
                </div>
                {hasActiveFilters ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-9 self-start px-3 text-xs sm:self-auto"
                    onClick={clearFilters}
                  >
                    <X className="h-3.5 w-3.5" />
                    Clear
                  </Button>
                ) : null}
              </div>

              <div
                className="flex flex-wrap items-center gap-2"
                role="group"
                aria-label="Filter seller applications by status"
              >
                {STATUS_TABS.map((tab) => {
                  const active = initialStatus === tab.value;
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
                        {statusCounts[tab.value]}
                      </span>
                    </button>
                  );
                })}
              </div>

              <p className="text-xs text-[#64748B]">
                Showing{" "}
                <span className="font-semibold text-[#0F172A]">{total}</span>{" "}
                {total === 1 ? "application" : "applications"} of{" "}
                <span className="font-semibold text-[#0F172A]">
                  {summary.total}
                </span>{" "}
                total
                {summary.pending > 0 ? (
                  <span className="ml-2 inline-flex items-center gap-1 font-medium text-[#B45309]">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {summary.pending} awaiting review
                  </span>
                ) : null}
              </p>
            </>
          )}
        </div>

        {loadError ? (
          <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-600">
              <TriangleAlert className="h-7 w-7" aria-hidden="true" />
            </span>
            <h3 className="mt-4 font-heading text-base font-bold text-[#0F172A]">
              Couldn&apos;t load seller applications
            </h3>
            <p className="mt-1 max-w-md text-sm text-[#64748B]">{loadError}</p>
            <RetryButton className="mt-4" />
          </div>
        ) : applications.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F1F5F9] text-[#64748B]">
              <Inbox className="h-7 w-7" aria-hidden="true" />
            </span>
            <h3 className="mt-4 font-heading text-base font-bold text-[#0F172A]">
              {summary.total === 0
                ? "No seller applications yet"
                : "No applications match your filters"}
            </h3>
            <p className="mt-1 max-w-sm text-sm text-[#64748B]">
              {summary.total === 0
                ? "When buyers apply from their Become a Seller page, their requests will appear here."
                : "Try a different search term or clear your filters to see all applications."}
            </p>
            {hasActiveFilters ? (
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
            <div
              className={cn(
                "hidden overflow-x-auto transition-opacity lg:block",
                isPending && "opacity-70",
              )}
            >
              <table className="w-full min-w-[920px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] tracking-wide text-[#64748B] uppercase">
                    <th className="px-4 py-3 font-semibold">Applicant</th>
                    <th className="px-4 py-3 font-semibold">Business</th>
                    <th className="px-4 py-3 font-semibold">Submitted</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {applications.map((application) => {
                    const isActing =
                      isPending &&
                      activeAction?.id === application.applicationId;
                    return (
                      <tr
                        key={application.applicationId}
                        className="align-middle transition-colors hover:bg-[#F8FAFC]/70"
                      >
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <UserAvatar
                              name={application.applicantName}
                              image={application.applicantImage}
                              className="h-9 w-9"
                            />
                            <div className="min-w-0 max-w-48">
                              <p
                                className="truncate text-sm font-semibold text-[#0F172A]"
                                title={application.applicantName}
                              >
                                {application.applicantName}
                              </p>
                              <p
                                className="truncate text-xs text-[#64748B]"
                                title={application.applicantEmail}
                              >
                                {application.applicantEmail || "—"}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="min-w-0 max-w-64">
                            <p
                              className="truncate text-sm font-medium text-[#0F172A]"
                              title={application.businessName}
                            >
                              {application.businessName || "—"}
                            </p>
                            <p
                              className="line-clamp-2 text-xs leading-relaxed text-[#64748B]"
                              title={application.businessDescription}
                            >
                              {application.businessDescription || "—"}
                            </p>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-xs whitespace-nowrap text-[#64748B]">
                          {formatDate(application.submittedAt)}
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusBadge status={application.status} />
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex flex-nowrap items-center justify-end gap-1.5 whitespace-nowrap">
                            {application.status === "pending" ? (
                              <>
                                <Button
                                  type="button"
                                  size="sm"
                                  className="h-7 gap-1 rounded-lg px-2 text-[11px] [&_svg]:h-3 [&_svg]:w-3"
                                  disabled={isPending}
                                  onClick={() =>
                                    requestReview(application, "approved")
                                  }
                                >
                                  {isActing &&
                                  activeAction?.action === "approved" ? (
                                    <Loader2 className="animate-spin" />
                                  ) : (
                                    <Check />
                                  )}
                                  Approve
                                </Button>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="destructive"
                                  className="h-7 gap-1 rounded-lg px-2 text-[11px] [&_svg]:h-3 [&_svg]:w-3"
                                  disabled={isPending}
                                  onClick={() =>
                                    requestReview(application, "rejected")
                                  }
                                >
                                  {isActing &&
                                  activeAction?.action === "rejected" ? (
                                    <Loader2 className="animate-spin" />
                                  ) : (
                                    <X />
                                  )}
                                  Reject
                                </Button>
                              </>
                            ) : null}
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              className="h-7 w-7 rounded-lg p-0"
                              title="View application"
                              aria-label={`View application from ${application.applicantName}`}
                              onClick={() =>
                                setSelectedId(application.applicationId)
                              }
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div
              className={cn(
                "space-y-3 p-4 transition-opacity lg:hidden",
                isPending && "opacity-70",
              )}
            >
              {applications.map((application) => {
                const isActing =
                  isPending &&
                  activeAction?.id === application.applicationId;
                return (
                  <div
                    key={application.applicationId}
                    className="rounded-xl border border-[#E2E8F0] bg-white p-4"
                  >
                    <div className="flex items-start gap-3">
                      <UserAvatar
                        name={application.applicantName}
                        image={application.applicantImage}
                        className="h-10 w-10"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-[#0F172A]">
                              {application.applicantName}
                            </p>
                            <p className="truncate text-xs text-[#64748B]">
                              {application.applicantEmail || "—"}
                            </p>
                          </div>
                          <StatusBadge status={application.status} />
                        </div>
                        <p className="mt-2 line-clamp-2 text-sm leading-snug font-medium text-[#0F172A]">
                          {application.businessName || "—"}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-[#64748B]">
                          {application.businessDescription || "—"}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-3">
                      <span className="text-xs text-[#64748B]">
                        Submitted {formatDate(application.submittedAt)}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {application.status === "pending" ? (
                          <>
                            <Button
                              type="button"
                              size="sm"
                              className="h-8 gap-1 px-2.5 text-xs"
                              disabled={isPending}
                              onClick={() =>
                                requestReview(application, "approved")
                              }
                            >
                              {isActing &&
                              activeAction?.action === "approved" ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Check className="h-3.5 w-3.5" />
                              )}
                              Approve
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="destructive"
                              className="h-8 gap-1 px-2.5 text-xs"
                              disabled={isPending}
                              onClick={() =>
                                requestReview(application, "rejected")
                              }
                            >
                              {isActing &&
                              activeAction?.action === "rejected" ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <X className="h-3.5 w-3.5" />
                              )}
                              Reject
                            </Button>
                          </>
                        ) : null}
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="h-8 gap-1.5 px-2.5 text-xs"
                          onClick={() =>
                            setSelectedId(application.applicationId)
                          }
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Pagination */}
        {!loadError && applications.length > 0 && totalPages > 1 ? (
          <div className="flex items-center justify-between gap-3 border-t border-[#E2E8F0] px-4 py-3 sm:px-5">
            <p className="text-xs text-[#64748B]">
              Showing{" "}
              <span className="font-semibold text-[#0F172A] tabular-nums">
                {showingStart}–{showingEnd}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-[#0F172A] tabular-nums">
                {total}
              </span>
            </p>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 gap-1 px-2.5 text-xs"
                disabled={page <= 1 || isPending}
                onClick={() => navigate(query, initialStatus, page - 1)}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Previous
              </Button>
              <span className="text-xs font-medium text-[#64748B] tabular-nums">
                {page} / {totalPages}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 gap-1 px-2.5 text-xs"
                disabled={page >= totalPages || isPending}
                onClick={() => navigate(query, initialStatus, page + 1)}
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        ) : null}
      </Card>

      {/* Application detail sheet */}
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
                  Seller Application
                </SheetTitle>
                <SheetDescription className="truncate text-xs text-[#64748B]">
                  {selected.applicantName} · {selected.businessName}
                </SheetDescription>
              </SheetHeader>
              <ApplicationDetail
                key={selected.applicationId}
                application={selected}
              />
            </>
          ) : null}
        </SheetContent>
      </Sheet>

      {/* Approve / reject confirmation modal */}
      {confirmTarget ? (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="seller-app-confirm-title"
        >
          <button
            type="button"
            aria-label="Cancel"
            className="absolute inset-0 cursor-default bg-slate-900/40 backdrop-blur-[2px]"
            onClick={() => !isPending && setConfirmTarget(null)}
          />
          <div className="relative w-full max-w-md rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-lg">
            <span
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-xl",
                confirmTarget.action === "approved"
                  ? "bg-[#16A34A]/10 text-[#16A34A]"
                  : "bg-red-100 text-red-600",
              )}
            >
              {confirmTarget.action === "approved" ? (
                <Check className="h-5 w-5" aria-hidden="true" />
              ) : (
                <X className="h-5 w-5" aria-hidden="true" />
              )}
            </span>
            <h2
              id="seller-app-confirm-title"
              className="mt-3 font-heading text-base font-bold text-[#0F172A]"
            >
              {confirmTarget.action === "approved"
                ? `Approve ${confirmTarget.application.businessName}?`
                : `Reject ${confirmTarget.application.businessName}?`}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
              {confirmTarget.action === "approved"
                ? `${confirmTarget.application.applicantName} will become an approved seller and can start creating listings. They will appear in the sellers list below.`
                : `${confirmTarget.application.applicantName} will stay a buyer and can update their details and apply again.`}
            </p>

            {confirmTarget.action === "rejected" ? (
              <div className="mt-4">
                <label
                  htmlFor="seller-app-reject-note"
                  className="mb-1.5 block text-xs font-semibold text-[#0F172A]"
                >
                  Reason for rejection{" "}
                  <span className="font-normal text-[#64748B]">
                    (optional, shown to applicant)
                  </span>
                </label>
                <textarea
                  id="seller-app-reject-note"
                  rows={3}
                  maxLength={300}
                  value={reviewNote}
                  disabled={isPending}
                  onChange={(event) => setReviewNote(event.target.value)}
                  placeholder="e.g. Please provide a clearer business description."
                  className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3 py-2.5 text-sm text-[#0F172A] outline-none transition-colors placeholder:text-[#94A3B8] focus:border-[#16A34A] focus:ring-2 focus:ring-[#16A34A]/20 disabled:opacity-60"
                />
                <p className="mt-1 text-right text-[11px] text-[#94A3B8]">
                  {reviewNote.length}/300
                </p>
              </div>
            ) : null}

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
                  confirmTarget.action === "rejected"
                    ? "destructive"
                    : "default"
                }
                disabled={isPending}
                onClick={confirmReview}
              >
                {isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Please wait…
                  </>
                ) : confirmTarget.action === "approved" ? (
                  "Approve seller"
                ) : (
                  "Reject application"
                )}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
