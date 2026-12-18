// src/components/home/HowItWorksSection.tsx
"use client";

import { motion, useReducedMotion } from "motion/react";
import {
  PackagePlus,
  ShoppingBag,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

type Step = {
  number: string;
  title: string;
  description: string;
  icon: LucideIcon;
};

const steps: Step[] = [
  {
    number: "01",
    title: "List Your Item",
    description:
      "Upload clear photos, set your price, and add your location. Your listing goes live after a quick review.",
    icon: PackagePlus,
  },
  {
    number: "02",
    title: "Connect & Order",
    description:
      "Verified buyers browse your listing and place secure orders directly on the platform.",
    icon: ShoppingBag,
  },
  {
    number: "03",
    title: "Safe Delivery & Payment",
    description:
      "Your payout is protected by escrow and released after the buyer confirms delivery.",
    icon: ShieldCheck,
  },
];

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export default function HowItWorksSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="bg-[#F8FAFC] py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <span className="text-sm font-semibold tracking-wider text-[#16A34A] uppercase">
            How It Works
          </span>
          <h2 className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl">
            Sell and buy in three simple steps
          </h2>
          <p className="mt-3 text-base text-[#64748B]">
            From listing to delivery, BecheDaw keeps every transaction simple
            and secure.
          </p>
        </div>

        {/* Steps */}
        <motion.ol
          variants={reduceMotion ? undefined : container}
          initial={reduceMotion ? false : "hidden"}
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="grid grid-cols-1 gap-6 md:grid-cols-3"
        >
          {steps.map(({ number, title, description, icon: Icon }) => (
            <motion.li
              key={number}
              variants={reduceMotion ? undefined : item}
              className="flex flex-col rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#16A34A]/10 text-[#16A34A]">
                  <Icon aria-hidden="true" className="h-6 w-6" />
                </span>
                <span className="font-heading text-sm font-bold text-[#16A34A]">
                  Step {number}
                </span>
              </div>

              <h3 className="mt-6 font-heading text-xl font-bold text-[#0F172A]">
                {title}
              </h3>
              <p className="mt-3 text-sm leading-6 text-[#64748B]">
                {description}
              </p>
            </motion.li>
          ))}
        </motion.ol>
      </div>
    </section>
  );
}
