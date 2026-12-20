import Link from "next/link";
import { Ban, Home, LayoutDashboard } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function ForbiddenPage() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-[#F8FAFC] px-4 py-16">
      <div className="w-full max-w-lg rounded-xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm sm:p-10">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-xl bg-red-50 text-red-600">
          <Ban aria-hidden="true" className="h-8 w-8" />
        </span>
        <p className="mt-6 font-heading text-xs font-bold tracking-widest text-red-600 uppercase">
          Error 403
        </p>
        <h1 className="mt-2 font-heading text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl">
          Access denied
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#64748B]">
          You don&apos;t have permission to view this page. If you believe this
          is a mistake, contact BecheDaw support or return to your dashboard.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Button asChild>
            <Link href="/">
              <Home aria-hidden="true" className="h-4 w-4" />
              Return Home
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/dashboard">
              <LayoutDashboard aria-hidden="true" className="h-4 w-4" />
              Go to Dashboard
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
