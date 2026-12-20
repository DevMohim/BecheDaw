"use client";

import { motion, useReducedMotion } from "motion/react";
import { BadgeCheck, Quote, Star } from "lucide-react";

type Testimonial = {
  quote: string;
  name: string;
  role: string;
  location: string;
  initials: string;
};

const testimonials: Testimonial[] = [
  {
    quote:
      "I found a like-new laptop for my university work at half the price of a new one. The payment was secure and the seller shipped it the next day.",
    name: "Nusrat Jahan",
    role: "Buyer",
    location: "Dhanmondi, Dhaka",
    initials: "NJ",
  },
  {
    quote:
      "Listing my old camera took only a few minutes. The admin review gave buyers confidence, and it sold within a week.",
    name: "Tanvir Ahmed",
    role: "Approved Seller",
    location: "Chattogram",
    initials: "TA",
  },
  {
    quote:
      "Being able to check the seller's rating and the exact condition before ordering made me feel safe buying second-hand online for the first time.",
    name: "Sadia Rahman",
    role: "Buyer",
    location: "Sylhet",
    initials: "SR",
  },
  {
    quote:
      "I cleared out my old furniture and textbooks in one month. Payouts arrived promptly after each delivery was confirmed.",
    name: "Rafiul Islam",
    role: "Approved Seller",
    location: "Uttara, Dhaka",
    initials: "RI",
  },
  {
    quote:
      "The order timeline is super clear: I could see when my item was confirmed, shipped, and delivered. Marking it delivered unlocked the review form.",
    name: "Farhana Akter",
    role: "Buyer",
    location: "Khulna",
    initials: "FA",
  },
  {
    quote:
      "Buying and selling on the same account is convenient. I purchased a phone for myself and sold my previous one the same week.",
    name: "Mahmudul Hasan",
    role: "Buyer & Seller",
    location: "Rajshahi",
    initials: "MH",
  },
];

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export default function TestimonialsSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="bg-[#F8FAFC] py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <span className="text-sm font-semibold tracking-wider text-[#16A34A] uppercase">
            Testimonials
          </span>
          <h2 className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl">
            What our community says
          </h2>
          <p className="mt-3 text-base text-[#64748B]">
            Real stories from buyers and sellers who gave their pre-owned items
            a new home.
          </p>
        </div>

        {/* Testimonial cards */}
        <motion.ul
          variants={reduceMotion ? undefined : container}
          initial={reduceMotion ? false : "hidden"}
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {testimonials.map(({ quote, name, role, location, initials }) => (
            <motion.li
              key={name}
              variants={reduceMotion ? undefined : item}
              className="relative flex h-full flex-col rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-sm"
            >
              <Quote
                aria-hidden="true"
                className="absolute top-5 right-5 h-7 w-7 text-[#16A34A]/15"
              />

              <div
                className="flex items-center gap-1"
                role="img"
                aria-label="Rated 5 out of 5"
              >
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star
                    key={index}
                    aria-hidden="true"
                    className="h-4 w-4 fill-[#F59E0B] text-[#F59E0B]"
                  />
                ))}
              </div>

              <blockquote className="mt-4 flex-1 text-sm leading-6 text-[#334155]">
                &ldquo;{quote}&rdquo;
              </blockquote>

              <div className="mt-6 flex items-center gap-3 border-t border-[#E2E8F0] pt-4">
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#16A34A]/10 font-heading text-sm font-bold text-[#15803D]"
                >
                  {initials}
                </span>
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 text-sm font-semibold text-[#0F172A]">
                    <span className="truncate">{name}</span>
                    <BadgeCheck
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-[#16A34A]"
                    />
                  </p>
                  <p className="truncate text-xs text-[#64748B]">
                    {role} · {location}
                  </p>
                </div>
              </div>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}
