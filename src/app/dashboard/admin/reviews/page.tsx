import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { getAdminReviews } from "@/lib/apiActions/review/review.action";
import { RetryButton } from "@/components/shared/RetryButton";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Star, TriangleAlert } from "lucide-react";

export const metadata: Metadata = { title: "Reviews Moderation" };

export default async function AdminReviewsPage() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user) {
    redirect("/login");
  }

  const role = (session?.user as { role?: string | null } | undefined)?.role;

  if (role !== "admin") {
    redirect("/dashboard");
  }

  const result = await getAdminReviews({ page: 1, limit: 20 });

  if (result.success) {
    const reviews = result.reviews;
    const summary = result.summary;

    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 mb-6">
          <Card>
            <CardContent className="flex items-center justify-between">
              <span>Total Reviews</span>
              <p className="font-heading text-2xl font-bold text-[#0F172A]">
                {summary.totalReviews}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center justify-between">
              <span>Avg Rating</span>
              <p className="font-heading text-2xl font-bold text-[#0F172A]">
                {summary.averageRating.toFixed(1)} ★
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center justify-between">
              <span>1★</span>
              <p className="font-heading text-2xl font-bold text-[#EF4444]">
                {summary.rating1}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center justify-between">
              <span>5★</span>
              <p className="font-heading text-2xl font-bold text-[#22C55E]">
                {summary.rating5}
              </p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardContent className="pt-5">
            <h2 className="flex items-center gap-2 font-heading text-base font-bold text-[#0F172A] mb-4">
              <Star className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" /> Reviews List
            </h2>

            {!reviews.length ? (
              <p className="text-[#64748B] text-sm py-8">
                No reviews found.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <div className="space-y-4">
                  {reviews.map((review, index) => (
                    <div
                      key={review._id}
                      className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm"
                    >
                      <div className="flex items-start gap-4">
                        <div className="flex-shrink-0">
                          <Star
                            className="h-5 w-5"
                            aria-hidden="true"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-heading font-medium text-[#0F172A]">
                            {review.reviewerName || "Buyer unavailable"}
                          </p>
                          <p className="mt-1 text-xs text-[#64748B]">
                            {review.listingTitle?.length > 30
                              ? review.listingTitle.substring(0, 30) + "…"
                              : review.listingTitle}
                          </p>
                        </div>
                        <div className="mt-2 flex gap-1">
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
                      <p className="mt-3 text-sm text-[#64748B] line-clamp-3">
                        {review.comment?.length > 60
                          ? review.comment.substring(0, 60) + "…"
                          : review.comment}
                      </p>
                      <p className="mt-2 text-xs text-[#64748B]">
                        {review.createdAt
                          ? new Intl.DateTimeFormat("en-GB", {
                              day: "numeric",
                              month: "short",
                            }).format(new Date(review.createdAt))
                          : "—"}
                      </p>
                      <div className="mt-3 pt-2 border-t border-[#E2E8F0]">
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-1 px-2 text-[10px]"
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <Card>
      <CardContent className="flex flex-col items-center px-6 py-12 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-600">
          <TriangleAlert className="h-7 w-7" />
        </span>
        <h2 className="mt-4 font-heading text-lg font-bold text-[#0F172A]">
          Couldn&apos;t load reviews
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