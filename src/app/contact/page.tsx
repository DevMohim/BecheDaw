// app/contact/page.tsx
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
} from "lucide-react";

import { getApiProxyBaseUrl } from "@/lib/api-base";

const API_BASE = getApiProxyBaseUrl();

// Fill these in with your real details. Empty values are hidden on the page.
const CONTACT_INFO = {
  email: "", // e.g. "support@bechedaw.com"
  phone: "", // e.g. "+880 1XXX-XXXXXX"
  address: "Faridpur / Dhaka, Bangladesh",
};

const SUBJECTS = [
  "General question",
  "Buying help",
  "Selling help",
  "Order or payment issue",
  "Account issue",
  "Report a listing or user",
  "Other",
] as const;

const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name")
    .max(80, "Name must be 80 characters or fewer"),
  email: z.string().trim().email("Please enter a valid email address"),
  subject: z.enum(SUBJECTS, { message: "Please select a subject" }),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters")
    .max(1000, "Message must be 1000 characters or fewer"),
});

type ContactInput = z.infer<typeof contactSchema>;

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", subject: undefined, message: "" },
  });

  async function onSubmit(values: ContactInput) {
    setServerError(null);
    try {
      const res = await fetch(`${API_BASE}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const json = (await res.json().catch(() => ({}))) as { message?: string };
      if (!res.ok) {
        setServerError(
          json.message ?? "Could not send your message. Please try again.",
        );
        return;
      }

      setSubmitted(true);
      reset();
    } catch {
      setServerError(
        "Network error. Please check your connection and try again.",
      );
    }
  }

  return (
    <main className="bg-[#F8FAFC]">
      {/* Header */}
      <section className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
          <span className="text-sm font-semibold tracking-wider text-[#16A34A] uppercase">
            Contact
          </span>
          <h1 className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl">
            Get in touch with BecheDaw
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#64748B]">
            Have a question about buying, selling, orders or payments? Send us a
            message and our team will help you.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:py-16 lg:grid-cols-5 lg:gap-12 lg:px-8">
        {/* Contact details */}
        <aside className="space-y-4 lg:col-span-2">
          <InfoCard
            icon={MapPin}
            title="Our location"
            text={CONTACT_INFO.address}
          />
          {CONTACT_INFO.email && (
            <InfoCard
              icon={Mail}
              title="Email"
              text={CONTACT_INFO.email}
              href={`mailto:${CONTACT_INFO.email}`}
            />
          )}
          {CONTACT_INFO.phone && (
            <InfoCard
              icon={Phone}
              title="Phone"
              text={CONTACT_INFO.phone}
              href={`tel:${CONTACT_INFO.phone.replace(/\s/g, "")}`}
            />
          )}
          <InfoCard
            icon={Clock}
            title="Support hours"
            text="Send us a message anytime. We respond as soon as possible."
          />
        </aside>

        {/* Form */}
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8 lg:col-span-3">
          {submitted ? (
            <div className="flex flex-col items-center py-10 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#16A34A]/10 text-[#16A34A]">
                <CheckCircle2 aria-hidden="true" className="h-7 w-7" />
              </span>
              <h2 className="mt-5 font-heading text-2xl font-bold text-[#0F172A]">
                Message sent
              </h2>
              <p className="mt-2 max-w-sm text-sm text-[#64748B]">
                Thanks for reaching out. We will reply to the email address you
                provided.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-6 text-sm font-semibold text-[#15803D] hover:text-[#16A34A]"
              >
                Send another message
              </button>
            </div>
          ) : (
            <>
              <h2 className="font-heading text-xl font-bold text-[#0F172A]">
                Send us a message
              </h2>
              <p className="mt-1 text-sm text-[#64748B]">
                Fields marked with * are required.
              </p>

              <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="mt-6 space-y-5"
              >
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Full name *" error={errors.name?.message}>
                    <input
                      {...register("name")}
                      autoComplete="name"
                      placeholder="Your name"
                      className={inputClass(!!errors.name)}
                    />
                  </Field>

                  <Field label="Email *" error={errors.email?.message}>
                    <input
                      {...register("email")}
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      className={inputClass(!!errors.email)}
                    />
                  </Field>
                </div>

                <Field label="Subject *" error={errors.subject?.message}>
                  <select
                    {...register("subject")}
                    defaultValue=""
                    className={inputClass(!!errors.subject)}
                  >
                    <option value="" disabled>
                      Select a subject
                    </option>
                    {SUBJECTS.map((subject) => (
                      <option key={subject} value={subject}>
                        {subject}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Message *" error={errors.message?.message}>
                  <textarea
                    {...register("message")}
                    rows={6}
                    placeholder="How can we help you?"
                    className={inputClass(!!errors.message)}
                  />
                </Field>

                {serverError && (
                  <p
                    role="alert"
                    className="text-sm font-medium text-[#DC2626]"
                  >
                    {serverError}
                  </p>
                )}

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#15803D] focus-visible:ring-2 focus-visible:ring-[#16A34A] focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                  >
                    {isSubmitting ? (
                      <Loader2
                        aria-hidden="true"
                        className="h-4 w-4 animate-spin"
                      />
                    ) : (
                      <Send aria-hidden="true" className="h-4 w-4" />
                    )}
                    {isSubmitting ? "Sending..." : "Send message"}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </section>
    </main>
  );
}

function InfoCard({
  icon: Icon,
  title,
  text,
  href,
}: {
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  title: string;
  text: string;
  href?: string;
}) {
  const body = (
    <>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#16A34A]/10 text-[#16A34A]">
        <Icon aria-hidden={true} className="h-5 w-5" />
      </span>
      <div>
        <h3 className="text-sm font-bold text-[#0F172A]">{title}</h3>
        <p className="mt-1 text-sm leading-6 text-[#64748B]">{text}</p>
      </div>
    </>
  );

  const className =
    "flex items-start gap-4 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm";

  return href ? (
    <a
      href={href}
      className={`${className} transition-colors hover:border-[#16A34A]/40`}
    >
      {body}
    </a>
  ) : (
    <div className={className}>{body}</div>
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
