"use client";

import { forwardRef } from "react";
import { AlertCircle } from "lucide-react";

import { cn } from "@/lib/utils";

const fieldBase =
  "w-full rounded-xl border bg-white px-3.5 text-sm text-[#0F172A] placeholder:text-[#64748B] transition-all outline-none focus:ring-2";

export function fieldClassName(hasError?: boolean, className?: string) {
  return cn(
    fieldBase,
    hasError
      ? "border-red-400 focus:border-red-500 focus:ring-red-500/15"
      : "border-[#E2E8F0] focus:border-[#16A34A] focus:ring-[#16A34A]/20",
    className,
  );
}

export function FieldLabel({
  htmlFor,
  children,
  optional,
}: {
  htmlFor: string;
  children: React.ReactNode;
  optional?: boolean;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="flex items-center justify-between text-sm font-medium text-[#0F172A]"
    >
      <span>{children}</span>
      {optional ? (
        <span className="text-xs font-normal text-[#64748B]">Optional</span>
      ) : null}
    </label>
  );
}

export function FieldError({
  id,
  message,
}: {
  id: string;
  message?: string;
}) {
  if (!message) return null;
  return (
    <p
      id={id}
      role="alert"
      className="flex items-start gap-1.5 text-xs font-medium text-red-600"
    >
      <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" />
      {message}
    </p>
  );
}

interface TextFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: string;
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  function TextField({ id, label, error, className, ...props }, ref) {
    const errorId = `${id}-error`;
    return (
      <div className="space-y-1.5">
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        <input
          ref={ref}
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={fieldClassName(Boolean(error), cn("h-11", className))}
          {...props}
        />
        <FieldError id={errorId} message={error} />
      </div>
    );
  },
);
