"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import {
  ArrowLeft,
  Bookmark,
  ClipboardList,
  FolderTree,
  LayoutDashboard,
  ListPlus,
  Menu,
  Package,
  Receipt,
  Recycle,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  Users,
} from "lucide-react";

import { cn } from "@/lib/utils";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  normalizeRole,
  roleBadgeClass,
  roleLabel,
  type SessionUser,
  type UserRole,
} from "@/components/shared/user-menu-config";

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  exact?: boolean;
}

function getNavItems(role: UserRole, sellerStatus?: string | null): NavItem[] {
  if (role === "admin") {
    return [
      { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard, exact: true },
      { label: "Manage Users", href: "/dashboard/admin/users", icon: Users },
      { label: "Manage Sellers", href: "/dashboard/admin/sellers", icon: ShieldCheck },
      { label: "Manage Listings", href: "/dashboard/admin/listings", icon: Package },
      { label: "Categories", href: "/dashboard/admin/categories", icon: FolderTree },
      { label: "Orders", href: "/dashboard/admin/orders", icon: ClipboardList },
      { label: "Transactions", href: "/dashboard/admin/transactions", icon: Receipt },
      { label: "Reviews", href: "/dashboard/admin/reviews", icon: Star },
      { label: "Profile", href: "/dashboard/admin/profile", icon: Settings },
    ];
  }

  if (role === "seller") {
    const base: NavItem[] = [
      { label: "Overview", href: "/dashboard/seller", icon: LayoutDashboard, exact: true },
    ];
    if (sellerStatus !== "approved") return base;
    return [
      ...base,
      { label: "My Listings", href: "/dashboard/seller/listings", icon: Package },
      { label: "Create Listing", href: "/dashboard/seller/listings/create", icon: ListPlus },
      { label: "My Sales", href: "/dashboard/seller/sales", icon: Store },
      { label: "My Purchases", href: "/dashboard/seller/purchases", icon: ShoppingBag },
      { label: "Profile", href: "/dashboard/seller/profile", icon: Settings },
    ];
  }

  return [
    { label: "Overview", href: "/dashboard/user", icon: LayoutDashboard, exact: true },
    { label: "My Orders", href: "/dashboard/user/orders", icon: ShoppingBag },
    { label: "Wishlist", href: "/dashboard/user/wishlist", icon: Bookmark },
    { label: "My Reviews", href: "/dashboard/user/reviews", icon: Star },
    { label: "Become a Seller", href: "/dashboard/user/become-seller", icon: Store },
    { label: "Profile", href: "/dashboard/user/profile", icon: Settings },
  ];
}

function isActive(pathname: string, item: NavItem) {
  if (pathname === item.href) return true;
  if (item.exact) return false;
  // "My Listings" should not stay active on the "Create Listing" route.
  if (
    item.href.endsWith("/listings") &&
    pathname.startsWith(`${item.href}/create`)
  ) {
    return false;
  }
  return pathname.startsWith(`${item.href}/`);
}

function SidebarContent({
  user,
  pathname,
  onNavigate,
}: {
  user: SessionUser;
  pathname: string;
  onNavigate?: () => void;
}) {
  const role = normalizeRole(user.role);
  const items = getNavItems(role, user.sellerStatus);
  const isPendingSeller = role === "seller" && user.sellerStatus !== "approved";

  return (
    <div className="flex h-full flex-col">
      {/* Brand header */}
      <div className="flex items-center gap-2.5 border-b border-[#E2E8F0] px-4 py-4">
        <Link
          href="/"
          onClick={onNavigate}
          className="group flex min-w-0 items-center gap-2.5 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A]/40"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#16A34A] text-white shadow-sm transition-colors group-hover:bg-[#15803D]">
            <Recycle className="h-5 w-5" strokeWidth={2.25} />
          </span>
          <span className="truncate font-heading text-base font-extrabold tracking-tight text-[#0F172A]">
            BecheDaw<span className="text-[#16A34A]">.com</span>
          </span>
        </Link>
        <span
          className={cn(
            "ml-auto shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase",
            roleBadgeClass(role),
          )}
        >
          {roleLabel(role)}
        </span>
      </div>

      {/* Navigation */}
      <nav
        className="flex-1 overflow-y-auto px-3 py-4"
        aria-label="Dashboard navigation"
      >
        {isPendingSeller ? (
          <p className="mb-3 rounded-xl border border-[#F59E0B]/25 bg-[#F59E0B]/8 px-3 py-2 text-[11px] leading-relaxed font-medium text-amber-700">
            Your seller application is pending approval. Listing tools unlock
            once approved.
          </p>
        ) : null}

        <ul className="flex flex-col gap-1">
          {items.map(({ label, href, icon: Icon, exact }) => {
            const active = isActive(pathname, { label, href, icon: Icon, exact });
            return (
              <li key={href}>
                <Link
                  href={href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A]/40",
                    active
                      ? "bg-[#16A34A]/10 text-[#15803D]"
                      : "text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A]",
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0 transition-colors",
                      active
                        ? "text-[#16A34A]"
                        : "text-[#64748B] group-hover:text-[#0F172A]",
                    )}
                  />
                  <span className="truncate">{label}</span>
                  {active ? (
                    <span
                      aria-hidden="true"
                      className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-[#16A34A]"
                    />
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="border-t border-[#E2E8F0] p-3">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-[#64748B] transition-colors hover:bg-[#F8FAFC] hover:text-[#0F172A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A]/40"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" />
          Back to Marketplace
        </Link>
      </div>
    </div>
  );
}

export default function DashboardSidebar({ user }: { user: SessionUser }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-64 shrink-0 border-r border-[#E2E8F0] bg-white lg:block">
        <SidebarContent user={user} pathname={pathname} />
      </aside>

      {/* Mobile top bar + Sheet drawer */}
      <div className="sticky top-16 z-40 flex h-14 items-center gap-3 border-b border-[#E2E8F0] bg-white/95 px-4 backdrop-blur-md lg:hidden">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <button
              type="button"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-[#0F172A] transition-colors hover:bg-[#F8FAFC] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A]/40"
              aria-label="Open dashboard menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </SheetTrigger>
          <SheetContent
            side="left"
            className="w-70 max-w-[85vw] gap-0 border-r border-[#E2E8F0] p-0"
          >
            <SheetHeader className="sr-only">
              <SheetTitle>Dashboard navigation</SheetTitle>
            </SheetHeader>
            <SidebarContent
              user={user}
              pathname={pathname}
              onNavigate={() => setMobileOpen(false)}
            />
          </SheetContent>
        </Sheet>

        <Link
          href="/"
          className="flex min-w-0 items-center gap-2 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A]/40"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#16A34A] text-white">
            <Recycle className="h-4 w-4" strokeWidth={2.25} />
          </span>
          <span className="truncate font-heading text-sm font-extrabold tracking-tight text-[#0F172A]">
            BecheDaw<span className="text-[#16A34A]">.com</span>
          </span>
        </Link>
      </div>
    </>
  );
}
