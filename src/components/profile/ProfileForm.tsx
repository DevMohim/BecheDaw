"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, Loader2, RotateCcw, Save, Store, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { authClient, useSession } from "@/lib/auth-client";
import { uploadImage } from "@/lib/upload";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  FieldError,
  FieldLabel,
  TextField,
  fieldClassName,
} from "@/components/ui/text-field";
import UserAvatar from "@/components/shared/UserAvatar";
import {
  normalizeRole,
  roleBadgeClass,
  roleLabel,
} from "@/components/shared/user-menu-config";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;
const PHONE_PATTERN = /^(?:\+?880|0)1[3-9]\d{8}$/;

const SELLER_STATUS_META: Record<
  string,
  { label: string; variant: "default" | "pending" | "destructive" }
> = {
  approved: { label: "Seller approved", variant: "default" },
  pending: { label: "Approval pending", variant: "pending" },
  rejected: { label: "Application rejected", variant: "destructive" },
};

export type ProfilePageVariant = "default" | "seller";

export interface ProfileFormUser {
  name: string;
  email: string;
  image: string | null;
  role: string;
  sellerStatus: string | null;
  createdAt: string | null;
  phone: string;
  address: string;
  businessName: string;
  businessDescription: string;
}

type ProfileField =
  | "name"
  | "phone"
  | "address"
  | "businessName"
  | "businessDescription";

type ProfileFieldErrors = Partial<Record<ProfileField, string>>;

