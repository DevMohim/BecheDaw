import Link from "next/link";
import { Home, LogIn, ShieldAlert } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-[#F8FAFC] px-4 py-16">
      <div className="w-full max-w-lg rounded-xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm sm:p-10">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-xl bg-[#F59E0B]/10 text-[#B45309]">
          <ShieldAlert aria-hidden="true" className="h-8 w-8" />
        </span>
        <p className="mt-6 font-heading text-xs font-bold tracking-widest text-[#B45309] uppercase">
          Error 401
        </p>
        <h1 className="mt-2 font-heading text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl">
          Sign in required
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#64748B]">
          You need to sign in to view this page. Please sign in with your
          BecheDaw account or return to the home page.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Button asChild>
            <Link href="/login">
              <LogIn aria-hidden="true" className="h-4 w-4" />
              Sign in
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/">
              <Home aria-hidden="true" className="h-4 w-4" />
              Return Home
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
