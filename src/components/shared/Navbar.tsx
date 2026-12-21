"use client";

import {
  Suspense,
  useRef,
  useState,
  type FormEvent,
  type RefObject,
} from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Loader2, LogOut, Menu, Recycle, Search } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { authClient, useSession } from "@/lib/auth-client";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import UserMenu from "./UserMenu";
import UserAvatar from "./UserAvatar";
import {
  getRoleLinks,
  roleBadgeClass,
  roleLabel,
} from "./user-menu-config";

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

interface SearchFormProps {
  id: string;
  className?: string;
  onSubmitted?: () => void;
}

function SearchFormView({
  id,
  className,
  onSubmitted,
  value,
  onChange,
  inputRef,
}: SearchFormProps & {
  value?: string;
  onChange?: (value: string) => void;
  inputRef?: RefObject<HTMLInputElement | null>;
}) {
  const router = useRouter();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // Works for both the controlled (hydrated) input and the static Suspense
    // fallback, where the value is read from the form itself.
    const formValue = value ?? String(new FormData(event.currentTarget).get("q") ?? "");
    const term = formValue.trim();

    onSubmitted?.();
    inputRef?.current?.blur();

    // A navbar search is a fresh global search: drop any other listing filters
    // and start from page 1.
    router.push(term ? `/listings?q=${encodeURIComponent(term)}` : "/listings");
  };

  return (
    <form
      action="/listings"
      method="GET"
      role="search"
      onSubmit={handleSubmit}
      className={cn("relative min-w-0", className)}
    >
      <label htmlFor={id} className="sr-only">
        Search listings by name or category
      </label>
      <Search
        className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]"
        aria-hidden="true"
      />
      <input
        ref={inputRef}
        id={id}
        type="search"
        name="q"
        value={value}
        onChange={onChange ? (event) => onChange(event.target.value) : undefined}
        placeholder="Search products or categories..."
        aria-label="Search listings by name or category"
        autoComplete="off"
        maxLength={100}
        className="h-10 w-full min-w-0 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] pr-3 pl-9 text-sm text-[#0F172A] placeholder:text-[#64748B] transition-all outline-none focus:border-[#16A34A] focus:bg-white focus:ring-2 focus:ring-[#16A34A]/20"
      />
    </form>
  );
}

function SearchFormInner(props: SearchFormProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlQuery = pathname === "/listings" ? (searchParams.get("q") ?? "") : "";
  const [value, setValue] = useState(urlQuery);
  const [prevUrlQuery, setPrevUrlQuery] = useState(urlQuery);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keep the navbar in sync with the active search (navbar submit, in-page
  // search box, back/forward, or navigating away from /listings).
  if (urlQuery !== prevUrlQuery) {
    setPrevUrlQuery(urlQuery);
    setValue(urlQuery);
  }

  return (
    <SearchFormView
      {...props}
      value={value}
      onChange={setValue}
      inputRef={inputRef}
    />
  );
}

function SearchForm(props: SearchFormProps) {
  // useSearchParams() requires a Suspense boundary in the root layout so
  // statically rendered routes can still be built.
  return (
    <Suspense fallback={<SearchFormView {...props} />}>
      <SearchFormInner {...props} />
    </Suspense>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const { data: session, isPending } = useSession();
  const user = session?.user ?? null;
  const roleLinks = user ? getRoleLinks(user.role, user.sellerStatus) : [];

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    const { error } = await authClient.signOut();
    if (error) {
      toast.error("Logout failed", {
        description: error.message || "Please try again.",
      });
      setLoggingOut(false);
      return;
    }
    setMobileOpen(false);
    toast.success("Logged out", {
      description: "You have been signed out successfully.",
    });
    router.push("/");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#E2E8F0] bg-white/90 shadow-sm backdrop-blur-md supports-backdrop-filter:bg-white/80">
      <nav
        className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:h-18 lg:gap-4 lg:px-8 xl:gap-6"
        aria-label="Main navigation"
      >
        <Brand />

        {/* Desktop links */}
        <ul className="hidden shrink-0 items-center gap-0 lg:ml-18 lg:flex">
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
                      ? "text-[#16A34A] after:absolute after:inset-x-1.5 after:-bottom-px after:h-0.5 after:rounded-full after:bg-[#16A34A] xl:after:inset-x-2.5"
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
          {isPending ? (
            <span
              className="inline-flex items-center gap-2"
              aria-label="Loading account"
            >
              <span className="h-5 w-12 animate-pulse rounded-full bg-[#E2E8F0]" />
              <span className="h-9 w-9 animate-pulse rounded-full bg-[#E2E8F0]" />
            </span>
          ) : user ? (
            <UserMenu user={user} />
          ) : (
            <>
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
            </>
          )}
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

              <div className="mt-auto border-t border-[#E2E8F0] pt-5">
                {isPending ? (
                  <div
                    className="flex flex-col gap-2.5"
                    aria-label="Loading account"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="h-10 w-10 animate-pulse rounded-full bg-[#E2E8F0]" />
                      <div className="flex-1 space-y-1.5">
                        <span className="block h-3 w-24 animate-pulse rounded-full bg-[#E2E8F0]" />
                        <span className="block h-2.5 w-32 animate-pulse rounded-full bg-[#E2E8F0]" />
                      </div>
                    </div>
                    <span className="block h-11 w-full animate-pulse rounded-xl bg-[#E2E8F0]" />
                  </div>
                ) : user ? (
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-2.5">
                      <UserAvatar
                        name={user.name}
                        image={user.image}
                        className="h-10 w-10"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-heading text-sm font-bold text-[#0F172A]">
                          {user.name || "BecheDaw User"}
                        </p>
                        <p className="truncate text-xs text-[#64748B]">
                          {user.email || ""}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase",
                          roleBadgeClass(user.role),
                        )}
                      >
                        {roleLabel(user.role)}
                      </span>
                    </div>

                    <ul className="flex flex-col gap-1">
                      {roleLinks.map(({ label, href, icon: Icon }) => (
                        <li key={href}>
                          <SheetClose asChild>
                            <Link
                              href={href}
                              className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-[#64748B] transition-colors hover:bg-[#F8FAFC] hover:text-[#0F172A]"
                            >
                              <Icon className="h-4 w-4" />
                              {label}
                            </Link>
                          </SheetClose>
                        </li>
                      ))}
                    </ul>

                    <button
                      type="button"
                      onClick={() => void handleLogout()}
                      disabled={loggingOut}
                      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 text-sm font-semibold text-red-600 transition-colors hover:bg-red-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400/40 disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      {loggingOut ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <LogOut className="h-4 w-4" />
                      )}
                      {loggingOut ? "Logging out..." : "Logout"}
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2.5">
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
                )}
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </nav>
    </header>
  );
}
