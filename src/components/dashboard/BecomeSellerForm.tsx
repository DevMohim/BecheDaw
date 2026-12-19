"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Loader2,
  Store,
  XCircle,
} from "lucide-react";

import { handleApiAuthError } from "@/lib/apiActions/clientAuthError";
import {
  submitSellerApplication,
  type MySellerApplication,
} from "@/lib/apiActions/sellerApplication/sellerApplication.action";

const applicationSchema = z.object({
  businessName: z
    .string()
    .trim()
    .min(2, "Business name must be at least 2 characters")
    .max(80, "Business name must be 80 characters or fewer"),
  businessDescription: z
    .string()
    .trim()
    .min(20, "Please describe your business in at least 20 characters")
    .max(500, "Description must be 500 characters or fewer"),
  nidOrDocument: z
    .string()
    .trim()
    .min(5, "Please enter your NID or document number")
    .max(50, "Document number is too long"),
});

type ApplicationInput = z.infer<typeof applicationSchema>;
type View = "choose" | "form" | "status";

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

export default function BecomeSellerForm({
  initialApplication,
}: {
  initialApplication: MySellerApplication | null;
}) {
  const router = useRouter();
  const [view, setView] = useState<View>(
    initialApplication ? "status" : "choose",
  );
  const [application, setApplication] = useState<MySellerApplication | null>(
    initialApplication,
  );
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ApplicationInput>({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      businessName: initialApplication?.businessName ?? "",
      businessDescription: initialApplication?.businessDescription ?? "",
      nidOrDocument: initialApplication?.nidOrDocument ?? "",
    },
  });

  async function onSubmit(values: ApplicationInput) {
    setServerError(null);

    try {
      const result = await submitSellerApplication(values);

      if (!result.success) {
        if (await handleApiAuthError(result)) return;
        setServerError(result.message);
        return;
      }

      setApplication(result.data);
      setView("status");
    } catch {
      setServerError("Network error. Please try again in a moment.");
    }
  }

  function openReapplyForm() {
    reset({
      businessName: application?.businessName ?? "",
      businessDescription: application?.businessDescription ?? "",
      nidOrDocument: application?.nidOrDocument ?? "",
    });
    setServerError(null);
    setView("form");
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:py-16">
      {view === "choose" && (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 text-center shadow-sm sm:p-10">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-[#16A34A]/10 text-[#16A34A]">
            <Store aria-hidden="true" className="h-7 w-7" />
          </span>

          <h1 className="mt-5 font-heading text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl">
            Want to apply as a seller?
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#64748B] sm:text-base">
            Once approved, you can list your pre-owned items and start selling.
            Our admin team will review your application.
          </p>

          {serverError && (
            <p role="alert" className="mt-4 text-sm font-medium text-[#DC2626]">
              {serverError}
            </p>
          )}

          <div className="mt-8 flex flex-col-reverse items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/dashboard/user"
              className="inline-flex w-full items-center justify-center rounded-xl border border-[#E2E8F0] bg-white px-6 py-3 text-sm font-semibold text-[#0F172A] transition-colors hover:border-[#16A34A] hover:text-[#15803D] sm:w-auto"
            >
              Not now
            </Link>
            <button
              type="button"
              onClick={() => setView("form")}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#15803D] focus-visible:ring-2 focus-visible:ring-[#16A34A] focus-visible:ring-offset-2 focus-visible:outline-none sm:w-auto"
            >
              Yes, apply now
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {view === "form" && (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8">
          <h1 className="font-heading text-2xl font-extrabold tracking-tight text-[#0F172A]">
            Seller Application
          </h1>
          <p className="mt-2 text-sm text-[#64748B]">
            Fill in the details below. We will notify you once your application
            is reviewed.
          </p>

          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="mt-6 space-y-5"
          >
            <Field
              label="Business / Shop name"
              error={errors.businessName?.message}
            >
              <input
                {...register("businessName")}
                placeholder="e.g. Rahim Second Hand"
                className={inputClass(!!errors.businessName)}
              />
            </Field>

            <Field
              label="About your business"
              error={errors.businessDescription?.message}
            >
              <textarea
                {...register("businessDescription")}
                rows={4}
                placeholder="What kind of items do you want to sell, and why?"
                className={inputClass(!!errors.businessDescription)}
              />
            </Field>

            <Field
              label="NID or document number"
              error={errors.nidOrDocument?.message}
            >
              <input
                {...register("nidOrDocument")}
                placeholder="For verification purposes"
                className={inputClass(!!errors.nidOrDocument)}
              />
              <p className="mt-1.5 text-xs text-[#64748B]">
                This information is used for verification only and is visible
                only to our admin team.
              </p>
            </Field>

            {serverError && (
              <p role="alert" className="text-sm font-medium text-[#DC2626]">
                {serverError}
              </p>
            )}

            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => {
                  setServerError(null);
                  setView(application ? "status" : "choose");
                }}
                className="inline-flex items-center justify-center rounded-xl border border-[#E2E8F0] bg-white px-6 py-3 text-sm font-semibold text-[#0F172A] transition-colors hover:border-[#16A34A] disabled:cursor-not-allowed disabled:opacity-60"
              >
                Go back
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#15803D] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting && (
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                )}
                {isSubmitting ? "Submitting…" : "Submit application"}
              </button>
            </div>
          </form>
        </div>
      )}

      {view === "status" && application && (
        <StatusCard
          application={application}
          onReapply={openReapplyForm}
          onGoToSeller={() => router.replace("/dashboard/seller")}
        />
      )}
    </div>
  );
}

