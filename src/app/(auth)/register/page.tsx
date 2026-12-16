import type { Metadata } from "next";

import AuthShell from "@/components/auth/AuthShell";
import RegisterForm from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Register",
  description:
    "Create a BecheDaw account to buy or sell pre-owned goods in your community.",
};

export default function RegisterPage() {
  return (
    <AuthShell
      title="Create your account"
      subtitle="Join BecheDaw as a buyer or apply to become a seller."
    >
      <RegisterForm />
    </AuthShell>
  );
}
