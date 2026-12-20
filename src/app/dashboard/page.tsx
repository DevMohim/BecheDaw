import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";

/**
 * `/dashboard` has no UI of its own: send each signed-in user to the
 * dashboard that matches their role.
 */
export default async function DashboardIndexPage() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user) {
    redirect("/login");
  }

  const user = session.user as typeof session.user & {
    role?: string | null;
  };

  if (user.role === "admin") {
    redirect("/dashboard/admin");
  }

  if (user.role === "seller") {
    redirect("/dashboard/seller");
  }

  redirect("/dashboard/user");
}
