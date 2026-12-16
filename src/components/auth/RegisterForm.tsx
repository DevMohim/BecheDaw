"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Camera,
  Check,
  Loader2,
  ShoppingBag,
  Store,
  Trash2,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { registerSchema, type RegisterValues } from "@/lib/validations/auth";
import PasswordField from "./PasswordField";
import PasswordStrengthMeter from "./PasswordStrengthMeter";
import {
  FieldError,
  FieldLabel,
  TextField,
  fieldClassName,
} from "@/components/ui/text-field";

const roles = [
  {
    value: "buy",
    title: "Buy",
    description: "Shop pre-owned items",
    icon: ShoppingBag,
  },
  {
    value: "sell",
    title: "Sell",
    description: "List & sell items",
    icon: Store,
  },
] as const;

export default function RegisterForm() {
  const [status, setStatus] = useState<{ type: "success" | "error"; text: string } | null>(
    null,
  );
  const [preview, setPreview] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string | null>(null);
  const [fileInputKey, setFileInputKey] = useState(0);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: {
      role: "buy",
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
      profileImage: null,
      businessName: "",
      businessDescription: "",
    },
  });

  const role = useWatch({ control, name: "role" });
  const password = useWatch({ control, name: "password" }) ?? "";
  const imageError =
    typeof errors.profileImage?.message === "string"
      ? errors.profileImage.message
      : undefined;

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const { ref: fileInputRHFRef, onChange: onFileChange, ...fileRest } =
    register("profileImage");

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (preview) URL.revokeObjectURL(preview);

    if (!file) {
      setPreview(null);
      setImageName(null);
      onFileChange(event);
      return;
    }

    setPreview(URL.createObjectURL(file));
    setImageName(file.name);
    onFileChange(event);
    void setValue("profileImage", file, { shouldValidate: true });
  };

  const removeImage = () => {
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    setImageName(null);
    setFileInputKey((k) => k + 1);
    void setValue("profileImage", null, { shouldValidate: true });
  };

  const onSubmit = async (values: RegisterValues) => {
    setStatus(null);
    // UI-only mock submit — replace with real auth call later.
    await new Promise((resolve) => setTimeout(resolve, 800));
    const roleLabel = values.role === "sell" ? "Seller" : "Buyer";
    setStatus({
      type: "success",
      text: `${roleLabel} account for ${values.email} is ready to connect once auth is wired up.`,
    });
    toast.success("Registration submitted", {
      description: `UI demo only — no ${roleLabel.toLowerCase()} account was created.`,
    });
    reset();
    removeImage();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      {status ? (
        <div
          role="status"
          className="rounded-xl border border-[#16A34A]/25 bg-[#16A34A]/5 px-3.5 py-3 text-xs leading-relaxed font-medium text-[#15803D]"
        >
          {status.text}
        </div>
      ) : null}

      {/* Role selector */}
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-[#0F172A]">
          I want to
        </legend>
        <div className="grid grid-cols-2 gap-2">
          {roles.map((option) => {
            const checked = role === option.value;
            const Icon = option.icon;
            return (
              <label
                key={option.value}
                className={cn(
                  "relative flex cursor-pointer items-center gap-2 rounded-xl border px-2.5 py-2 transition-all focus-within:ring-2 focus-within:ring-[#16A34A]/40",
                  checked
                    ? "border-[#16A34A] bg-[#16A34A]/5 shadow-[0_0_0_1px_#16A34A]"
                    : "border-[#E2E8F0] bg-white hover:border-[#16A34A]/50 hover:bg-[#F8FAFC]",
                )}
              >
                <input
                  type="radio"
                  value={option.value}
                  className="sr-only"
                  {...register("role")}
                />
                <span
                  className={cn(
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors",
                    checked
                      ? "bg-[#16A34A] text-white"
                      : "bg-[#F8FAFC] text-[#64748B]",
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-heading text-xs leading-tight font-bold text-[#0F172A]">
                    {option.title}
                  </span>
                  <span className="mt-0.5 block truncate text-[10px] leading-tight text-[#64748B]">
                    {option.description}
                  </span>
                </span>
                {checked ? (
                  <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#16A34A] text-white">
                    <Check className="h-2.5 w-2.5" strokeWidth={3} />
                  </span>
                ) : null}
              </label>
            );
          })}
        </div>
        {errors.role ? (
          <FieldError id="register-role-error" message={errors.role.message} />
        ) : null}
      </fieldset>

      <TextField
        id="register-full-name"
        label="Full Name"
        type="text"
        autoComplete="name"
        placeholder="e.g. Ayesha Rahman"
        error={errors.fullName?.message}
        {...register("fullName")}
      />

      <TextField
        id="register-email"
        label="Email"
        type="email"
        inputMode="email"
        autoComplete="email"
        placeholder="you@example.com"
        error={errors.email?.message}
        {...register("email")}
      />

      <div className="space-y-2">
        <PasswordField
          id="register-password"
          label="Password"
          autoComplete="new-password"
          placeholder="Create a strong password"
          error={errors.password?.message}
          {...register("password")}
        />
        <PasswordStrengthMeter password={password} />
      </div>

      <PasswordField
        id="register-confirm-password"
        label="Confirm Password"
        autoComplete="new-password"
        placeholder="Re-enter your password"
        error={errors.confirmPassword?.message}
        {...register("confirmPassword")}
      />

      {/* Conditional seller fields */}
      {role === "sell" ? (
        <div className="space-y-4 rounded-xl border border-[#16A34A]/20 bg-[#F8FAFC] p-4">
          <div className="space-y-0.5">
            <p className="font-heading text-sm font-bold text-[#0F172A]">
              Seller details
            </p>
            <p className="text-xs text-[#64748B]">
              Your application will be reviewed by our team before listings go
              live.
            </p>
          </div>

          <TextField
            id="register-business-name"
            label="Business Name"
            type="text"
            autoComplete="organization"
            placeholder="e.g. Dhaka Vintage Finds"
            error={errors.businessName?.message}
            {...register("businessName")}
          />

          <div className="space-y-1.5">
            <FieldLabel htmlFor="register-business-description">
              Business Description
            </FieldLabel>
            <textarea
              id="register-business-description"
              rows={3}
              placeholder="Tell buyers what you sell and what makes your shop trustworthy..."
              aria-invalid={Boolean(errors.businessDescription)}
              aria-describedby={
                errors.businessDescription
                  ? "register-business-description-error"
                  : undefined
              }
              className={fieldClassName(
                Boolean(errors.businessDescription),
                "resize-none py-2.5 leading-relaxed",
              )}
              {...register("businessDescription")}
            />
            <FieldError
              id="register-business-description-error"
              message={errors.businessDescription?.message}
            />
          </div>
        </div>
      ) : null}

      {/* Profile image */}
      <div className="space-y-1">
        <FieldLabel htmlFor="register-profile-image" optional>
          Profile Image
        </FieldLabel>
        <div className="flex items-center gap-2.5">
          <div
            className={cn(
              "relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-[#F8FAFC]",
              imageError ? "border-red-400" : "border-dashed border-[#E2E8F0]",
            )}
          >
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={preview}
                alt="Profile preview"
                className="h-full w-full object-cover"
              />
            ) : (
              <Camera className="h-4 w-4 text-[#64748B]" />
            )}
          </div>
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <label
              htmlFor="register-profile-image"
              className="inline-flex h-8 shrink-0 cursor-pointer items-center rounded-lg border border-[#E2E8F0] bg-white px-2.5 text-[11px] font-semibold text-[#0F172A] transition-colors hover:border-[#16A34A] hover:text-[#16A34A] focus-within:ring-2 focus-within:ring-[#16A34A]/40"
            >
              {imageName ? "Change" : "Upload"}
            </label>
            {preview ? (
              <button
                type="button"
                onClick={removeImage}
                className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg px-2 text-[11px] font-semibold text-red-600 transition-colors hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400/40"
              >
                <Trash2 className="h-3 w-3" />
                Remove
              </button>
            ) : null}
            <p className="min-w-0 flex-1 truncate text-[11px] text-[#64748B]">
              {imageName ?? "JPG/PNG up to 5MB"}
            </p>
          </div>
          <input
            key={fileInputKey}
            id="register-profile-image"
            type="file"
            accept="image/*"
            className="sr-only"
            {...fileRest}
            ref={fileInputRHFRef}
            onChange={handleImageChange}
          />
        </div>
        <FieldError id="register-profile-image-error" message={imageError} />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#16A34A] text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#15803D] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A]/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Creating account...
          </>
        ) : (
          <>
            <UserPlus className="h-4 w-4" />
            Create Account
          </>
        )}
      </button>

      <p className="text-center text-sm text-[#64748B]">
        Already have an account?{" "}
        <Link
          href="/login"
          className="rounded font-semibold text-[#16A34A] transition-colors hover:text-[#15803D] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A]/40"
        >
          Login
        </Link>
      </p>
    </form>
  );
}
