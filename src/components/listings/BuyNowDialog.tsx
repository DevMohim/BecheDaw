"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, PackageOpen, ShieldCheck, ShoppingBag } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { cn } from "@/lib/utils";
import { useSession } from "@/lib/auth-client";
import { handleApiAuthError } from "@/lib/apiActions/clientAuthError";
import { startCheckout } from "@/lib/apiActions/order/order.action";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  FieldError,
  FieldLabel,
  TextField,
  fieldClassName,
} from "@/components/ui/text-field";

const DEFAULT_DELIVERY_FEE = 60;

const CONDITION_LABELS: Record<string, string> = {
  new: "New",
  "like-new": "Like new",
  used: "Used",
  refurbished: "Refurbished",
};

const CONDITION_BADGE_VARIANT: Record<
  string,
  "default" | "pending" | "muted" | "outline"
> = {
  new: "default",
  "like-new": "outline",
  used: "muted",
  refurbished: "outline",
};

// Keep "Like new" readable on the light summary card, matching ListingCard.
const CONDITION_BADGE_CLASS: Record<string, string> = {
  "like-new":
    "border-[#16A34A]/40 bg-white text-[#15803D] shadow-sm hover:bg-white",
};

const checkoutSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(80, "Full name must be at most 80 characters"),
  phone: z
    .string()
    .trim()
    .min(1, "Phone number is required")
    .regex(
      /^(?:\+?880[\s-]?|0)1[3-9]\d(?:[\s-]?\d){7}$/,
      "Enter a valid Bangladeshi mobile number (e.g. 01712345678)",
    ),
  address: z
    .string()
    .trim()
    .min(10, "Please enter your full shipping address")
    .max(300, "Address must be at most 300 characters"),
  deliveryNote: z
    .string()
    .trim()
    .max(250, "Delivery note must be at most 250 characters"),
});

type CheckoutValues = z.infer<typeof checkoutSchema>;

export interface BuyNowListing {
  id: string;
  title: string;
  image?: string | null;
  price: number;
  condition: string;
}

interface BuyNowDialogProps {
  listing: BuyNowListing;
  deliveryFee?: number;
  triggerClassName?: string;
}

const formatPrice = (value: number) =>
  `৳${(Number.isFinite(value) ? Math.max(0, value) : 0).toLocaleString("en-US")}`;

