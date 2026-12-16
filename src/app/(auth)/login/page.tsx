import type { Metadata } from "next";

import AuthShell from "@/components/auth/AuthShell";
import LoginForm from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Login",
  description: "Sign in to your BecheDaw account to buy and sell pre-owned goods.",
};

export default function LoginPage() {
  return (
    <AuthShell
      title="Welcome back"
      subtitle="Login to manage your orders, wishlist, and listings."
    >
      <LoginForm />
    </AuthShell>
  );
}
