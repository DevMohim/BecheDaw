"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  Info,
  Search,
  SendHorizontal,
  ShieldCheck,
  Sparkles,
  Square,
  Tag,
  X,
} from "lucide-react";

import { cn } from "@/lib/utils";
import {
  ChatClientError,
  isAbortError,
  streamChat,
  type ChatHistoryMessage,
  type ChatStatusStage,
} from "@/lib/chat/chat.client";
import ChatMessage, { type ChatUiMessage } from "@/components/chat/ChatMessage";

const PANEL_ID = "bechedaw-assistant-panel";
const MAX_INPUT_LENGTH = 1000;
const MAX_HISTORY_MESSAGES = 10;

const starterPrompts = [
  {
    icon: Search,
    label: "Find a used phone under ৳30,000",
    prompt: "Find a used phone under ৳30,000",
  },
  {
    icon: ShieldCheck,
    label: "How do I buy safely?",
    prompt: "How do I buy safely on BecheDaw?",
  },
  {
    icon: Tag,
    label: "How do I become a seller?",
    prompt: "How do I become a seller on BecheDaw?",
  },
] as const;

const buildHistory = (messages: ChatUiMessage[]): ChatHistoryMessage[] =>
  messages
    .filter(
      (message) =>
        message.content.trim().length > 0 &&
        (message.role === "user" || message.state === "done"),
    )
    .slice(-MAX_HISTORY_MESSAGES)
    .map((message) => ({ role: message.role, content: message.content }));

