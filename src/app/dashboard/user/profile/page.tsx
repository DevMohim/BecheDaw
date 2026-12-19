import type { Metadata } from "next";

import { ProfilePage } from "@/components/profile/ProfilePage";

export const metadata: Metadata = {
  title: "My Profile",
  description:
    "Manage your BecheDaw account name, profile photo, phone number, and address.",
};

export const dynamic = "force-dynamic";

export default function UserProfilePage() {
  return (
    <ProfilePage
      title="My Profile"
      description="Update your name, profile photo, phone number, and address for your BecheDaw account."
    />
  );
}
