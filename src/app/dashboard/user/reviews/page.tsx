import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { getMyReviews } from "@/lib/apiActions/review/review.action";
import { RetryButton } from "@/components/shared/RetryButton";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Star } from "lucide-react";

export const metadata: Metadata = { title: "My Reviews" };

export const dynamic = "force-dynamic";

export default async function DashboardUserReviewsPage() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user) {
    redirect("/login");
  }

  const result = await getMyReviews();

  if (result.success) {
    const reviews = result.reviews;
    const total = result.total;

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-heading text-2xl font-bold tracking-tight text-[#0F172A]">
              My Reviews
            </h1>
            <p className="mt-1 text-sm text-[#64748B]">
              {total}{" "}
              {total === 1 ? "review" : "reviews"} written on BecheDaw.
            </p>
          </div>
          <Button asChild variant="outline">
            <Link href="/dashboard/user/orders">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path d="M9.06 1.62a1 1 0 010 1.24L5.1 8.4l3.15 3.16a1 1 0 01-1.43 1.83L.59 10.83a1 1 0 010-1.41l4.99-4.99a1 1 0 011.24 0z" />
                <path d="M15.56 7.41a1 1 0 010 1.42l-3.25 3.26a1 1 0 01-1.43-1.83l3.06-3.05L14.16 5.06a1 1 0 011.42 0z" />
              </svg>
              View all orders
            </Link>
          </Button>
        </div>

        {!reviews.length ? (
          <Card>
            <CardContent className="flex flex-col items-center px-6 py-12 text-center">
              <Star
                className="h-12 w-12 text-[#E2E8F0] mb-4"
                aria-hidden="true"
              />
              <p className="text-[#64748B] text-sm">
                No reviews yet. Go <a href="/dashboard/user/orders" className="text-[#16A34A] font-medium">
                  browse your orders
                </a> and mark delivered orders as received to leave a review.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {reviews.map((review) => {
              return (
                <Card
                  key={review._id}
                  className="space-y-3 p-5 rounded-xl border border-[#E2E8F0] bg-white shadow-sm"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0">
                      <Star
                        className={`h-5 w-5 ${
                          // Display 5 stars total, filled up to rating
                          ""
                        }`}
                        aria-hidden="true"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-[#0F172A]">
                        {review.listingTitle?.length > 40
                          ? review.listingTitle.substring(0, 40) + "…"
                          : review.listingTitle}
                      </p>
                      <p className="text-xs text-[#64748B]">
                        {review.createdAt
                          ? new Intl.DateTimeFormat("en-GB", {
                              day: "numeric",
                              month: "short",
                            }).format(new Date(review.createdAt))
                          : "—"}
                      </p>
                    </div>
                    <div className="mt-2 flex gap-1 text-sm">
                      {Array.from({ length: 5 }).map((_, i) => {
                        const filled = i < (review.rating ?? 0);
                        return (
                          <Star
                            key={i}
                            className={filled
                              ? "h-4 w-4 fill-[#F59E0B] text-[#F59E0B]"
                              : "h-4 w-4 text-[#E2E8F0]"}
                            aria-hidden="true"
                          />
                        );
                      })}
                      {review.rating ?? 0}/5
                    </div>
                  </div>
                  <p className="text-sm text-[#64748B] line-clamp-3">
                    {review.comment?.length > 80
                      ? review.comment.substring(0, 80) + "…"
                      : review.comment}
                  </p>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <Card>
      <CardContent className="flex flex-col items-center px-6 py-12 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-600">
          <Star className="h-7 w-7" aria-hidden="true" />
        </span>
        <h2 className="mt-4 font-heading text-lg font-bold text-[#0F172A]">
          Couldn&apos;t load your reviews
        </h2>
        <p className="mt-1 max-w-md text-sm text-[#64748B]">
          We couldn&apos;t reach the review service. Make sure the API server is
          running, then try again.
        </p>
        <RetryButton className="mt-5" />
      </CardContent>
    </Card>
  );
}