import type { Metadata } from "next";

import { ProfilePage } from "@/components/profile/ProfilePage";

export const metadata: Metadata = {
  title: "Seller Profile",
  description: "Manage your seller account name and profile photo.",
};

export const dynamic = "force-dynamic";

export default function SellerProfilePage() {
  return (
    <ProfilePage
      title="Seller Profile"
      description="Update your name and profile photo for your seller account."
    />
  );
}
