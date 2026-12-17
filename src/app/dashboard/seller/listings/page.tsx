import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ListPlus } from "lucide-react";

import { auth } from "@/lib/auth";
import { getMyListings } from "@/lib/apiActions.ts/listing/listing.action";
import SellerListingsTable from "@/components/dashboard/SellerListingsTable";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "My Listings" };

export default async function SellerListingsPage() {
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

  const listings = await getMyListings();
  const pendingCount = listings.filter((l) => l.status === "pending").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-heading text-2xl font-bold tracking-tight text-[#0F172A]">
              My Listings
            </h1>
            <Badge variant="default">Approved Seller</Badge>
          </div>
          <p className="mt-1 text-sm text-[#64748B]">
            Review your listings and their approval status.
            {listings.length > 0 && (
              <>
                {" "}
                <span className="font-semibold text-[#0F172A]">
                  {listings.length}
                </span>{" "}
                {listings.length === 1 ? "listing" : "listings"}
                {pendingCount > 0 && (
                  <>
                    {" "}
                    ·{" "}
                    <span className="font-semibold text-[#B45309]">
                      {pendingCount} pending review
                    </span>
                  </>
                )}
              </>
            )}
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/seller/listings/create">
            <ListPlus className="h-4 w-4" />
            Create Listing
          </Link>
        </Button>
      </div>

      <SellerListingsTable listings={listings} />
    </div>
  );
}
