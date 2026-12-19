import type { Metadata } from "next";

import { ProfilePage } from "@/components/profile/ProfilePage";

export const metadata: Metadata = {
  title: "Admin Profile",
  description: "Manage your admin account name and profile photo.",
};

export const dynamic = "force-dynamic";

export default function AdminProfilePage() {
  return (
    <ProfilePage
      title="Admin Profile"
      description="Update your name and profile photo for your admin account."
    />
  );
}
