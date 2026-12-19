import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { TriangleAlert } from "lucide-react";

import { auth } from "@/lib/auth";
import { getMySellerApplication } from "@/lib/apiActions/sellerApplication/sellerApplication.action";
import BecomeSellerForm from "@/components/dashboard/BecomeSellerForm";
import { RetryButton } from "@/components/shared/RetryButton";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = { title: "Become a Seller" };

export const dynamic = "force-dynamic";

export default async function BecomeSellerPage() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user) {
    redirect("/login");
  }

  const user = session.user as typeof session.user & {
    role?: string | null;
    sellerStatus?: string | null;
  };

  if (user.role === "admin") {
    redirect("/dashboard/admin");
  }

  // Sellers (approved or legacy pending/rejected accounts) use the seller
  // dashboard's own approval-status screen.
  if (user.role === "seller") {
    redirect("/dashboard/seller");
  }

  const result = await getMySellerApplication();

  if (!result.success) {
    if (result.code === "UNAUTHORIZED") {
      redirect("/login");
    }

    return (
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:py-16">
        <Card>
          <CardContent className="flex flex-col items-center px-6 py-12 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-600">
              <TriangleAlert className="h-7 w-7" aria-hidden="true" />
            </span>
            <h1 className="mt-4 font-heading text-lg font-bold text-[#0F172A]">
              Couldn&apos;t load your application
            </h1>
            <p className="mt-1 max-w-md text-sm text-[#64748B]">
              {result.message}
            </p>
            <RetryButton className="mt-5" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return <BecomeSellerForm initialApplication={result.data} />;
}
