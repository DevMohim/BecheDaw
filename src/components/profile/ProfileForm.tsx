"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, Loader2, RotateCcw, Save, Trash2 } from "lucide-react";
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
import { FieldError, TextField, fieldClassName } from "@/components/ui/text-field";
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

const SELLER_STATUS_META: Record<
  string,
  { label: string; variant: "default" | "pending" | "destructive" }
> = {
  approved: { label: "Seller approved", variant: "default" },
  pending: { label: "Approval pending", variant: "pending" },
  rejected: { label: "Application rejected", variant: "destructive" },
};

export interface ProfileFormUser {
  name: string;
  email: string;
  image: string | null;
  role: string;
  sellerStatus: string | null;
  createdAt: string | null;
}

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

export function ProfileForm({ user }: { user: ProfileFormUser }) {
  const router = useRouter();
  const { refetch } = useSession();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [savedName, setSavedName] = useState(user.name);
  const [savedImage, setSavedImage] = useState<string | null>(user.image);
  const [name, setName] = useState(user.name);
  const [preview, setPreview] = useState<string | null>(user.image);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imageRemoved, setImageRemoved] = useState(false);
  const [nameError, setNameError] = useState<string>();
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
  const hasChanges = useMemo(
    () =>
      trimmedName !== savedName ||
      selectedFile !== null ||
      imageRemoved,
    [trimmedName, savedName, selectedFile, imageRemoved],
  );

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
    setPreview(savedImage);
    setSelectedFile(null);
    setImageRemoved(false);
    setNameError(undefined);
    setImageError(undefined);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSaving) return;

    if (trimmedName.length < 2) {
      setNameError("Full name must be at least 2 characters.");
      return;
    }

    if (trimmedName.length > 60) {
      setNameError("Full name must be 60 characters or fewer.");
      return;
    }

    setNameError(undefined);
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
      });

      if (error) {
        toast.error("Could not update profile", {
          description:
            error.message || "Please try again in a moment.",
        });
        return;
      }

      setSavedName(trimmedName);
      setSavedImage(nextImage);
      setName(trimmedName);
      setPreview(nextImage);
      setSelectedFile(null);
      setImageRemoved(false);
      if (fileInputRef.current) fileInputRef.current.value = "";

      await refetch?.();
      router.refresh();
      toast.success("Profile updated", {
        description: "Your name and photo have been saved.",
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
          <CardTitle>Personal information</CardTitle>
          <CardDescription>
            Update how your name and photo appear across BecheDaw.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField
              id="profile-name"
              label="Full name"
              value={name}
              error={nameError}
              maxLength={80}
              autoComplete="name"
              disabled={isSaving}
              placeholder="Your full name"
              onChange={(event) => {
                setName(event.target.value);
                if (nameError) setNameError(undefined);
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
                className={fieldClassName(false, "h-11 disabled:bg-[#F8FAFC] disabled:text-[#64748B]")}
              />
              <p id="profile-email-hint" className="text-xs text-[#64748B]">
                Email address can&apos;t be changed here.
              </p>
            </div>
          </div>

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
