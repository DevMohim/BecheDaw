import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, XCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "Payment cancelled",
  description: "Your BecheDaw checkout was cancelled before payment.",
};

export default async function PaymentCancelPage({
  searchParams,
}: {
  searchParams: Promise<{ order_id?: string }>;
}) {
  const { order_id: orderId } = await searchParams;

  return (
    <section className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-16 text-center sm:py-24">
      <div className="w-full rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F59E0B]/10 text-[#F59E0B]">
          <XCircle className="h-7 w-7" aria-hidden="true" />
        </div>

        <h1 className="mt-5 font-heading text-2xl font-bold text-[#0F172A]">
          Payment cancelled
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
          No payment was taken. You can go back to the listing and try again
          whenever you&apos;re ready.
        </p>

        {orderId ? (
          <p className="mt-3 text-xs text-[#94A3B8]">
            Order reference: <span className="font-mono">{orderId}</span>
          </p>
        ) : null}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/listings"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#15803D] focus-visible:ring-2 focus-visible:ring-[#16A34A]/40 focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to listings
          </Link>

          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-5 py-3 text-sm font-semibold text-[#0F172A] transition hover:border-[#16A34A] hover:text-[#16A34A] focus-visible:ring-2 focus-visible:ring-[#16A34A]/30 focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            Go to home
          </Link>
        </div>
      </div>
    </section>
  );
}
