// app/about/page.tsx
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Handshake,
  Leaf,
  Lock,
  Recycle,
  type LucideIcon,
} from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us | BecheDaw",
  description:
    "Learn about BecheDaw, a marketplace for buying and selling pre-owned goods across Bangladesh.",
};

type Value = {
  title: string;
  description: string;
  icon: LucideIcon;
};

const values: Value[] = [
  {
    title: "Trust first",
    description:
      "Every seller applies for review, and every order is protected by secure payment handling.",
    icon: BadgeCheck,
  },
  {
    title: "Fair and transparent",
    description:
      "Clear listings, honest pricing, and a simple way to see what you are buying or selling.",
    icon: Handshake,
  },
  {
    title: "Secure transactions",
    description:
      "Payments are verified on the server, and seller payouts are released only after delivery.",
    icon: Lock,
  },
  {
    title: "Less waste",
    description:
      "Giving pre-owned items a second life keeps useful things out of landfill and in use.",
    icon: Leaf,
  },
];

const steps = [
  "Sellers apply and get reviewed by our admin team.",
  "Approved sellers list items with clear photos, price, and location.",
  "Buyers browse, place secure orders, and track delivery.",
  "Payment is released to the seller after the buyer confirms delivery.",
];

export default function AboutPage() {
  return (
    <main className="bg-[#F8FAFC]">
      {/* Hero */}
      <section className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24 lg:px-8">
          <span className="inline-flex items-center gap-2 text-sm font-semibold tracking-wider text-[#16A34A] uppercase">
            <Recycle aria-hidden="true" className="h-4 w-4" />
            About BecheDaw
          </span>
          <h1 className="mt-3 max-w-3xl font-heading text-4xl leading-tight font-extrabold tracking-tight text-[#0F172A] sm:text-5xl">
            Old Things, <span className="text-[#16A34A]">New Homes.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#64748B] sm:text-lg">
            BecheDaw is a community marketplace where people in Bangladesh buy
            and sell pre-owned goods. We make it easy to give useful things a
            second life, and to find quality items at fair prices.
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="font-heading text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl">
              Our mission
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#64748B]">
              We believe good things should not sit unused in a cupboard. Our
              goal is to connect buyers and sellers in a way that feels safe,
              simple, and fair, so that every transaction builds trust in the
              community.
            </p>
            <p className="mt-4 text-base leading-relaxed text-[#64748B]">
              BecheDaw is built around the idea that buying second-hand is
              smart, practical, and good for the environment.
            </p>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8">
            <h3 className="font-heading text-lg font-bold text-[#0F172A]">
              How it works
            </h3>
            <ol className="mt-5 space-y-4">
              {steps.map((step, i) => (
                <li key={step} className="flex gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#16A34A]/10 text-sm font-bold text-[#16A34A]">
                    {i + 1}
                  </span>
                  <span className="pt-1 text-sm leading-6 text-[#64748B]">
                    {step}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="border-y border-[#E2E8F0] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-sm font-semibold tracking-wider text-[#16A34A] uppercase">
              Our values
            </span>
            <h2 className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl">
              What we stand for
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map(({ title, description, icon: Icon }) => (
              <div
                key={title}
                className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-6"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#16A34A]/10 text-[#16A34A]">
                  <Icon aria-hidden="true" className="h-5 w-5" />
                </span>
                <h3 className="mt-5 font-heading text-base font-bold text-[#0F172A]">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#64748B]">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
        <div className="flex flex-col items-center gap-6 rounded-xl bg-gradient-to-br from-[#15803D] via-[#14532D] to-[#0F172A] px-6 py-12 text-center shadow-md sm:px-10">
          <h2 className="font-heading text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Ready to join the community?
          </h2>
          <p className="max-w-xl text-base text-white/75">
            Start buying or selling pre-owned items today, or reach out if you
            have any questions.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/listings"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#15803D]"
            >
              Browse listings
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center rounded-xl border border-white/30 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              Contact us
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
