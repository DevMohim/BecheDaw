import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { ProfileForm } from "./ProfileForm";

/**
 * Shared server shell for the admin, seller, and user profile routes.
 * The user is always taken from the current Better Auth session.
 */
export async function ProfilePage({
  title = "My Profile",
  description = "Manage your personal details and profile photo.",
}: {
  title?: string;
  description?: string;
}) {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user) {
    redirect("/login");
  }

  const sessionUser = session.user as typeof session.user & {
    role?: string | null;
    sellerStatus?: string | null;
    createdAt?: string | Date | null;
  };

  const rawCreatedAt = sessionUser.createdAt;
  const createdDate = rawCreatedAt ? new Date(rawCreatedAt) : null;
  const createdAt =
    createdDate && !Number.isNaN(createdDate.getTime())
      ? createdDate.toISOString()
      : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold tracking-tight text-[#0F172A]">
          {title}
        </h1>
        <p className="mt-1 text-sm text-[#64748B]">{description}</p>
      </div>

      <ProfileForm
        user={{
          name: sessionUser.name ?? "",
          email: sessionUser.email ?? "",
          image: sessionUser.image ?? null,
          role: sessionUser.role ?? "user",
          sellerStatus: sessionUser.sellerStatus ?? null,
          createdAt,
        }}
      />
    </div>
  );
}
