import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  BadgeCheck,
  ChevronRight,
  Clock,
  Eye,
  MapPin,
  ShieldCheck,
  Star,
} from "lucide-react";
import {
  getPublicListings,
  getSingleListing,
  type ListingCondition,
  type ListingStatus,
} from "@/lib/apiActions/listing/listing.action";
import BuyNowDialog from "@/components/listings/BuyNowDialog";
import ShareButton from "@/components/listings/ShareButton";

type Props = {
  params: Promise<{ id: string }>;
};

const CONDITION_LABEL: Record<ListingCondition, string> = {
  new: "New",
  "like-new": "Like New",
  used: "Used",
  refurbished: "Refurbished",
};

const STATUS_LABEL: Record<ListingStatus, string> = {
  pending: "Pending review",
  approved: "Available",
  active: "Available",
  sold: "Sold",
  rejected: "Rejected",
};

const priceFormatter = new Intl.NumberFormat("en-US");
const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const formatDate = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : dateFormatter.format(date);
};

// "Dhanmondi,Dhaka" -> "Dhanmondi, Dhaka"
const formatLocation = (location: string) =>
  location
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)
    .join(", ");

const ListingGallery = ({
  images,
  title,
  conditionLabel,
}: {
  images: string[];
  title: string;
  conditionLabel: string;
}) => (
  <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
    <div className="relative aspect-4/3 bg-[#F8FAFC]">
      {images[0] ? (
        <Image
          src={images[0]}
          alt={title}
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover"
        />
      ) : (
        <div className="flex h-full items-center justify-center text-sm">
          No image
        </div>
      )}
      <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-[#0F172A] shadow-sm">
        {conditionLabel}
      </span>
    </div>

    {images.length > 1 && (
      <div className="grid grid-cols-4 gap-2 p-3">
        {images.slice(1, 5).map((image, index) => (
          <div
            key={`${image}-${index}`}
            className="relative aspect-square overflow-hidden rounded-lg"
          >
            <Image
              src={image}
              alt={`${title} image ${index + 2}`}
              fill
              sizes="120px"
              className="object-cover"
            />
          </div>
        ))}
      </div>
    )}
  </div>
);

const ListingDetailsPage = async ({ params }: Props) => {
  const { id } = await params;
  const result = await getSingleListing(id);

  if (!result.success) {
    if (result.code === "INVALID_ID" || result.code === "NOT_FOUND") {
      notFound();
    }

    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-[#F8FAFC] px-4">
        <div className="max-w-md rounded-xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm">
          <p className="text-[#64748B]">{result.message}</p>
        </div>
      </main>
    );
  }

  const listing = result.data;
  const listingId = listing._id;
  const categoryId = listing.categoryId;
  const categoryName = listing.categoryName || "Category";
  const seller = listing.seller ?? null;
  const location = formatLocation(listing.location);
  const conditionText =
    CONDITION_LABEL[listing.condition as ListingCondition] ?? listing.condition;
  // Only listings that are actually for sale can be bought; pending, rejected
  // and sold listings must not show an active Buy Now action.
  const isPurchasable =
    listing.status === "approved" || listing.status === "active";

  const relatedPage = await getPublicListings({
    categoryId,
    limit: "4",
  });
  const related = (relatedPage?.data ?? []).filter(
    (item) => item._id !== listingId,
  );

  const specs = [
    { label: "Condition", value: conditionText },
    { label: "Category", value: categoryName },
    { label: "Location", value: location },
    {
      label: "Status",
      value: STATUS_LABEL[listing.status as ListingStatus] ?? listing.status,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-(family-name:--font-body) text-[#64748B]">
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-10">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm">
            <li>
              <Link href="/" className="hover:text-[#16A34A]">
                Home
              </Link>
            </li>
            <ChevronRight className="h-4 w-4" aria-hidden />
            <li>
              <Link href="/listings" className="hover:text-[#16A34A]">
                Listings
              </Link>
            </li>
            <ChevronRight className="h-4 w-4" aria-hidden />
            <li>
              <Link
                href={`/listings?categoryId=${categoryId}`}
                className="hover:text-[#16A34A]"
              >
                {categoryName}
              </Link>
            </li>
            <ChevronRight className="h-4 w-4" aria-hidden />
            <li
              aria-current="page"
              className="max-w-[16rem] truncate font-medium text-[#0F172A] sm:max-w-md"
            >
              {listing.title}
            </li>
          </ol>
        </nav>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
          {/* Left: gallery */}
          <div className="lg:sticky lg:top-6 lg:self-start">
            <ListingGallery
              images={listing.images}
              title={listing.title}
              conditionLabel={conditionText}
            />
          </div>

          {/* Right: details */}
          <section className="flex flex-col gap-6">
            <div className="space-y-4">
              <span className="inline-flex items-center rounded-full bg-[#16A34A]/10 px-3 py-1 text-xs font-medium text-[#15803D]">
                {categoryName}
              </span>

              <h1 className="font-heading text-2xl font-bold leading-tight text-[#0F172A] sm:text-3xl">
                {listing.title}
              </h1>

              <p className="font-heading text-3xl font-bold text-[#16A34A]">
                <span className="mr-1">৳</span>
                {priceFormatter.format(Number(listing.price))}
              </p>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4" />
                  {location}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4" />
                  Posted {formatDate(listing.createdAt)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Eye className="h-4 w-4" />
                  {listing.views} views
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-3 sm:flex-row">
              {isPurchasable ? (
                <BuyNowDialog
                  listing={{
                    id: listingId,
                    title: listing.title,
                    image: listing.images[0] ?? null,
                    price: Number(listing.price),
                    condition: listing.condition,
                  }}
                />
              ) : (
                <button
                  type="button"
                  disabled
                  className="inline-flex flex-1 cursor-not-allowed items-center justify-center rounded-xl bg-[#E2E8F0] px-4 py-3.5 text-sm font-semibold text-[#64748B]"
                >
                  {listing.status === "sold"
                    ? "This item has been sold"
                    : "This listing is not available for purchase"}
                </button>
              )}

              <ShareButton title={listing.title} />
            </div>

            {/* Seller trust card: seller data na thakle dekhabe na */}
            {seller && (
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
                <div className="flex items-center gap-4">
                  {seller.avatar ? (
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border border-[#E2E8F0]">
                      <Image
                        src={seller.avatar}
                        alt={seller.name}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#16A34A]/10 font-heading text-lg font-bold text-[#15803D]">
                      {seller.name.charAt(0).toUpperCase()}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-heading font-semibold text-[#0F172A]">
                        {seller.name}
                      </p>
                      {seller.isVerified && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#16A34A]/10 px-2 py-0.5 text-xs font-medium text-[#15803D]">
                          <BadgeCheck className="h-3.5 w-3.5" />
                          Verified Seller
                        </span>
                      )}
                    </div>

                    <div className="mt-1 flex items-center gap-1 text-sm">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < Math.round(seller.rating)
                              ? "fill-[#F59E0B] text-[#F59E0B]"
                              : "text-[#E2E8F0]"
                          }`}
                        />
                      ))}
                      <span className="ml-1 text-[#0F172A]">
                        {seller.rating.toFixed(1)}
                      </span>
                      <span>({seller.reviewCount} reviews)</span>
                    </div>
                  </div>
                </div>

                <p className="mt-4 border-t border-[#E2E8F0] pt-4 text-sm">
                  Member since{" "}
                  <span className="font-medium text-[#0F172A]">
                    {formatDate(seller.memberSince)}
                  </span>
                </p>
              </div>
            )}

            {/* Key specifications */}
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
              <h2 className="mb-4 font-heading text-base font-semibold text-[#0F172A]">
                Key Specifications
              </h2>
              <dl className="grid grid-cols-2 gap-4 text-sm">
                {specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="rounded-xl bg-[#F8FAFC] px-4 py-3"
                  >
                    <dt className="text-xs uppercase tracking-wide text-[#64748B]">
                      {spec.label}
                    </dt>
                    <dd className="mt-1 font-medium text-[#0F172A]">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <p className="flex items-center gap-2 text-xs text-[#64748B]">
              <ShieldCheck className="h-4 w-4 text-[#16A34A]" />
              Payments are verified on the server before the order is confirmed.
            </p>
          </section>
        </div>

        {/* Description */}
        <section className="mt-12 rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8">
          <h2 className="font-heading text-lg font-semibold text-[#0F172A]">
            Description
          </h2>
          <p className="mt-4 whitespace-pre-line leading-relaxed">
            {listing.description}
          </p>
        </section>

        {/* Related listings */}
        {related.length > 0 && (
          <section className="mt-16">
            <div className="mb-6 flex items-end justify-between">
              <h2 className="font-heading text-xl font-bold text-[#0F172A] sm:text-2xl">
                Related Listings
              </h2>
              <Link
                href={`/listings?categoryId=${categoryId}`}
                className="inline-flex items-center gap-1 text-sm font-medium text-[#16A34A] hover:text-[#15803D]"
              >
                View all
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((item) => (
                <Link
                  key={item._id}
                  href={`/listings/${item._id}`}
                  className="flex h-full flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="relative aspect-4/3 overflow-hidden bg-[#F8FAFC]">
                    {item.images[0] ? (
                      <Image
                        src={item.images[0]}
                        alt={item.title}
                        fill
                        sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-sm">
                        No image
                      </div>
                    )}
                    <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-[#16A34A] shadow-sm backdrop-blur">
                      {CONDITION_LABEL[item.condition as ListingCondition] ??
                        item.condition}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col gap-2 p-4">
                    <h3 className="line-clamp-2 min-h-10 font-heading font-semibold leading-snug text-[#0F172A]">
                      {item.title}
                    </h3>
                    <p className="font-heading text-lg font-bold text-[#16A34A]">
                      ৳ {priceFormatter.format(Number(item.price))}
                    </p>
                    <p className="mt-auto flex items-center gap-1.5 text-sm">
                      <MapPin className="h-4 w-4" />
                      {formatLocation(item.location)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

export default ListingDetailsPage;
