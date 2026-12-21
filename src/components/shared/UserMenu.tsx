"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, Loader2, LogOut } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import UserAvatar from "./UserAvatar";
import {
  getRoleLinks,
  roleBadgeClass,
  roleLabel,
  type SessionUser,
} from "./user-menu-config";

export default function UserMenu({ user }: { user: SessionUser }) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const links = getRoleLinks(user.role, user.sellerStatus);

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
    toast.success("Logged out", {
      description: "You have been signed out successfully.",
    });
    router.push("/");
    router.refresh();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Open user menu"
          className="inline-flex items-center gap-1.5 rounded-full p-0.5 transition-shadow hover:ring-2 hover:ring-[#16A34A]/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A]/50"
        >
          <UserAvatar name={user.name} image={user.image} />
          <ChevronDown className="h-3.5 w-3.5 text-[#64748B]" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent className="w-64">
        <DropdownMenuLabel className="px-2 py-2 font-normal">
          <div className="flex items-center gap-2.5">
            <UserAvatar
              name={user.name}
              image={user.image}
              className="h-9 w-9"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate font-heading text-sm font-bold text-[#0F172A]">
                {user.name || "BecheDaw User"}
              </p>
              <p className="truncate text-xs text-[#64748B]">
                {user.email || ""}
              </p>
            </div>
          </div>
          <span
            className={cn(
              "mt-2 inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase",
              roleBadgeClass(user.role),
            )}
          >
            {roleLabel(user.role)}
          </span>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          {links.map(({ label, href, icon: Icon }) => (
            <DropdownMenuItem key={href} asChild>
              <Link href={href} className="w-full">
                <Icon />
                {label}
              </Link>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          variant="destructive"
          disabled={loggingOut}
          onSelect={(event) => {
            event.preventDefault();
            void handleLogout();
          }}
        >
          {loggingOut ? (
            <Loader2 className="animate-spin" />
          ) : (
            <LogOut />
          )}
          {loggingOut ? "Logging out..." : "Logout"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
