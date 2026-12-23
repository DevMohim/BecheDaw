"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, LogIn } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { authClient, signIn } from "@/lib/auth-client";
import { loginSchema, type LoginValues } from "@/lib/validations/auth";
import PasswordField from "./PasswordField";
import { TextField } from "@/components/ui/text-field";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.81Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.88-3.01c-1.08.72-2.45 1.15-4.06 1.15-3.13 0-5.78-2.11-6.72-4.95H1.27v3.11A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.28V6.61H1.27A12 12 0 0 0 0 12c0 1.94.46 3.77 1.27 5.39l4.01-3.11Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.61l4.01 3.11C6.22 6.88 8.87 4.77 12 4.77Z"
      />
    </svg>
  );
}

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  unable_to_link_account:
    "We couldn't link that Google account. Please try again or sign in with email and password.",
  account_not_linked:
    "This email is already registered. Sign in with your password first, then connect Google from your profile.",
  account_already_linked_to_different_user:
    "That Google account is already linked to a different BecheDaw account.",
  email_not_found:
    "Your Google account did not share an email address. Please use another sign-in method.",
  email_not_verified:
    "Your Google email address is not verified.",
  access_denied:
    "Google sign-in was cancelled. Please try again.",
};

function oauthErrorMessage(code: string) {
  return (
    OAUTH_ERROR_MESSAGES[code] ??
    "Google sign-in failed. Please try again."
  );
}

interface LoginFormProps {
  /** Set after registration redirects here: "user" or "seller". */
  registered?: string;
  email?: string;
  /** Error code appended by Better Auth when an OAuth callback fails. */
  oauthError?: string;
}

export default function LoginForm({
  registered,
  email,
  oauthError,
}: LoginFormProps) {
  const router = useRouter();
  const [status, setStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(() => {
    if (oauthError) {
      return { type: "error", text: oauthErrorMessage(oauthError) };
    }

    if (registered === "seller") {
      return {
        type: "success",
        text: "Seller account created. Your application is pending admin approval — sign in to track it.",
      };
    }

    if (registered === "user") {
      return {
        type: "success",
        text: "Account created successfully. Please sign in to continue.",
      };
    }

    return null;
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: { email: email ?? "", password: "" },
  });

  const onSubmit = async (values: LoginValues) => {
    setStatus(null);

    const { error } = await authClient.signIn.email({
      email: values.email,
      password: values.password,
    });

    if (error) {
      const err = error as { message?: string; status?: number };
      const message =
        err.message ||
        (typeof err.status === "number" && err.status >= 500
          ? `Login failed because the server returned an error (${err.status}). Please try again later.`
          : !err.status
            ? "Could not reach the login server. Please check your connection and try again."
            : "Invalid email or password. Please try again.");
      console.error("Login error:", error);
      setStatus({ type: "error", text: message });
      toast.error("Login failed", { description: message });
      return;
    }

    setStatus({
      type: "success",
      text: `Welcome back! You are logged in as ${values.email}.`,
    });
    toast.success("Login successful", {
      description: "Welcome back to BecheDaw.",
    });
    reset();

    const callbackUrl = new URLSearchParams(window.location.search).get(
      "callbackUrl",
    );
    const destination =
      callbackUrl &&
      callbackUrl.startsWith("/") &&
      !callbackUrl.startsWith("//")
        ? callbackUrl
        : "/";

    router.push(destination);
    router.refresh();
  };

  const handleGoogle = async () => {
    const { error } = await signIn.social({
      provider: "google",
      callbackURL: "/",
      // Keep OAuth callback failures (e.g. unable_to_link_account) on the
      // login form instead of sending users to Better Auth's generic /error page.
      errorCallbackURL: "/login",
    });

    if (error) {
      console.error("Google sign-in error:", error);
      const message =
        (error as { message?: string }).message ||
        "Google sign-in failed. Please try again.";
      setStatus({ type: "error", text: message });
      toast.error("Google sign-in failed", { description: message });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {status ? (
        <div
          role="status"
          className={cn(
            "rounded-xl border px-3.5 py-3 text-xs leading-relaxed font-medium",
            status.type === "success"
              ? "border-[#16A34A]/25 bg-[#16A34A]/5 text-[#15803D]"
              : "border-red-300 bg-red-50 text-red-700",
          )}
        >
          {status.text}
        </div>
      ) : null}

      <TextField
        id="login-email"
        label="Email"
        type="email"
        inputMode="email"
        autoComplete="email"
        placeholder="you@example.com"
        error={errors.email?.message}
        {...register("email")}
      />

      <div className="space-y-1.5">
        <PasswordField
          id="login-password"
          label="Password"
          autoComplete="current-password"
          placeholder="Enter your password"
          error={errors.password?.message}
          {...register("password")}
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#16A34A] text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#15803D] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A]/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Signing in...
          </>
        ) : (
          <>
            <LogIn className="h-4 w-4" />
            Login
          </>
        )}
      </button>

      <div className="relative py-1">
        <div className="absolute inset-0 flex items-center" aria-hidden="true">
          <span className="w-full border-t border-[#E2E8F0]" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-white px-3 text-xs text-[#64748B]">
            or continue with
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={handleGoogle}
        className="inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-[#E2E8F0] bg-white text-sm font-semibold text-[#0F172A] transition-colors hover:border-[#16A34A] hover:bg-[#F8FAFC] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A]/40"
      >
        <GoogleIcon />
        Continue with Google
      </button>

      <p className="pt-1 text-center text-sm text-[#64748B]">
        Don&apos;t have an account?{" "}
        <Link
          href="/register"
          className="rounded font-semibold text-[#16A34A] transition-colors hover:text-[#15803D] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A]/40"
        >
          Register
        </Link>
      </p>
    </form>
  );
}
