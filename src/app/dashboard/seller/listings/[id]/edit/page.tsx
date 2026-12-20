import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Pencil, TriangleAlert } from "lucide-react";

import { auth } from "@/lib/auth";
import {
  getCategories,
  getMyListingById,
} from "@/lib/apiActions/listing/listing.action";
import EditListingForm from "@/components/dashboard/EditListingForm";
import { RetryButton } from "@/components/shared/RetryButton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = { title: "Edit Listing" };

type Props = {
  params: Promise<{ id: string }>;
};

export default async function EditListingPage({ params }: Props) {
  const { id } = await params;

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

  const [listingResult, categories] = await Promise.all([
    getMyListingById(id),
    getCategories(),
  ]);

  if (!listingResult.success) {
    if (listingResult.code === "NOT_FOUND") {
      notFound();
    }
    if (listingResult.code === "UNAUTHORIZED") {
      redirect("/login");
    }
    if (listingResult.code === "FORBIDDEN") {
      redirect("/dashboard/seller");
    }

    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-heading text-2xl font-bold tracking-tight text-[#0F172A]">
              Edit Listing
            </h1>
            <p className="mt-1 text-sm text-[#64748B]">
              Update the details or photos of your listing.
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
          <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <TriangleAlert className="h-6 w-6" />
            </span>
            <div>
              <p className="font-heading text-base font-bold text-[#0F172A]">
                Could not load this listing
              </p>
              <p className="mt-1 max-w-md text-sm text-[#64748B]">
                {listingResult.message}
              </p>
            </div>
            <RetryButton label="Try again" />
          </CardContent>
        </Card>
      </div>
    );
  }

  const listing = listingResult.data;

  if (listing.status === "sold") {
    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-heading text-2xl font-bold tracking-tight text-[#0F172A]">
              Edit Listing
            </h1>
            <p className="mt-1 text-sm text-[#64748B]">
              Update the details or photos of your listing.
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
          <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F1F5F9] text-[#64748B]">
              <TriangleAlert className="h-6 w-6" />
            </span>
            <div>
              <p className="font-heading text-base font-bold text-[#0F172A]">
                This listing has been sold
              </p>
              <p className="mt-1 max-w-md text-sm text-[#64748B]">
                Sold listings can no longer be edited. You can still view it from
                your listings.
              </p>
            </div>
            <Button asChild variant="outline">
              <Link href="/dashboard/seller/listings">
                <ArrowLeft className="h-4 w-4" />
                Back to listings
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-heading text-2xl font-bold tracking-tight text-[#0F172A]">
              Edit Listing
            </h1>
            <Badge variant="default">Approved Seller</Badge>
          </div>
          <p className="mt-1 text-sm text-[#64748B]">
            Update the details or photos of{" "}
            <span className="font-semibold text-[#0F172A]">
              {listing.title}
            </span>
            .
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
          <div className="mb-5 flex items-center gap-2 text-xs font-semibold tracking-wide text-[#64748B] uppercase">
            <Pencil className="h-3.5 w-3.5" />
            Listing details
          </div>
          <EditListingForm listing={listing} categories={categories} />
        </CardContent>
      </Card>
    </div>
  );
}
