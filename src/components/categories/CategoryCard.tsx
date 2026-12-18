"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";

import type { PublicCategory } from "@/lib/apiActions/category/category.action";
import { cn } from "@/lib/utils";
import { CategoryGlyph } from "./category-icons";

function CategoryArtwork({ category }: { category: PublicCategory }) {
  if (category.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={category.image}
        alt=""
        loading="lazy"
        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#F0FDF4]"
    >
      <span className="absolute -top-10 -left-8 h-28 w-28 rounded-full bg-[#DCFCE7]/70" />
      <span className="absolute -right-6 -bottom-10 h-32 w-32 rounded-full border border-[#16A34A]/10 bg-[#DCFCE7]/50" />
      <span className="relative flex h-16 w-16 items-center justify-center rounded-xl border border-[#16A34A]/15 bg-white text-[#16A34A] shadow-sm transition-transform duration-300 group-hover:-translate-y-0.5">
        <CategoryGlyph
          slug={category.slug}
          className="h-8 w-8"
          strokeWidth={1.75}
        />
      </span>
    </div>
  );
}

export function CategoryCard({
  category,
  index = 0,
}: {
  category: PublicCategory;
  index?: number;
}) {
  const reduceMotion = useReducedMotion();
  const hasListings = category.listingCount > 0;
  const countLabel = `${category.listingCount} ${
    category.listingCount === 1 ? "listing" : "listings"
  }`;
  const description =
    category.description.trim() || "Explore pre-owned finds in this category.";

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.35,
        delay: Math.min(index, 8) * 0.035,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={
        reduceMotion
          ? undefined
          : { y: -3, transition: { duration: 0.2, delay: 0 } }
      }
      className="h-full"
    >
      <Link
        href={`/categories/${encodeURIComponent(category.slug)}`}
        className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-sm transition-[border-color,box-shadow] duration-200 hover:border-[#16A34A]/35 hover:shadow-md focus-visible:ring-2 focus-visible:ring-[#16A34A]/40 focus-visible:ring-offset-2 focus-visible:outline-none"
      >
        <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-[#F1F5F9]">
          <CategoryArtwork category={category} />
        </div>

        <div className="flex flex-1 flex-col p-4 sm:p-5">
          <h2 className="line-clamp-2 font-heading text-base leading-snug font-bold text-[#0F172A] transition-colors group-hover:text-[#15803D] sm:text-lg">
            {category.name}
          </h2>
          <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-[#64748B]">
            {description}
          </p>

          <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#E2E8F0] pt-4">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
                hasListings
                  ? "bg-[#F0FDF4] text-[#15803D]"
                  : "bg-[#F1F5F9] text-[#64748B]",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  hasListings ? "bg-[#16A34A]" : "bg-[#94A3B8]",
                )}
              />
              {countLabel}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#16A34A] transition-colors group-hover:text-[#15803D]">
              Explore
              <ArrowRight
                aria-hidden="true"
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
