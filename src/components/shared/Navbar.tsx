"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Recycle, Search } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Browse Listings", href: "/listings" },
  { label: "Categories", href: "/categories" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function Brand() {
  return (
    <Link
      href="/"
      className="group flex shrink-0 items-center gap-2.5 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A]/40"
      aria-label="BecheDaw.com home"
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#16A34A] text-white shadow-sm transition-colors group-hover:bg-[#15803D]">
        <Recycle className="h-5 w-5" strokeWidth={2.25} />
      </span>
      <span className="font-heading text-lg font-extrabold tracking-tight text-[#0F172A] sm:text-xl">
        BecheDaw
        <span className="text-[#16A34A]">.com</span>
      </span>
    </Link>
  );
}

function SearchForm({
  id,
  className,
  onSubmitted,
}: {
  id: string;
  className?: string;
  onSubmitted?: () => void;
}) {
  return (
    <form
      action="/listings"
      method="GET"
      role="search"
      onSubmit={onSubmitted}
      className={cn("relative min-w-0", className)}
    >
      <label htmlFor={id} className="sr-only">
        Search products
      </label>
      <Search
        className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]"
        aria-hidden="true"
      />
      <input
        id={id}
        type="search"
        name="search"
        placeholder="Search products..."
        autoComplete="off"
        className="h-10 w-full min-w-0 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] pr-3 pl-9 text-sm text-[#0F172A] placeholder:text-[#64748B] transition-all outline-none focus:border-[#16A34A] focus:bg-white focus:ring-2 focus:ring-[#16A34A]/20"
      />
    </form>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#E2E8F0] bg-white/90 shadow-sm backdrop-blur-md supports-backdrop-filter:bg-white/80">
      <nav
        className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:h-18 lg:gap-4 lg:px-8 xl:gap-6"
        aria-label="Main navigation"
      >
        <Brand />

        {/* Desktop links */}
        <ul className="hidden shrink-0 items-center gap-0 lg:flex lg:ml-18 ">
          {navLinks.map((link) => {
            const active = isActivePath(pathname, link.href);
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative rounded-xl px-1.5 py-2 text-[13px] font-medium whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A]/40 xl:px-2.5 xl:text-sm",
                    active
                      ? "text-[#16A34A] after:absolute after:inset-x-1.5 after:-bottom-px xl:after:inset-x-2.5 after:h-0.5 after:rounded-full after:bg-[#16A34A]"
                      : "text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A]",
                  )}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Desktop search */}
        <SearchForm
          id="navbar-search"
          className="ml-auto hidden w-36 shrink md:block xl:w-56"
        />

        {/* Desktop actions */}
        <div className="hidden shrink-0 items-center gap-2 md:flex xl:gap-2.5">
          <Link
            href="/login"
            className="inline-flex h-10 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white px-3.5 text-[13px] font-semibold whitespace-nowrap text-[#0F172A] transition-colors hover:border-[#16A34A] hover:text-[#16A34A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A]/40 xl:px-4 xl:text-sm"
          >
            Login
          </Link>
          <Link
            href="/register"
            className="inline-flex h-10 items-center justify-center rounded-xl bg-[#16A34A] px-3.5 text-[13px] font-semibold whitespace-nowrap text-white shadow-sm transition-colors hover:bg-[#15803D] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A]/40 focus-visible:ring-offset-2 xl:px-4 xl:text-sm"
          >
            Register
          </Link>
        </div>

        {/* Mobile trigger */}
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <button
              type="button"
              className="ml-auto inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-[#0F172A] transition-colors hover:bg-[#F8FAFC] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A]/40 md:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </SheetTrigger>

          <SheetContent side="right" className="w-[320px] max-w-[85vw] sm:w-90">
            <SheetHeader className="border-b border-[#E2E8F0] pr-14 text-left">
              <SheetTitle>
                <Brand />
              </SheetTitle>
            </SheetHeader>

            <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-5 pb-6">
              <SearchForm
                id="mobile-search"
                onSubmitted={() => setMobileOpen(false)}
              />

              <ul className="flex flex-col gap-1">
                {navLinks.map((link) => {
                  const active = isActivePath(pathname, link.href);
                  return (
                    <li key={link.href}>
                      <SheetClose asChild>
                        <Link
                          href={link.href}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex items-center rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                            active
                              ? "bg-[#16A34A]/10 text-[#16A34A]"
                              : "text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A]",
                          )}
                        >
                          {link.label}
                        </Link>
                      </SheetClose>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-auto flex flex-col gap-2.5 border-t border-[#E2E8F0] pt-5">
                <SheetClose asChild>
                  <Link
                    href="/login"
                    className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-sm font-semibold text-[#0F172A] transition-colors hover:border-[#16A34A] hover:text-[#16A34A]"
                  >
                    Login
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link
                    href="/register"
                    className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-[#16A34A] text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#15803D]"
                  >
                    Register
                  </Link>
                </SheetClose>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </nav>
    </header>
  );
}
