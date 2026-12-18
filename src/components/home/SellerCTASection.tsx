// src/components/home/SellerCtaSection.tsx
"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, BadgeCheck, Wallet, Camera } from "lucide-react";

const highlights = [
  { icon: Camera, label: "List in minutes with clear photos" },
  { icon: BadgeCheck, label: "Reach verified local buyers" },
  { icon: Wallet, label: "Escrow-protected payouts" },
];

export default function SellerCtaSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="bg-[#F8FAFC] py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="relative isolate overflow-hidden rounded-xl bg-gradient-to-br from-[#15803D] via-[#14532D] to-[#0F172A] shadow-md"
        >
          {/* Subtle decorative glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 -z-10 h-72 w-72 rounded-full bg-[#16A34A]/20 blur-3xl"
          />

          <div className="grid items-center gap-10 px-6 py-10 sm:px-10 sm:py-12 lg:grid-cols-2 lg:gap-16 lg:px-14 lg:py-16">
            {/* Left: copy and CTA */}
            <div className="text-center lg:text-left">
              <span className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold tracking-wider text-white/90 uppercase">
                Become a seller
              </span>

              <h2 className="mt-5 font-heading text-3xl leading-tight font-extrabold tracking-tight text-white sm:text-4xl">
                Turn Your Unused Items Into Cash
              </h2>

              <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg lg:mx-0">
                Give your pre-owned things a new home and earn from them.
                Register as a seller, list your items, and get paid securely
                after every delivery.
              </p>

              <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center lg:justify-start">
                <Link
                  href="/register"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-6 py-3.5 font-semibold text-white shadow-sm transition-colors hover:bg-[#15803D] focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#14532D] focus-visible:outline-none sm:w-auto"
                >
                  Start Selling Now
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
                <Link
                  href="/listings"
                  className="text-sm font-semibold text-white/80 transition-colors hover:text-white"
                >
                  Browse listings first
                </Link>
              </div>
            </div>

            {/* Right: highlights panel */}
            <ul className="grid gap-3">
              {highlights.map(({ icon: Icon, label }) => (
                <li
                  key={label}
                  className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#16A34A]/20 text-[#86EFAC]">
                    <Icon aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <span className="text-sm font-semibold text-white sm:text-base">
                    {label}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