export default function ChatbotWidget() {
  const launcherRef = useRef<HTMLButtonElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const shouldAutoScrollRef = useRef(true);
  const idCounterRef = useRef(0);

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatUiMessage[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [stage, setStage] = useState<ChatStatusStage>("thinking");

  const nextId = () => {
    idCounterRef.current += 1;
    return `chat-${idCounterRef.current}`;
  };

  // Cancel any in-flight request if the widget unmounts.
  useEffect(
    () => () => {
      abortRef.current?.abort();
    },
    [],
  );

  // Keep the newest content in view unless the user scrolled up to read.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || !open || !shouldAutoScrollRef.current) return;
    el.scrollTop = el.scrollHeight;
  }, [messages, open, isStreaming]);

  // Grow the composer with its content, up to a compact max height.
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 96)}px`;
  }, [input]);

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      shouldAutoScrollRef.current = true;
    }
    setOpen(nextOpen);
  };

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    shouldAutoScrollRef.current =
      el.scrollHeight - el.scrollTop - el.clientHeight < 48;
  };

  const requestReply = async (
    userContent: string,
    baseMessages: ChatUiMessage[],
  ) => {
    // The current user turn is sent separately as `message`, so keep it out
    // of the history that precedes it.
    const historySource =
      baseMessages[baseMessages.length - 1]?.role === "user"
        ? baseMessages.slice(0, -1)
        : baseMessages;
    const history = buildHistory(historySource);
    const assistantId = nextId();
    const placeholder: ChatUiMessage = {
      id: assistantId,
      role: "assistant",
      content: "",
      listings: [],
      state: "streaming",
    };

    setMessages([...baseMessages, placeholder]);
    setStage("thinking");
    setIsStreaming(true);
    shouldAutoScrollRef.current = true;

    const controller = new AbortController();
    abortRef.current = controller;

    const updateAssistant = (
      updater: (message: ChatUiMessage) => ChatUiMessage,
    ) => {
      setMessages((previous) =>
        previous.map((message) =>
          message.id === assistantId ? updater(message) : message,
        ),
      );
    };

    try {
      await streamChat({
        message: userContent,
        history,
        signal: controller.signal,
        onEvent: (event) => {
          if (event.type === "status") {
            setStage(event.stage);
          } else if (event.type === "listings") {
            updateAssistant((message) => ({
              ...message,
              listings: event.items,
            }));
          } else if (event.type === "delta") {
            updateAssistant((message) => ({
              ...message,
              content: message.content + event.text,
            }));
          }
        },
      });

      updateAssistant((message) => {
        const hasReply =
          message.content.trim().length > 0 ||
          (message.listings?.length ?? 0) > 0;
        return hasReply
          ? { ...message, state: "done" }
          : {
              ...message,
              state: "error",
              errorMessage:
                "The assistant didn't return a reply. Please try again.",
            };
      });
    } catch (error) {
      if (isAbortError(error) || controller.signal.aborted) {
        updateAssistant((message) => ({ ...message, state: "stopped" }));
      } else {
        const errorMessage =
          error instanceof ChatClientError
            ? error.message
            : "Something went wrong while getting a reply. Please try again.";
        updateAssistant((message) => ({
          ...message,
          state: "error",
          errorMessage,
        }));
      }
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setIsStreaming(false);
      }
    }
  };

  const handleSend = (rawText?: string) => {
    const content = (rawText ?? input).trim();
    if (!content || isStreaming) return;

    const userMessage: ChatUiMessage = {
      id: nextId(),
      role: "user",
      content,
      state: "done",
    };

    setInput("");
    void requestReply(content, [...messages, userMessage]);
    textareaRef.current?.focus();
  };

  const handleStop = () => {
    abortRef.current?.abort();
  };

  const handleRetry = (assistantId: string) => {
    if (isStreaming) return;

    const index = messages.findIndex((message) => message.id === assistantId);
    if (index < 1) return;

    const userMessage = [...messages.slice(0, index)]
      .reverse()
      .find((message) => message.role === "user");
    if (!userMessage) return;

    void requestReply(userMessage.content, messages.slice(0, index));
  };

  const handleComposerKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      handleSend();
    }
  };

  const handleNavigate = () => {
    setOpen(false);
  };

  return (
    <>
      <DialogPrimitive.Root
        open={open}
        onOpenChange={handleOpenChange}
        modal={false}
      >
        <DialogPrimitive.Portal>
          <DialogPrimitive.Content
            id={PANEL_ID}
            data-slot="chat-panel"
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              launcherRef.current?.focus();
            }}
            className="fixed right-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-3 z-[60] flex h-[min(29rem,calc(100dvh_-_1.5rem_-_env(safe-area-inset-bottom)))] origin-bottom-right flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-white text-[#0F172A] shadow-[0_28px_70px_-22px_rgba(15,23,42,0.4)] outline-none sm:right-6 sm:left-auto sm:z-40 sm:bottom-[calc(5rem+env(safe-area-inset-bottom))] sm:h-[min(29rem,calc(100dvh_-_10rem_-_env(safe-area-inset-bottom)))] sm:w-[22rem]"
          >
            {/* Header */}
            <div className="relative shrink-0 overflow-hidden bg-gradient-to-br from-[#16A34A] to-[#15803D] px-3.5 py-3.5 text-white sm:px-4">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-14 -right-10 h-36 w-36 rounded-full bg-white/10 blur-2xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-16 left-12 h-28 w-28 rounded-full bg-[#F59E0B]/20 blur-2xl"
              />

              <div className="relative flex items-center gap-2.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/15 shadow-sm backdrop-blur-sm">
                  <Sparkles className="h-4.5 w-4.5" aria-hidden="true" />
                </span>

                <div className="min-w-0 flex-1">
                  <DialogPrimitive.Title className="truncate font-heading text-[15px] font-bold tracking-tight text-white">
                    BecheDaw Assistant
                  </DialogPrimitive.Title>
                  <DialogPrimitive.Description className="mt-0.5 flex items-center gap-1.5 text-[11px] text-white/80 sm:text-xs">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#86EFAC]"
                    />
                    <span className="truncate">AI shopping guide</span>
                  </DialogPrimitive.Description>
                </div>

                <DialogPrimitive.Close
                  type="button"
                  aria-label="Close BecheDaw Assistant"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white/85 transition-colors hover:bg-white/15 hover:text-white focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#15803D] focus-visible:outline-none"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </DialogPrimitive.Close>
              </div>
            </div>

            {/* Conversation */}
            <div
              ref={scrollRef}
              onScroll={handleScroll}
              role="log"
              aria-label="Conversation with BecheDaw Assistant"
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-[#F8FAFC] px-3.5 py-4 sm:px-4"
            >
              {messages.length > 0 && (
                <div className="flex items-center gap-3 text-[10px] font-semibold tracking-wider text-[#64748B] uppercase">
                  <span aria-hidden="true" className="h-px flex-1 bg-[#E2E8F0]" />
                  <span>Today</span>
                  <span aria-hidden="true" className="h-px flex-1 bg-[#E2E8F0]" />
                </div>
              )}

              {/* Greeting */}
              <div
                className={cn(
                  "flex items-start gap-2",
                  messages.length > 0 && "mt-4",
                )}
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#DCFCE7] text-[#15803D] ring-1 ring-[#16A34A]/10">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <div className="max-w-[calc(100%-2.25rem)] rounded-xl rounded-tl-sm border border-[#E2E8F0] bg-white px-3.5 py-2.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                  <p className="text-[13px] font-semibold text-[#0F172A]">
                    Hi! I&apos;m the BecheDaw Assistant.
                  </p>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#64748B]">
                    Ask me to find items or explain how buying and selling
                    works.
                  </p>
                </div>
              </div>

              {/* Starter prompts (first visit only) */}
              {messages.length === 0 && (
                <div className="mt-3 flex items-start gap-2">
                  <span aria-hidden="true" className="h-7 w-7 shrink-0" />
                  <div className="min-w-0 max-w-[calc(100%-2.25rem)] flex-1">
                    <p className="mb-1.5 text-[10px] font-semibold tracking-wider text-[#64748B] uppercase">
                      Try asking
                    </p>
                    <div className="grid gap-1.5">
                      {starterPrompts.map(({ icon: Icon, label, prompt }) => (
                        <button
                          key={label}
                          type="button"
                          onClick={() => handleSend(prompt)}
                          className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-left text-xs font-medium text-[#334155] transition-colors hover:border-[#16A34A]/40 hover:bg-[#F0FDF4] hover:text-[#15803D] focus-visible:ring-2 focus-visible:ring-[#16A34A]/40 focus-visible:outline-none"
                        >
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#F0FDF4] text-[#16A34A]">
                            <Icon className="h-3 w-3" aria-hidden="true" />
                          </span>
                          <span className="min-w-0 flex-1">{label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Messages */}
              {messages.length > 0 && (
                <div className="mt-4 space-y-3">
                  {messages.map((message, index) => (
                    <ChatMessage
                      key={message.id}
                      message={message}
                      stage={stage}
                      canRetry={
                        index === messages.length - 1 && !isStreaming
                      }
                      onRetry={() => handleRetry(message.id)}
                      onNavigate={handleNavigate}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Composer */}
            <div className="shrink-0 border-t border-[#E2E8F0] bg-white px-3 pt-3 pb-2.5 sm:px-3.5">
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  handleSend();
                }}
                className="flex items-end gap-2"
              >
                <label
                  htmlFor="bechedaw-assistant-message"
                  className="sr-only"
                >
                  Message BecheDaw Assistant
                </label>
                <textarea
                  ref={textareaRef}
                  id="bechedaw-assistant-message"
                  rows={1}
                  maxLength={MAX_INPUT_LENGTH}
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={handleComposerKeyDown}
                  placeholder="Ask about BecheDaw..."
                  aria-describedby="bechedaw-assistant-note"
                  className="max-h-24 min-h-10 min-w-0 flex-1 resize-none rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-[13px] leading-5 text-[#0F172A] placeholder:text-[#64748B] focus:border-[#16A34A]/50 focus:bg-white focus:ring-2 focus:ring-[#16A34A]/15 focus:outline-none"
                />
                {isStreaming ? (
                  <button
                    type="button"
                    onClick={handleStop}
                    aria-label="Stop generating reply"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0F172A] text-white shadow-sm transition-colors hover:bg-[#1E293B] focus-visible:ring-4 focus-visible:ring-[#0F172A]/20 focus-visible:outline-none"
                  >
                    <Square
                      className="h-3.5 w-3.5 fill-current"
                      aria-hidden="true"
                    />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!input.trim()}
                    aria-label="Send message"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#16A34A] text-white shadow-sm transition-colors hover:bg-[#15803D] focus-visible:ring-4 focus-visible:ring-[#16A34A]/25 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-[#16A34A]"
                  >
                    <SendHorizontal
                      className="h-4 w-4 -translate-x-px"
                      aria-hidden="true"
                    />
                  </button>
                )}
              </form>
              <p
                id="bechedaw-assistant-note"
                className="mt-2 flex items-start justify-center gap-1.5 text-center text-[10px] leading-relaxed text-[#64748B]"
              >
                <Info
                  className="mt-0.5 h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>
                  AI can make mistakes — please verify listing details before
                  buying.
                </span>
              </p>
            </div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>

      {/* Floating launcher */}
      <button
        ref={launcherRef}
        type="button"
        aria-label={
          open ? "Close BecheDaw Assistant" : "Open BecheDaw Assistant"
        }
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={PANEL_ID}
        onClick={() => handleOpenChange(!open)}
        className={cn(
          "group fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 h-11 w-11 rounded-full outline-none focus-visible:ring-4 focus-visible:ring-[#16A34A]/30 focus-visible:ring-offset-2 sm:right-6 sm:bottom-[max(1.5rem,env(safe-area-inset-bottom))]",
          open && "hidden sm:block",
        )}
      >
        {!open && (
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-[#16A34A]/30 motion-safe:animate-ping [animation-duration:2.8s]"
          />
        )}
        <span
          className={cn(
            "relative flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-[#16A34A] to-[#15803D] text-white shadow-[0_10px_24px_-8px_rgba(22,163,74,0.7)] ring-1 ring-white/50 transition-transform duration-200 group-hover:scale-105 group-active:scale-95 motion-reduce:transition-none",
            open &&
              "shadow-[0_8px_18px_-8px_rgba(22,163,74,0.55)] group-hover:scale-100",
          )}
        >
          {open ? (
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          ) : (
            <Sparkles
              className="h-4.5 w-4.5 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110 motion-reduce:transition-none"
              strokeWidth={2.1}
              aria-hidden="true"
            />
          )}
        </span>
      </button>
    </>
  );
}
