"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

const item = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
  },
};

/** Animated header + CTA for the home page featured listings section. */
export function FeaturedSectionHeader() {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      variants={reduceMotion ? undefined : container}
      initial={reduceMotion ? false : "hidden"}
      whileInView="visible"
      viewport={{ once: true, amount: 0.4 }}
      className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
    >
      <div>
        <motion.span
          variants={reduceMotion ? undefined : item}
          className="block text-sm font-semibold tracking-wider text-[#16A34A] uppercase"
        >
          Featured
        </motion.span>
        <motion.h2
          variants={reduceMotion ? undefined : item}
          className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl"
        >
          Handpicked deals
        </motion.h2>
        <motion.p
          variants={reduceMotion ? undefined : item}
          className="mt-3 max-w-xl text-base text-[#64748B]"
        >
          Our newest featured pre-owned items, chosen for quality and value.
        </motion.p>
      </div>

      <motion.div
        variants={reduceMotion ? undefined : item}
        whileHover={reduceMotion ? undefined : { scale: 1.03 }}
        whileTap={reduceMotion ? undefined : { scale: 0.97 }}
        className="w-fit"
      >
        <Link
          href="/listings"
          className="inline-flex w-fit items-center justify-center gap-2 rounded-xl border border-[#16A34A] bg-white px-5 py-2.5 text-sm font-semibold text-[#15803D] shadow-sm transition-colors hover:bg-[#16A34A] hover:text-white focus-visible:ring-2 focus-visible:ring-[#16A34A] focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          Browse All Listings
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      </motion.div>
    </motion.div>
  );
}

/** Subtle fade/slide-up reveal for empty and error states. */
export function FeaturedReveal({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
