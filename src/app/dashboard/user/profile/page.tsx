import type { Metadata } from "next";

import { ProfilePage } from "@/components/profile/ProfilePage";

export const metadata: Metadata = {
  title: "My Profile",
  description: "Manage your BecheDaw account name and profile photo.",
};

export const dynamic = "force-dynamic";

export default function UserProfilePage() {
  return (
    <ProfilePage
      title="My Profile"
      description="Update your name and profile photo for your BecheDaw account."
    />
  );
}
