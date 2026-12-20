"use client";

import { AlertCircle, RotateCcw, Sparkles } from "lucide-react";

import type {
  ChatListing,
  ChatRole,
  ChatStatusStage,
} from "@/lib/chat/chat.client";
import ChatListingCard from "@/components/chat/ChatListingCard";

export interface ChatUiMessage {
  id: string;
  role: ChatRole;
  content: string;
  listings?: ChatListing[];
  state: "streaming" | "done" | "error" | "stopped";
  errorMessage?: string;
}

const STAGE_LABELS: Record<ChatStatusStage, string> = {
  thinking: "Thinking…",
  searching: "Searching listings…",
  writing: "Writing reply…",
};

function AssistantAvatar() {
  return (
    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#DCFCE7] text-[#15803D] ring-1 ring-[#16A34A]/10">
      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
    </span>
  );
}

export default function ChatMessage({
  message,
  stage,
  canRetry,
  onRetry,
  onNavigate,
}: {
  message: ChatUiMessage;
  stage: ChatStatusStage;
  canRetry: boolean;
  onRetry: () => void;
  onNavigate: () => void;
}) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-xl rounded-tr-sm bg-[#16A34A] px-3.5 py-2.5 text-[13px] leading-relaxed break-words whitespace-pre-wrap text-white shadow-[0_1px_2px_rgba(22,163,74,0.25)]">
          {message.content}
        </div>
      </div>
    );
  }

  const listings = message.listings ?? [];
  const isStreaming = message.state === "streaming";
  const hasContent = message.content.length > 0;
  const hasAnything = hasContent || listings.length > 0;
  const showErrorBubble = message.state === "error" && !hasAnything;
  const showErrorStrip = message.state === "error" && hasAnything;

  return (
    <div className="flex items-start gap-2">
      <AssistantAvatar />

      <div className="min-w-0 max-w-[calc(100%-2.25rem)] flex-1">
        {!showErrorBubble && (
          <div className="rounded-xl rounded-tl-sm border border-[#E2E8F0] bg-white px-3.5 py-2.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            {isStreaming && !hasContent ? (
              <div
                role="status"
                className="flex items-center gap-2 text-xs text-[#64748B]"
              >
                <span
                  aria-hidden="true"
                  className="flex items-center gap-1"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A] motion-safe:animate-bounce" />
                  <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A] [animation-delay:150ms] motion-safe:animate-bounce" />
                  <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A] [animation-delay:300ms] motion-safe:animate-bounce" />
                </span>
                <span>{STAGE_LABELS[stage]}</span>
              </div>
            ) : hasContent ? (
              <p className="text-[13px] leading-relaxed break-words whitespace-pre-wrap text-[#0F172A]">
                {message.content}
                {isStreaming && (
                  <span
                    aria-hidden="true"
                    className="ml-0.5 inline-block h-3.5 w-1.5 translate-y-0.5 rounded-full bg-[#16A34A] motion-safe:animate-pulse"
                  />
                )}
              </p>
            ) : message.state === "stopped" ? (
              <p className="text-[13px] leading-relaxed text-[#64748B] italic">
                Response stopped.
              </p>
            ) : null}
          </div>
        )}

        {showErrorBubble && (
          <div
            role="alert"
            className="flex items-start gap-1.5 rounded-xl rounded-tl-sm border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[12.5px] leading-relaxed text-[#B91C1C]"
          >
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{message.errorMessage}</span>
          </div>
        )}

        {showErrorStrip && (
          <div
            role="alert"
            className="mt-1.5 flex items-start gap-1.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-2.5 py-2 text-[11.5px] leading-snug text-[#B91C1C]"
          >
            <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{message.errorMessage}</span>
          </div>
        )}

        {message.state === "stopped" && hasAnything && (
          <p className="mt-1 text-[10.5px] text-[#94A3B8]">Response stopped.</p>
        )}

        {listings.length > 0 && (
          <div className="mt-2">
            <p className="mb-1.5 text-[10px] font-semibold tracking-wider text-[#64748B] uppercase">
              Matching listings
            </p>
            <div className="grid gap-1.5">
              {listings.map((listing) => (
                <ChatListingCard
                  key={listing.id}
                  listing={listing}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          </div>
        )}

        {message.state === "error" && canRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-1.5 inline-flex items-center gap-1.5 rounded-lg border border-[#FECACA] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#B91C1C] transition-colors hover:bg-[#FEF2F2] focus-visible:ring-2 focus-visible:ring-[#B91C1C]/30 focus-visible:outline-none"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            Try again
          </button>
        )}
      </div>
    </div>
  );
}
