import type { Metadata } from "next";

import { ProfilePage } from "@/components/profile/ProfilePage";

export const metadata: Metadata = {
  title: "Seller Profile",
  description:
    "Manage your seller account contact and business details, name, and profile photo.",
};

export const dynamic = "force-dynamic";

export default function SellerProfilePage() {
  return (
    <ProfilePage
      variant="seller"
      title="Seller Profile"
      description="Manage your personal, contact, and business details for your seller account."
    />
  );
}
