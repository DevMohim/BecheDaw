"use client";

import { motion, useReducedMotion } from "motion/react";
import {
  LockKeyhole,
  MapPin,
  ShieldCheck,
  Star,
  type LucideIcon,
} from "lucide-react";

type Reason = {
  title: string;
  description: string;
  icon: LucideIcon;
};

const reasons: Reason[] = [
  {
    title: "Verified Sellers & Listings",
    description:
      "Every seller application and new listing is reviewed by our admin team before it can go live, so you always know what you are browsing.",
    icon: ShieldCheck,
  },
  {
    title: "Secure Escrow Payments",
    description:
      "Checkout runs through Stripe-hosted payment pages, and sellers are only paid after an order is confirmed and delivered.",
    icon: LockKeyhole,
  },
  {
    title: "Honest Reviews, Real Trust",
    description:
      "Only buyers with a delivered order can leave a rating, and each order can be reviewed once — no fake or unverified feedback.",
    icon: Star,
  },
  {
    title: "Local & Easy to Trade",
    description:
      "Search by category, condition, price, and location to find quality pre-owned items right in your city.",
    icon: MapPin,
  },
];

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export default function WhyChooseSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="border-y border-[#E2E8F0] bg-white py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <span className="text-sm font-semibold tracking-wider text-[#16A34A] uppercase">
            Why Choose BecheDaw
          </span>
          <h2 className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl">
            A safer way to buy and sell pre-owned
          </h2>
          <p className="mt-3 text-base text-[#64748B]">
            Old things find new homes when both sides of the deal can trust the
            platform. Here is how BecheDaw makes that happen.
          </p>
        </div>

        {/* Reasons */}
        <motion.ul
          variants={reduceMotion ? undefined : container}
          initial={reduceMotion ? false : "hidden"}
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {reasons.map(({ title, description, icon: Icon }) => (
            <motion.li
              key={title}
              variants={reduceMotion ? undefined : item}
              className="flex h-full flex-col rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 shadow-sm"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#16A34A]/10 text-[#16A34A]">
                <Icon aria-hidden="true" className="h-6 w-6" />
              </span>
              <h3 className="mt-5 font-heading text-lg font-bold text-[#0F172A]">
                {title}
              </h3>
              <p className="mt-2.5 text-sm leading-6 text-[#64748B]">
                {description}
              </p>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}