function formatJoinedDate(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function normalizePhone(value: string) {
  return value.replace(/[\s-]/g, "");
}

export function ProfileForm({
  user,
  variant = "default",
}: {
  user: ProfileFormUser;
  variant?: ProfilePageVariant;
}) {
  const router = useRouter();
  const { refetch } = useSession();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isSellerProfile = variant === "seller";

  const initialPhone = normalizePhone(user.phone);

  const [savedName, setSavedName] = useState(user.name);
  const [savedImage, setSavedImage] = useState<string | null>(user.image);
  const [savedPhone, setSavedPhone] = useState(initialPhone);
  const [savedAddress, setSavedAddress] = useState(user.address.trim());
  const [savedBusinessName, setSavedBusinessName] = useState(
    user.businessName.trim(),
  );
  const [savedBusinessDescription, setSavedBusinessDescription] = useState(
    user.businessDescription.trim(),
  );

  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(initialPhone);
  const [address, setAddress] = useState(user.address);
  const [businessName, setBusinessName] = useState(user.businessName);
  const [businessDescription, setBusinessDescription] = useState(
    user.businessDescription,
  );

  const [preview, setPreview] = useState<string | null>(user.image);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imageRemoved, setImageRemoved] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<ProfileFieldErrors>({});
  const [imageError, setImageError] = useState<string>();
  const [isSaving, setIsSaving] = useState(false);

  const role = normalizeRole(user.role);
  const sellerStatusMeta = user.sellerStatus
    ? SELLER_STATUS_META[user.sellerStatus]
    : undefined;

  // Revoke object URLs created for local previews when they are replaced.
  useEffect(() => {
    return () => {
      if (preview?.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const trimmedName = name.trim();
  const normalizedPhone = normalizePhone(phone);
  const trimmedAddress = address.trim();
  const trimmedBusinessName = businessName.trim();
  const trimmedBusinessDescription = businessDescription.trim();

  const hasChanges = useMemo(() => {
    if (
      trimmedName !== savedName ||
      normalizedPhone !== savedPhone ||
      trimmedAddress !== savedAddress ||
      selectedFile !== null ||
      imageRemoved
    ) {
      return true;
    }

    if (!isSellerProfile) return false;

    return (
      trimmedBusinessName !== savedBusinessName ||
      trimmedBusinessDescription !== savedBusinessDescription
    );
  }, [
    trimmedName,
    savedName,
    selectedFile,
    imageRemoved,
    isSellerProfile,
    normalizedPhone,
    savedPhone,
    trimmedAddress,
    savedAddress,
    trimmedBusinessName,
    savedBusinessName,
    trimmedBusinessDescription,
    savedBusinessDescription,
  ]);

  const clearFieldError = (field: ProfileField) => {
    setFieldErrors((previous) => {
      if (!previous[field]) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!(ALLOWED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
      setImageError("Please choose a JPG, PNG, or WEBP image.");
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setImageError("Image must be 5MB or smaller.");
      return;
    }

    setImageError(undefined);
    setSelectedFile(file);
    setImageRemoved(false);
    setPreview(URL.createObjectURL(file));
  };

  const handleRemovePhoto = () => {
    if (isSaving) return;
    setSelectedFile(null);
    setPreview(null);
    setImageRemoved(true);
    setImageError(undefined);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleReset = () => {
    if (isSaving) return;
    setName(savedName);
    setPhone(savedPhone);
    setAddress(savedAddress);
    setBusinessName(savedBusinessName);
    setBusinessDescription(savedBusinessDescription);
    setPreview(savedImage);
    setSelectedFile(null);
    setImageRemoved(false);
    setFieldErrors({});
    setImageError(undefined);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const validate = (): ProfileFieldErrors => {
    const nextErrors: ProfileFieldErrors = {};

    if (trimmedName.length < 2) {
      nextErrors.name = "Full name must be at least 2 characters.";
    } else if (trimmedName.length > 60) {
      nextErrors.name = "Full name must be 60 characters or fewer.";
    }

    if (normalizedPhone && !PHONE_PATTERN.test(normalizedPhone)) {
      nextErrors.phone =
        "Enter a valid phone number, e.g. 01712345678 or +8801712345678.";
    }

    if (trimmedAddress.length > 200) {
      nextErrors.address = "Address must be 200 characters or fewer.";
    }

    if (!isSellerProfile) return nextErrors;

    if (!trimmedBusinessName) {
      nextErrors.businessName = "Business name is required.";
    } else if (
      trimmedBusinessName.length < 2 ||
      trimmedBusinessName.length > 80
    ) {
      nextErrors.businessName =
        "Business name must be between 2 and 80 characters.";
    }

    if (!trimmedBusinessDescription) {
      nextErrors.businessDescription = "Business description is required.";
    } else if (trimmedBusinessDescription.length < 20) {
      nextErrors.businessDescription =
        "Business description must be at least 20 characters.";
    } else if (trimmedBusinessDescription.length > 500) {
      nextErrors.businessDescription =
        "Business description must be 500 characters or fewer.";
    }

    return nextErrors;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSaving) return;

    const nextErrors = validate();
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setImageError(undefined);
    setIsSaving(true);

    try {
      let nextImage = savedImage;

      if (selectedFile) {
        const urls = await uploadImage(selectedFile);
        if (urls.length === 0) {
          throw new Error("Upload succeeded but no image URL was returned.");
        }
        nextImage = urls[0];
      } else if (imageRemoved) {
        nextImage = null;
      }

      const { error } = await authClient.updateUser({
        name: trimmedName,
        image: nextImage,
        phone: normalizedPhone,
        address: trimmedAddress,
        ...(isSellerProfile
          ? {
              businessName: trimmedBusinessName,
              businessDescription: trimmedBusinessDescription,
            }
          : {}),
      });

      if (error) {
        toast.error("Could not update profile", {
          description: error.message || "Please try again in a moment.",
        });
        return;
      }

      setSavedName(trimmedName);
      setSavedImage(nextImage);
      setName(trimmedName);
      setPreview(nextImage);
      setSavedPhone(normalizedPhone);
      setPhone(normalizedPhone);
      setSavedAddress(trimmedAddress);
      setAddress(trimmedAddress);

      if (isSellerProfile) {
        setSavedBusinessName(trimmedBusinessName);
        setBusinessName(trimmedBusinessName);
        setSavedBusinessDescription(trimmedBusinessDescription);
        setBusinessDescription(trimmedBusinessDescription);
      }

      setSelectedFile(null);
      setImageRemoved(false);
      if (fileInputRef.current) fileInputRef.current.value = "";

      await refetch?.();
      router.refresh();
      toast.success("Profile updated", {
        description: isSellerProfile
          ? "Your personal, contact, and business details have been saved."
          : "Your name, photo, and contact details have been saved.",
      });
    } catch (error) {
      console.error("Profile update error", error);
      toast.error("Could not update profile", {
        description:
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-col gap-5 border-b border-[#E2E8F0] bg-[#F8FAFC] p-6 sm:flex-row sm:items-center">
        <div className="flex flex-col items-center gap-3 sm:items-start">
          <UserAvatar
            key={preview ?? "no-image"}
            name={trimmedName || user.name}
            image={preview}
            className="h-24 w-24 text-2xl ring-4 ring-white shadow-sm"
          />

          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <input
              ref={fileInputRef}
              id="profile-image"
              type="file"
              accept={ALLOWED_IMAGE_TYPES.join(",")}
              className="sr-only"
              onChange={handleFileChange}
              disabled={isSaving}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isSaving}
              onClick={() => fileInputRef.current?.click()}
            >
              <Camera className="h-3.5 w-3.5" />
              Change photo
            </Button>

            {preview ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={isSaving}
                className="text-red-600 hover:bg-red-50 hover:text-red-700"
                onClick={handleRemovePhoto}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </Button>
            ) : null}
          </div>

          <p className="max-w-48 text-center text-[11px] leading-relaxed text-[#64748B] sm:text-left">
            JPG, PNG or WEBP. Max 5MB.
          </p>
          <FieldError id="profile-image-error" message={imageError} />
        </div>

        <div className="min-w-0 flex-1 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <h2 className="truncate font-heading text-xl font-bold text-[#0F172A]">
              {savedName || user.name}
            </h2>
            <span
              className={cn(
                "shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                roleBadgeClass(role),
              )}
            >
              {roleLabel(role)}
            </span>
            {sellerStatusMeta ? (
              <Badge variant={sellerStatusMeta.variant}>
                {sellerStatusMeta.label}
              </Badge>
            ) : null}
          </div>
          <p className="mt-1 truncate text-sm text-[#64748B]">{user.email}</p>
          <p className="mt-2 text-xs text-[#64748B]">
            Member since {formatJoinedDate(user.createdAt)}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <CardHeader className="pb-4">
          <CardTitle>
            {isSellerProfile
              ? "Personal & business information"
              : "Personal information"}
          </CardTitle>
          <CardDescription>
            {isSellerProfile
              ? "Manage how your seller account and business appear across BecheDaw."
              : "Update your personal and contact details across BecheDaw."}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField
              id="profile-name"
              label="Full name"
              value={name}
              error={fieldErrors.name}
              maxLength={60}
              autoComplete="name"
              disabled={isSaving}
              placeholder="Your full name"
              onChange={(event) => {
                setName(event.target.value);
                clearFieldError("name");
              }}
            />

            <div className="space-y-1.5">
              <label
                htmlFor="profile-email"
                className="text-sm font-medium text-[#0F172A]"
              >
                Email address
              </label>
              <input
                id="profile-email"
                type="email"
                value={user.email}
                readOnly
                disabled
                aria-describedby="profile-email-hint"
                className={fieldClassName(
                  false,
                  "h-11 disabled:bg-[#F8FAFC] disabled:text-[#64748B]",
                )}
              />
              <p id="profile-email-hint" className="text-xs text-[#64748B]">
                Email address can&apos;t be changed here.
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <FieldLabel htmlFor="profile-phone" optional>
                Phone number
              </FieldLabel>
              <input
                id="profile-phone"
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={phone}
                maxLength={20}
                disabled={isSaving}
                placeholder="+8801712345678"
                aria-invalid={Boolean(fieldErrors.phone)}
                aria-describedby={
                  fieldErrors.phone
                    ? "profile-phone-error"
                    : "profile-phone-hint"
                }
                onChange={(event) => {
                  setPhone(event.target.value);
                  clearFieldError("phone");
                }}
                className={fieldClassName(
                  Boolean(fieldErrors.phone),
                  "h-11 disabled:cursor-not-allowed disabled:bg-[#F8FAFC] disabled:text-[#64748B]",
                )}
              />
              {fieldErrors.phone ? (
                <FieldError
                  id="profile-phone-error"
                  message={fieldErrors.phone}
                />
              ) : (
                <p
                  id="profile-phone-hint"
                  className="text-xs text-[#64748B]"
                >
                  Used for order updates and account support.
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <FieldLabel htmlFor="profile-address" optional>
                Address
              </FieldLabel>
              <textarea
                id="profile-address"
                name="address"
                rows={2}
                maxLength={200}
                autoComplete="street-address"
                value={address}
                disabled={isSaving}
                placeholder="House, road, area, city"
                aria-invalid={Boolean(fieldErrors.address)}
                aria-describedby={
                  fieldErrors.address ? "profile-address-error" : undefined
                }
                onChange={(event) => {
                  setAddress(event.target.value);
                  clearFieldError("address");
                }}
                className={fieldClassName(
                  Boolean(fieldErrors.address),
                  "min-h-[72px] resize-y py-2.5 leading-relaxed disabled:cursor-not-allowed disabled:bg-[#F8FAFC] disabled:text-[#64748B]",
                )}
              />
              <FieldError
                id="profile-address-error"
                message={fieldErrors.address}
              />
            </div>
          </div>

          {isSellerProfile ? (
            <section
              className="border-t border-[#E2E8F0] pt-5"
              aria-labelledby="profile-business-heading"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#16A34A]/10 text-[#16A34A]">
                  <Store className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <div>
                  <h3
                    id="profile-business-heading"
                    className="font-heading text-sm font-bold text-[#0F172A]"
                  >
                    Business information
                  </h3>
                  <p className="text-xs text-[#64748B]">
                    Keep your shop details accurate for buyers and admins.
                  </p>
                </div>
              </div>

              <div className="mt-4 grid gap-5">
                <TextField
                  id="profile-business-name"
                  label="Business / Shop name"
                  value={businessName}
                  error={fieldErrors.businessName}
                  maxLength={80}
                  disabled={isSaving}
                  placeholder="e.g. Rahim Second Hand"
                  onChange={(event) => {
                    setBusinessName(event.target.value);
                    clearFieldError("businessName");
                  }}
                />

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-3">
                    <label
                      htmlFor="profile-business-description"
                      className="text-sm font-medium text-[#0F172A]"
                    >
                      Business description
                    </label>
                    <span className="text-xs text-[#64748B] tabular-nums">
                      {businessDescription.length}/500
                    </span>
                  </div>
                  <textarea
                    id="profile-business-description"
                    name="businessDescription"
                    rows={4}
                    maxLength={500}
                    value={businessDescription}
                    disabled={isSaving}
                    placeholder="What do you sell, and what makes your shop unique?"
                    aria-invalid={Boolean(fieldErrors.businessDescription)}
                    aria-describedby={
                      fieldErrors.businessDescription
                        ? "profile-business-description-error"
                        : "profile-business-description-hint"
                    }
                    onChange={(event) => {
                      setBusinessDescription(event.target.value);
                      clearFieldError("businessDescription");
                    }}
                    className={fieldClassName(
                      Boolean(fieldErrors.businessDescription),
                      "min-h-24 resize-y py-2.5 leading-relaxed disabled:cursor-not-allowed disabled:bg-[#F8FAFC] disabled:text-[#64748B]",
                    )}
                  />
                  {fieldErrors.businessDescription ? (
                    <FieldError
                      id="profile-business-description-error"
                      message={fieldErrors.businessDescription}
                    />
                  ) : (
                    <p
                      id="profile-business-description-hint"
                      className="text-xs text-[#64748B]"
                    >
                      Describe what you sell and how you operate (20–500
                      characters).
                    </p>
                  )}
                </div>
              </div>

              <p className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-xs leading-relaxed text-[#64748B]">
                Your NID / document number was submitted during seller
                verification and can&apos;t be edited here. Contact an admin
                if it needs to be corrected.
              </p>
            </section>
          ) : null}

          <div className="flex flex-col-reverse gap-2 border-t border-[#E2E8F0] pt-5 sm:flex-row sm:items-center sm:justify-end">
            <Button
              type="button"
              variant="ghost"
              disabled={!hasChanges || isSaving}
              onClick={handleReset}
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </Button>
            <Button type="submit" disabled={!hasChanges || isSaving}>
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving…
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Changes
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </form>
    </Card>
  );
}