export default function BuyNowDialog({
  listing,
  deliveryFee = DEFAULT_DELIVERY_FEE,
  triggerClassName,
}: BuyNowDialogProps) {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [open, setOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: {
      fullName: "",
      phone: "",
      address: "",
      deliveryNote: "",
    },
  });

  const imageSrc = listing.image?.trim() || null;
  const showImage = Boolean(imageSrc) && !imageFailed;
  const conditionLabel =
    CONDITION_LABELS[listing.condition] ?? listing.condition;
  const conditionVariant =
    CONDITION_BADGE_VARIANT[listing.condition] ?? "outline";
  const conditionClass = CONDITION_BADGE_CLASS[listing.condition];

  const itemPrice = Number.isFinite(listing.price)
    ? Math.max(0, listing.price)
    : 0;
  const safeDeliveryFee = Number.isFinite(deliveryFee)
    ? Math.max(0, deliveryFee)
    : 0;
  const totalPayable = itemPrice + safeDeliveryFee;

  const handleOpenChange = (nextOpen: boolean) => {
    if (isProcessing) return;

    setOpen(nextOpen);
    if (!nextOpen) reset();
  };

  const redirectToLogin = () => {
    toast.info("Please sign in to continue", {
      id: "checkout-signin",
      duration: 4500,
      description: "Sign in to complete your purchase.",
    });
    router.push(
      `/login?callbackUrl=${encodeURIComponent(`/listings/${listing.id}`)}`,
    );
  };

  const onSubmit = async (values: CheckoutValues) => {
    if (isProcessing) return;

    // Wait for the session check to settle before deciding the user is a guest.
    if (!session?.user && !isPending) {
      redirectToLogin();
      return;
    }

    setIsProcessing(true);

    const result = await startCheckout({
      listingId: listing.id,
      fullName: values.fullName,
      phone: values.phone,
      shippingAddress: values.address,
      deliveryNote: values.deliveryNote,
    });

    if (!result.success) {
      setIsProcessing(false);

      if (await handleApiAuthError(result)) return;

      toast.error("Could not start checkout", {
        id: "checkout-error",
        duration: 4500,
        description: result.message,
      });
      return;
    }

    // Redirect to Stripe-hosted Checkout. Keep isProcessing=true so the dialog
    // cannot be closed or re-submitted while the browser navigates away.
    window.location.assign(result.url);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button
          type="button"
          className={cn(
            "h-auto flex-1 px-6 py-3.5 text-base shadow-sm",
            triggerClassName,
          )}
        >
          <ShoppingBag className="h-5 w-5" aria-hidden="true" />
          Buy Now
        </Button>
      </DialogTrigger>

      <DialogContent
        onEscapeKeyDown={(event) => {
          if (isProcessing) event.preventDefault();
        }}
        onInteractOutside={(event) => {
          if (isProcessing) event.preventDefault();
        }}
      >
        <DialogHeader className="shrink-0 border-b border-[#E2E8F0] px-5 py-4 pr-16 sm:px-6 sm:py-5 sm:pr-16">
          <DialogTitle className="text-xl sm:text-2xl">Checkout</DialogTitle>
          <DialogDescription>
            Review your order and add your delivery details to continue.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain p-5 sm:space-y-6 sm:p-6">
            {/* Mini order summary */}
            <section
              aria-labelledby="checkout-summary-heading"
              className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 sm:p-4"
            >
              <h2 id="checkout-summary-heading" className="sr-only">
                Order summary
              </h2>
              <div className="flex items-start gap-3.5 sm:gap-4">
                <div className="relative h-18 w-18 shrink-0 overflow-hidden rounded-xl border border-[#E2E8F0] bg-white sm:h-20 sm:w-20">
                  {showImage && imageSrc ? (
                    <Image
                      src={imageSrc}
                      alt={listing.title}
                      fill
                      sizes="80px"
                      className="object-cover"
                      onError={() => setImageFailed(true)}
                    />
                  ) : (
                    <span
                      className="flex h-full w-full items-center justify-center text-[#94A3B8]"
                      aria-hidden="true"
                    >
                      <PackageOpen className="h-6 w-6" />
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <Badge variant={conditionVariant} className={conditionClass}>
                    {conditionLabel}
                  </Badge>

                  <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <h3 className="line-clamp-2 min-w-0 flex-1 basis-48 font-heading text-sm leading-snug font-semibold text-[#0F172A] sm:text-base">
                      {listing.title}
                    </h3>
                    <p className="shrink-0 font-heading text-base font-bold whitespace-nowrap text-[#0F172A] tabular-nums sm:text-lg">
                      {formatPrice(itemPrice)}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_280px] lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-6">
              {/* Buyer / shipping details */}
              <section
                aria-labelledby="checkout-shipping-heading"
                className="min-w-0 space-y-4"
              >
                <div className="space-y-1">
                  <h2
                    id="checkout-shipping-heading"
                    className="font-heading text-base font-semibold text-[#0F172A]"
                  >
                    Shipping details
                  </h2>
                  <p className="text-xs leading-relaxed text-[#64748B]">
                    We&apos;ll use these details to deliver this item to you.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField
                    id="checkout-full-name"
                    label="Full Name"
                    type="text"
                    autoComplete="name"
                    placeholder="e.g. Ayesha Rahman"
                    maxLength={80}
                    error={errors.fullName?.message}
                    {...register("fullName")}
                  />

                  <TextField
                    id="checkout-phone"
                    label="Phone Number"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="e.g. 01712345678"
                    maxLength={20}
                    error={errors.phone?.message}
                    {...register("phone")}
                  />
                </div>

                <div className="space-y-1.5">
                  <FieldLabel htmlFor="checkout-address">
                    Shipping Address
                  </FieldLabel>
                  <textarea
                    id="checkout-address"
                    rows={3}
                    autoComplete="street-address"
                    maxLength={300}
                    placeholder="House, road, area, city…"
                    aria-invalid={Boolean(errors.address)}
                    aria-describedby={
                      errors.address ? "checkout-address-error" : undefined
                    }
                    className={fieldClassName(
                      Boolean(errors.address),
                      "min-h-23 resize-y py-3 leading-relaxed",
                    )}
                    {...register("address")}
                  />
                  <FieldError
                    id="checkout-address-error"
                    message={errors.address?.message}
                  />
                </div>

                <div className="space-y-1.5">
                  <FieldLabel htmlFor="checkout-note" optional>
                    Delivery Note
                  </FieldLabel>
                  <textarea
                    id="checkout-note"
                    rows={2}
                    maxLength={250}
                    placeholder="e.g. Call before delivery or leave with reception…"
                    aria-invalid={Boolean(errors.deliveryNote)}
                    aria-describedby={
                      errors.deliveryNote ? "checkout-note-error" : undefined
                    }
                    className={fieldClassName(
                      Boolean(errors.deliveryNote),
                      "min-h-18 resize-y py-3 leading-relaxed",
                    )}
                    {...register("deliveryNote")}
                  />
                  <FieldError
                    id="checkout-note-error"
                    message={errors.deliveryNote?.message}
                  />
                </div>
              </section>

              {/* Payment breakdown + actions */}
              <aside
                aria-label="Payment and actions"
                className="min-w-0 space-y-4"
              >
                <section
                  aria-labelledby="checkout-payment-heading"
                  className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:p-5"
                >
                  <h2
                    id="checkout-payment-heading"
                    className="font-heading text-base font-semibold text-[#0F172A]"
                  >
                    Payment breakdown
                  </h2>

                  <dl className="mt-4 space-y-3 text-sm">
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-[#64748B]">Item Price</dt>
                      <dd className="font-medium text-[#0F172A] tabular-nums">
                        {formatPrice(itemPrice)}
                      </dd>
                    </div>

                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-[#64748B]">
                        Delivery Fee
                        <span className="block text-[11px] leading-snug text-[#94A3B8]">
                          Flat rate
                        </span>
                      </dt>
                      <dd className="font-medium text-[#0F172A] tabular-nums">
                        {safeDeliveryFee > 0
                          ? formatPrice(safeDeliveryFee)
                          : "Free"}
                      </dd>
                    </div>

                    <div className="flex items-baseline justify-between gap-4 border-t border-[#E2E8F0] pt-3.5">
                      <dt className="font-heading text-sm font-semibold text-[#0F172A]">
                        Total Payable
                      </dt>
                      <dd className="font-heading text-xl font-bold text-[#16A34A] tabular-nums">
                        {formatPrice(totalPayable)}
                      </dd>
                    </div>
                  </dl>
                </section>

                <div className="space-y-2.5">
                  <Button
                    type="submit"
                    disabled={isProcessing}
                    aria-busy={isProcessing}
                    className="h-11 w-full px-5 text-sm"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2
                          className="h-4 w-4 animate-spin"
                          aria-hidden="true"
                        />
                        Processing…
                      </>
                    ) : (
                      "Pay Now"
                    )}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    disabled={isProcessing}
                    onClick={() => handleOpenChange(false)}
                    className="h-11 w-full px-5 text-sm"
                  >
                    Cancel
                  </Button>
                </div>

                <p className="flex items-center justify-center gap-1.5 text-center text-xs leading-relaxed text-[#64748B]">
                  <ShieldCheck
                    className="h-4 w-4 shrink-0 text-[#16A34A]"
                    aria-hidden="true"
                  />
                  Secure &amp; escrow-protected payment
                </p>
              </aside>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
