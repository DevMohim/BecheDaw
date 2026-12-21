"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";
import { toast } from "sonner";

/**
 * Shares the current listing page. Uses the native Web Share sheet where
 * available and falls back to copying the URL to the clipboard.
 */
export default function ShareButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const url = window.location.href;

    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        // User dismissed the share sheet; don't fall through to copying.
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Link copied", {
        description: "The listing link was copied to your clipboard.",
      });
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not share", {
        description: "Copy the link from your browser's address bar instead.",
      });
    }
  };

  return (
    <button
      type="button"
      onClick={handleShare}
      aria-label="Share listing"
      title="Share listing"
      className="inline-flex items-center justify-center rounded-xl border border-[#E2E8F0] bg-white px-4 py-3.5 text-[#0F172A] transition hover:border-[#16A34A] hover:text-[#16A34A]"
    >
      {copied ? (
        <Check className="h-5 w-5 text-[#16A34A]" />
      ) : (
        <Share2 className="h-5 w-5" />
      )}
    </button>
  );
}
