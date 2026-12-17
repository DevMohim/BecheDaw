"use client";

import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";

/**
 * Re-runs the current Server Component render so a failed data fetch can be
 * retried without a full page reload.
 */
export function RetryButton({
  label = "Try again",
  className,
}: {
  label?: string;
  className?: string;
}) {
  const router = useRouter();

  return (
    <Button
      type="button"
      className={className}
      onClick={() => router.refresh()}
    >
      <RefreshCw className="h-4 w-4" />
      {label}
    </Button>
  );
}
