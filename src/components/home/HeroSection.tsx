"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  BadgeCheck,
  Heart,
  MapPin,
  ShieldCheck,
  Sparkles,
  Star,
  Tag,
} from "lucide-react";

const trustItems = [
  {
    icon: BadgeCheck,
    label: "Verified Sellers",
    sub: "Reviewed before listing",
  },
  {
    icon: ShieldCheck,
    label: "Escrow-Protected",
    sub: "Safe, verified payments",
  },
  {
    icon: Star,
    label: "Community Reviews",
    sub: "Honest after delivery",
  },
];

const container = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.09, delayChildren: 0.05 },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-[#F8FAFC]">
      {/* Soft decorative shapes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-[#16A34A]/6 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#F59E0B]/6 blur-3xl"
      />

      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:gap-10 lg:px-8 lg:py-20 xl:gap-16">
        {/* Left content */}
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="flex flex-col items-start text-left"
        >
          <motion.span
            variants={fadeUp}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#16A34A]/20 bg-white px-3 py-1.5 text-xs font-semibold text-[#15803D] shadow-sm"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#16A34A]" />
            Verified Community Marketplace
          </motion.span>

          <motion.h1
            variants={fadeUp}
            className="mt-5 font-heading text-4xl leading-[1.1] font-extrabold tracking-tight text-[#0F172A] sm:text-5xl xl:text-[56px]"
          >
            Old Things,{" "}
            <span className="relative inline-block text-[#16A34A]">
              New Homes.
              <svg
                aria-hidden="true"
                viewBox="0 0 220 12"
                fill="none"
                className="absolute -bottom-1.5 left-0 h-2.5 w-full text-[#F59E0B]/70"
                preserveAspectRatio="none"
              >
                <path
                  d="M3 8.5C55 3.5 150 2.5 217 6.5"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="mt-5 max-w-lg text-base leading-relaxed text-[#64748B] sm:text-lg"
          >
            Buy and sell quality pre-owned goods in a community you can trust.
            Every seller is reviewed, every payment is protected, and every
            item gets a second story.
          </motion.p>

          <motion.div
            variants={fadeUp}
            className="mt-7 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center"
          >
            <motion.div
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: "spring", stiffness: 400, damping: 24 }}
            >
              <Link
                href="/register"
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#15803D] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A]/40 focus-visible:ring-offset-2 sm:w-auto"
              >
                <Tag className="h-4 w-4" />
                Start Selling
                <ArrowRight className="h-4 w-4" />
              </Link>
            </motion.div>

            <motion.div
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: "spring", stiffness: 400, damping: 24 }}
            >
              <Link
                href="/listings"
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-6 text-sm font-semibold text-[#0F172A] transition-colors hover:border-[#16A34A] hover:text-[#16A34A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A]/40 sm:w-auto"
              >
                Explore Listings
              </Link>
            </motion.div>
          </motion.div>

          <motion.dl
            variants={fadeUp}
            className="mt-9 grid w-full grid-cols-1 gap-3 border-t border-[#E2E8F0] pt-6 sm:grid-cols-3 sm:gap-5"
          >
            {trustItems.map(({ icon: Icon, label, sub }) => (
              <div key={label} className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#16A34A]/10 text-[#16A34A]">
                  <Icon className="h-4 w-4" />
                </span>
                <div>
                  <dt className="text-[13px] font-semibold text-[#0F172A]">
                    {label}
                  </dt>
                  <dd className="text-[11px] text-[#64748B]">{sub}</dd>
                </div>
              </div>
            ))}
          </motion.dl>
        </motion.div>

        {/* Right visual showcase */}
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.65, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto w-full max-w-md lg:max-w-none"
        >
          {/* Soft backdrop */}
          <div
            aria-hidden="true"
            className="absolute inset-x-6 top-6 bottom-2 -z-10 rounded-[28px] bg-[#16A34A]/8 sm:inset-x-10"
          />

          {/* Featured product card */}
          <motion.article
            whileHover={{ y: -6 }}
            transition={{ type: "spring", stiffness: 300, damping: 24 }}
            className="relative overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-[0_24px_50px_-24px_rgba(15,23,42,0.28)]"
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-[#F1F5F9]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1000&q=80"
                alt="Pre-owned vintage film camera listed on BecheDaw"
                className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
              />
              <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#0F172A] shadow-sm backdrop-blur">
                <BadgeCheck className="h-3.5 w-3.5 text-[#16A34A]" />
                Featured
              </span>
              <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-[#F59E0B] px-2.5 py-1 text-[11px] font-semibold text-[#0F172A] shadow-sm">
                Like New
              </span>
              <span
                aria-hidden="true"
                className="absolute right-3 bottom-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-[#64748B] shadow-sm"
              >
                <Heart className="h-4 w-4" />
              </span>
            </div>

            <div className="space-y-3 p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="truncate font-heading text-base font-bold text-[#0F172A] sm:text-lg">
                    Vintage Film Camera
                  </h2>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-[#64748B]">
                    <MapPin className="h-3.5 w-3.5" />
                    Dhanmondi, Dhaka
                  </p>
                </div>
                <p className="shrink-0 font-heading text-lg font-extrabold text-[#16A34A] sm:text-xl">
                  ৳12,500
                </p>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-[#E2E8F0] pt-3">
                <div className="flex min-w-0 items-center gap-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&q=80"
                    alt="Seller profile"
                    className="h-8 w-8 shrink-0 rounded-full object-cover"
                  />
                  <div className="min-w-0">
                    <p className="flex items-center gap-1 truncate text-xs font-semibold text-[#0F172A]">
                      Nusrat Jahan
                      <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#16A34A]" />
                    </p>
                    <p className="flex items-center gap-1 text-[11px] text-[#64748B]">
                      <Star className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]" />
                      4.9 · 32 sales
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-[#16A34A]/10 px-2.5 py-1 text-[11px] font-semibold text-[#15803D]">
                  Verified Seller
                </span>
              </div>
            </div>
          </motion.article>

          {/* Floating verified seller badge overlay */}
          <motion.div
            initial={{ opacity: 0, y: 14, x: -8 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            transition={{ duration: 0.5, delay: 0.55, ease: "easeOut" }}
            whileHover={{ y: -3 }}
            className="absolute -bottom-5 -left-2 flex items-center gap-2.5 rounded-xl border border-[#E2E8F0] bg-white p-2.5 pr-3.5 shadow-[0_14px_30px_-14px_rgba(15,23,42,0.3)] sm:-left-6 sm:p-3"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#16A34A] text-white">
              <ShieldCheck className="h-4.5 w-4.5" />
            </span>
            <div>
              <p className="text-xs font-bold text-[#0F172A]">
                Payment Protected
              </p>
              <p className="text-[11px] text-[#64748B]">
                Released after delivery
              </p>
            </div>
          </motion.div>

          {/* Floating verified community badge top-right */}
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.45, ease: "easeOut" }}
            whileHover={{ y: -3 }}
            className="absolute -top-4 -right-2 hidden items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 shadow-[0_14px_30px_-14px_rgba(15,23,42,0.3)] sm:flex"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F59E0B]/15 text-[#F59E0B]">
              <BadgeCheck className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[11px] font-bold text-[#0F172A]">
                Verified Community
              </p>
              <p className="text-[10px] text-[#64748B]">
                Trusted buyers &amp; sellers
              </p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
