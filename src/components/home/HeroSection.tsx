"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Recycle, ShieldCheck, Tag } from "lucide-react";

// Background hero image - pre-owned marketplace vibe
const HERO_IMAGE_URL =
  "https://plus.unsplash.com/premium_photo-1683129618086-4c87d263b48b?q=80&w=792&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.12, duration: 0.6, ease: "easeOut" as const },
  }),
};

const trustPoints = [
  { icon: ShieldCheck, label: "Verified sellers" },
  { icon: Recycle, label: "Sustainable shopping" },
  { icon: Tag, label: "Fair prices" },
];

export default function HeroSection() {
  return (
    <section className="relative isolate flex min-h-[85vh] items-center overflow-hidden">
      {/* Background image */}
      <Image
        src={HERO_IMAGE_URL}
        alt="Pre-owned items displayed on the BecheDaw marketplace"
        fill
        priority
        sizes="100vw"
        className="-z-20 object-cover"
      />

      {/* Black overlay */}
      <div className="absolute inset-0 -z-10 bg-black/60" />

      {/* Content */}
      <div className="relative mx-auto w-full max-w-7xl px-4 py-24 sm:px-6 md:py-32 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <motion.span
            custom={0}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-sm font-medium text-white backdrop-blur-sm"
          >
            <span className="h-2 w-2 rounded-full bg-[#16A34A]" />
            Pre-owned goods, given a new life
          </motion.span>

          <motion.h1
            custom={1}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="mt-6 text-4xl font-extrabold relative inline-block text-white sm:text-5xl lg:text-6xl"
            style={{
              background: "linear-gradient(135deg, #fff 0%, #f0fdf4 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            Old Things, <span className="">New Homes.</span>
          </motion.h1>

          <motion.p
            custom={2}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg"
          >
            Buy quality pre-owned items at fair prices, or turn what you no
            longer need into cash. BecheDaw connects trusted buyers and sellers
            across Bangladesh.
          </motion.p>

          <motion.div
            custom={3}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
          >
            <Link
              href="/register"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-6 py-3.5 font-semibold text-white shadow-sm transition-colors hover:bg-[#15803D] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] focus-visible:ring-offset-2 focus-visible:ring-offset-black sm:w-auto"
            >
              Start Selling
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/listings"
              className="inline-flex w-full items-center justify-center rounded-xl border border-white/30 bg-white px-6 py-3.5 font-semibold text-[#0F172A] shadow-sm transition-colors hover:bg-white/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black sm:w-auto"
            >
              Explore Listings
            </Link>
          </motion.div>

          <motion.ul
            custom={4}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-3"
          >
            {trustPoints.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="flex items-center gap-2 text-sm font-medium text-white/80"
              >
                <Icon className="h-4 w-4 text-[#F59E0B]" />
                {label}
              </li>
            ))}
          </motion.ul>
        </div>
      </div>
    </section>
  );
}
