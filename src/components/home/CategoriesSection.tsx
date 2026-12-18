"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import {
  Bike,
  Smartphone,
  Sofa,
  ArrowUpRight,
  type LucideIcon,
  Home,
  Computer
} from "lucide-react";

type Category = {
  slug: string;
  name: string;
  description: string;
  image: string;
  icon: LucideIcon;
};

// পরে backend থেকে data আসলে এই array-র জায়গায় API response বসবে
const categories: Category[] = [
//   {
//     slug: "baby-kids",
//     name: "Baby & Kids",
//     description: "Baby shirt , pant, sports accesories",
//     image: "/images/categories/baby.png",
//     icon: Baby,
//   },
  {
    slug: "mobile-phones",
    name: "Mobile Phones",
    description: "All kind of mobile phone and accesories",
    image: "/images/categories/mobile.jpg",
    icon: Smartphone,
  },
//   {
//     slug: "beauty-health",
//     name: "Beauty & Health",
//     description: "Beauty and Health gain accesories",
//     image: "/images/categories/beauty.jpg",
//     icon: Package,
//   },
  {
    slug: "computers-accessories",
    name: "Computer & Accessories",
    description: "Computer, laptops & gadgets",
    image: "/images/categories/computer.jpg",
    icon: Computer,
  },
  {
    slug: "electronics",
    name: "Electronics",
    description: "Phones, laptops, cameras, audio and other gadgets",
    image: "/images/categories/electronics.jpg",
    icon: Smartphone,
  },
  {
    slug: "furniture",
    name: "Furniture",
    description: "Sofas, tables & décor",
    image: "/images/categories/furniture.jpg",
    icon: Sofa,
  },
//   {
//     slug: "books-education",
//     name: "Books & Education",
//     description: "Textbooks & novels",
//     image: "/images/categories/books.jpg",
//     icon: BookOpen,
//   },
//   {
//     slug: "fashion-clothing",
//     name: "Fashion",
//     description: "Clothing & accessories",
//     image: "/images/categories/fashion.jpg",
//     icon: Shirt,
//   },
  {
    slug: "home-living",
    name: "Home & Living",
    description: "Bed, sofa , others",
    image: "/images/categories/home.jpg",
    icon: Home,
  },
//   {
//     slug: "kitchen",
//     name: "Kitchen",
//     description: "Appliances & cookware",
//     image: "/images/categories/kitchen.jpg",
//     icon: Utensils,
//   },
//   {
//     slug: "sports-fitness",
//     name: "Sports",
//     description: "fitness gear",
//     image: "/images/categories/fitness.jpg",
//     icon: Dumbbell,
//   },
  {
    slug: "vehicles",
    name: "Vehicles",
    description: "Bikes, Car and Cycle gear",
    image: "/images/categories/sports.jpg",
    icon: Bike,
  },
];

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" as const },
  },
};

export default function CategorySection() {
  return (
    <section className="bg-[#F8FAFC] py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-sm font-semibold uppercase tracking-wider text-[#16A34A]">
              Categories
            </span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl">
              Find what you need
            </h2>
            <p className="mt-3 max-w-xl text-base text-[#64748B]">
              Explore pre-owned items across popular categories and find your
              next great deal.
            </p>
          </div>

          <Link
            href="/categories"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D] transition-colors hover:text-[#16A34A]"
          >
            View all categories
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        {/* One-line row: horizontal scroll on small screens, 6 columns on large */}
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-5 lg:grid lg:grid-cols-6 lg:overflow-visible"
        >
          {categories.map(({ slug, name, description, image, icon: Icon }) => (
            <motion.div
              key={slug}
              variants={item}
              className="h-full w-[160px] flex-shrink-0 snap-start sm:w-[180px] lg:w-auto"
            >
              <Link
                href={`/categories/${slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#16A34A]/40 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] focus-visible:ring-offset-2"
              >
                {/* Square image container */}
                <div className="relative aspect-square w-full overflow-hidden bg-[#E2E8F0]">
                  <Image
                    src={image}
                    alt={`${name} category`}
                    fill
                    sizes="(max-width: 640px) 160px, (max-width: 1024px) 180px, 16vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                  <div className="absolute bottom-2 left-2 flex h-8 w-8 items-center justify-center rounded-lg bg-white shadow-sm">
                    <Icon className="h-4 w-4 text-[#16A34A]" />
                  </div>
                </div>

                {/* Content */}
                <div className="flex flex-1 items-center justify-between gap-2 p-3">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-[#0F172A]">
                      {name}
                    </h3>
                    <p className="mt-0.5 truncate text-xs text-[#64748B]">
                      {description}
                    </p>
                  </div>
                  <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-[#16A34A]/10 text-[#15803D] transition-colors group-hover:bg-[#16A34A] group-hover:text-white">
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
