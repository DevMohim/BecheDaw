import type { Metadata } from "next";

import AuthShell from "@/components/auth/AuthShell";
import LoginForm from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Login",
  description: "Sign in to your BecheDaw account to buy and sell pre-owned goods.",
};

interface LoginPageProps {
  searchParams: Promise<{
    registered?: string | string[];
    email?: string | string[];
    error?: string | string[];
  }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const query = await searchParams;
  const registered =
    typeof query.registered === "string" ? query.registered : undefined;
  const email =
    typeof query.email === "string" ? query.email.slice(0, 254) : undefined;
  const oauthError =
    typeof query.error === "string" ? query.error.slice(0, 100) : undefined;

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Login to manage your orders, wishlist, and listings."
    >
      <LoginForm
        registered={registered}
        email={email}
        oauthError={oauthError}
      />
    </AuthShell>
  );
}