function StatusCard({
  application,
  onReapply,
  onGoToSeller,
}: {
  application: MySellerApplication;
  onReapply: () => void;
  onGoToSeller: () => void;
}) {
  const config = {
    pending: {
      icon: Clock,
      title: "Your application is under review",
      text: "Our admin team will check it and notify you. Decisions are usually made within a short time.",
      iconClass: "bg-[#F59E0B]/15 text-[#F59E0B]",
    },
    rejected: {
      icon: XCircle,
      title: "Your application was not approved",
      text: "You can update your details and apply again.",
      iconClass: "bg-[#DC2626]/10 text-[#DC2626]",
    },
    approved: {
      icon: CheckCircle2,
      title: "You are now a seller",
      text: "Your application has been approved. Open your seller dashboard to start listing items.",
      iconClass: "bg-[#16A34A]/10 text-[#16A34A]",
    },
  }[application.status];

  const Icon = config.icon;
  const submitted = application.submittedAt || application.createdAt;

  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 text-center shadow-sm sm:p-10">
      <span
        className={`mx-auto flex h-14 w-14 items-center justify-center rounded-xl ${config.iconClass}`}
      >
        <Icon aria-hidden="true" className="h-7 w-7" />
      </span>
      <h1 className="mt-5 font-heading text-2xl font-extrabold tracking-tight text-[#0F172A]">
        {config.title}
      </h1>
      <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#64748B]">
        {config.text}
      </p>

      <dl className="mx-auto mt-6 grid max-w-sm grid-cols-2 gap-3 rounded-xl bg-[#F8FAFC] p-4 text-left text-sm">
        <dt className="text-[#64748B]">Business</dt>
        <dd className="truncate font-semibold text-[#0F172A]">
          {application.businessName}
        </dd>
        <dt className="text-[#64748B]">Submitted on</dt>
        <dd className="font-semibold text-[#0F172A]">
          {formatDate(submitted)}
        </dd>
        {application.status !== "pending" && application.reviewedAt ? (
          <>
            <dt className="text-[#64748B]">
              {application.status === "approved" ? "Approved on" : "Reviewed on"}
            </dt>
            <dd className="font-semibold text-[#0F172A]">
              {formatDate(application.reviewedAt)}
            </dd>
          </>
        ) : null}
      </dl>

      {application.status === "rejected" && application.reviewNote ? (
        <div className="mx-auto mt-4 max-w-sm rounded-xl border border-red-200 bg-red-50 p-3 text-left text-xs leading-relaxed text-red-700">
          <p className="font-semibold">Reviewer note</p>
          <p className="mt-1 break-words">{application.reviewNote}</p>
        </div>
      ) : null}

      {application.status === "rejected" && (
        <button
          type="button"
          onClick={onReapply}
          className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#15803D]"
        >
          Apply again
        </button>
      )}

      {application.status === "approved" && (
        <button
          type="button"
          onClick={onGoToSeller}
          className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#15803D]"
        >
          Go to seller dashboard
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-semibold text-[#0F172A]">
        {label}
      </label>
      {children}
      {error && (
        <p className="mt-1.5 text-xs font-medium text-[#DC2626]">{error}</p>
      )}
    </div>
  );
}

function inputClass(hasError: boolean) {
  return [
    "w-full rounded-xl border bg-white px-4 py-3 text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:outline-none focus:ring-2",
    hasError
      ? "border-[#DC2626] focus:ring-[#DC2626]/20"
      : "border-[#E2E8F0] focus:border-[#16A34A] focus:ring-[#16A34A]/20",
  ].join(" ");
}
