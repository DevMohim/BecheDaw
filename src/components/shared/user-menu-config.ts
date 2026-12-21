import type { LucideIcon } from "lucide-react";
import { LayoutDashboard, Package, Settings, ShoppingBag } from "lucide-react";

export type UserRole = "admin" | "seller" | "user";

export interface SessionUser {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: string | null;
  sellerStatus?: string | null;
}

export interface RoleLink {
  label: string;
  href: string;
  icon: LucideIcon;
}

export function normalizeRole(role?: string | null): UserRole {
  if (role === "admin" || role === "seller" || role === "user") return role;
  return "user";
}

export function getRoleLinks(
  role?: string | null,
  sellerStatus?: string | null,
): RoleLink[] {
  let normalized = normalizeRole(role);
  // Sellers only get seller dashboard links once an admin approved them;
  // pending/rejected sellers keep the regular buyer links.
  if (normalized === "seller" && sellerStatus !== "approved") {
    normalized = "user";
  }
  const links: RoleLink[] = [];

  if (normalized === "admin") {
    links.push(
      { label: "Dashboard", href: "/dashboard/admin", icon: LayoutDashboard },
      { label: "My Orders", href: "/dashboard/admin/orders", icon: ShoppingBag },
      { label: "Profile Settings", href: "/dashboard/admin/profile", icon: Settings },
    );
    return links;
  }

  if (normalized === "seller") {
    links.push(
      { label: "Dashboard", href: "/dashboard/seller", icon: LayoutDashboard },
      {
        label: "My Listings",
        href: "/dashboard/seller/listings",
        icon: Package,
      },
      {
        label: "My Orders",
        href: "/dashboard/seller/purchases",
        icon: ShoppingBag,
      },
      { label: "Profile Settings", href: "/dashboard/seller/profile", icon: Settings },
    );
    return links;
  }

  links.push(
    { label: "Dashboard", href: "/dashboard/user", icon: LayoutDashboard },
    { label: "My Orders", href: "/dashboard/user/orders", icon: ShoppingBag },
    { label: "Profile Settings", href: "/dashboard/user/profile", icon: Settings },
  );
  return links;
}

export function getInitials(name?: string | null): string {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function roleBadgeClass(role?: string | null): string {
  const normalized = normalizeRole(role);
  if (normalized === "admin") return "bg-[#F59E0B]/15 text-amber-700";
  if (normalized === "seller") return "bg-[#16A34A]/10 text-[#15803D]";
  return "bg-[#F1F5F9] text-[#475569]";
}

export function roleLabel(role?: string | null): string {
  const normalized = normalizeRole(role);
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}
