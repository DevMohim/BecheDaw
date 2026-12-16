import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import type { SessionUser } from "@/components/shared/user-menu-config";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Manage your BecheDaw account, orders, listings, and more.",
};

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/login");
  }

  const sessionUser = session.user as typeof session.user & {
    role?: string | null;
    sellerStatus?: string | null;
  };

  const user: SessionUser = {
    name: sessionUser.name,
    email: sessionUser.email,
    image: sessionUser.image,
    role: sessionUser.role ?? "user",
    sellerStatus: sessionUser.sellerStatus ?? null,
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col bg-[#F8FAFC] lg:flex-row">
      <DashboardSidebar user={user} />
      <div className="min-w-0 flex-1">
        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
