import Link from "next/link";
import { FolderX } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function CategoryNotFound() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg rounded-xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-xl bg-[#F0FDF4] text-[#16A34A]">
          <FolderX className="h-8 w-8" />
        </span>
        <p className="mt-5 text-xs font-semibold tracking-[0.16em] text-[#15803D] uppercase">
          Category not found
        </p>
        <h1 className="mt-2 font-heading text-2xl font-extrabold tracking-tight text-[#0F172A]">
          We couldn&apos;t find that category
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#64748B]">
          It may have been removed or is no longer active. Explore the other
          categories to keep browsing pre-owned finds on BecheDaw.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <Button asChild>
            <Link href="/categories">Browse categories</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/listings">Browse all listings</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
