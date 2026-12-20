import type { Metadata } from "next";
import Link from "next/link";
import { CircleCheckBig, ClipboardList, Search } from "lucide-react";

export const metadata: Metadata = {
  title: "Payment successful",
  description: "Your BecheDaw payment has been received.",
};

export default async function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id: sessionId } = await searchParams;

  return (
    <section className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-16 text-center sm:py-24">
      <div className="w-full rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#16A34A]/10 text-[#16A34A]">
          <CircleCheckBig className="h-7 w-7" aria-hidden="true" />
        </div>

        <h1 className="mt-5 font-heading text-2xl font-bold text-[#0F172A]">
          Payment received
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
          We&apos;re confirming your payment with Stripe. Your order will be
          marked as confirmed as soon as the payment is verified — this usually
          takes a few seconds.
        </p>

        {sessionId ? (
          <p className="mt-3 text-xs text-[#94A3B8]">
            Reference: <span className="font-mono">{sessionId}</span>
          </p>
        ) : null}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/dashboard/user/orders"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#15803D] focus-visible:ring-2 focus-visible:ring-[#16A34A]/40 focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            <ClipboardList className="h-4 w-4" aria-hidden="true" />
            View my orders
          </Link>

          <Link
            href="/listings"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-5 py-3 text-sm font-semibold text-[#0F172A] transition hover:border-[#16A34A] hover:text-[#16A34A] focus-visible:ring-2 focus-visible:ring-[#16A34A]/30 focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            Browse listings
          </Link>
        </div>
      </div>
    </section>
  );
}
