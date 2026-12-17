import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { auth } from "@/lib/auth";
import { getCategories } from "@/lib/apiActions.ts/listing/listing.action";
import CreateListingForm from "@/components/dashboard/CreateListingForm";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = { title: "Create Listing" };

export default async function CreateListingPage() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user) {
    redirect("/login");
  }

  const user = session.user as typeof session.user & {
    role?: string | null;
    sellerStatus?: string | null;
  };

  if (user.role !== "seller") {
    redirect("/dashboard");
  }

  if (user.sellerStatus !== "approved") {
    redirect("/dashboard/seller");
  }

  const categories = await getCategories();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-heading text-2xl font-bold tracking-tight text-[#0F172A]">
              Create Listing
            </h1>
            <Badge variant="default">Approved Seller</Badge>
          </div>
          <p className="mt-1 text-sm text-[#64748B]">
            Add photos and details for your item. New listings are reviewed by
            an admin before going live.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/dashboard/seller/listings">
            <ArrowLeft className="h-4 w-4" />
            Back to listings
          </Link>
        </Button>
      </div>

      <Card className="mx-auto max-w-3xl">
        <CardContent className="pt-5">
          <CreateListingForm categories={categories} />
        </CardContent>
      </Card>
    </div>
  );
}
