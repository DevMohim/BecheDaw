import { getApiV1BaseUrl } from "@/lib/api-base";

export type ChatRole = "user" | "assistant";

export interface ChatHistoryMessage {
  role: ChatRole;
  content: string;
}

export interface ChatListing {
  id: string;
  title: string;
  price: number;
  condition: string;
  location: string;
  categoryName: string;
  image: string | null;
}

export type ChatStatusStage = "thinking" | "searching" | "writing";

export type ChatStreamEvent =
  | { type: "status"; stage: ChatStatusStage }
  | { type: "listings"; items: ChatListing[] }
  | { type: "delta"; text: string }
  | { type: "done" };

export class ChatClientError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ChatClientError";
  }
}

const API_BASE_URL = getApiV1BaseUrl();

const DEFAULT_ERROR_MESSAGE =
  "The assistant couldn't reply right now. Please try again in a moment.";

export const isAbortError = (error: unknown): boolean =>
  typeof error === "object" &&
  error !== null &&
  "name" in error &&
  (error as { name?: unknown }).name === "AbortError";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const parseListing = (value: unknown): ChatListing | null => {
  if (!isRecord(value)) return null;

  const { id, title, price, condition, location, categoryName, image } = value;
  if (
    typeof id !== "string" ||
    !id ||
    typeof title !== "string" ||
    !title ||
    typeof price !== "number" ||
    !Number.isFinite(price)
  ) {
    return null;
  }

  return {
    id,
    title,
    price,
    condition: typeof condition === "string" ? condition : "",
    location: typeof location === "string" ? location : "",
    categoryName: typeof categoryName === "string" ? categoryName : "",
    image: typeof image === "string" && image ? image : null,
  };
};

const getHttpErrorMessage = (status: number, body: unknown): string => {
  if (status === 429) {
    return "You're sending messages a little too quickly. Please wait a moment and try again.";
  }

  if (isRecord(body) && typeof body.message === "string" && body.message.trim()) {
    return body.message.trim();
  }

  if (status === 503) {
    return "The assistant isn't available right now. Please try again later.";
  }

  return `The assistant couldn't reply right now (server returned ${status}). Please try again in a moment.`;
};

const RETRYABLE_STATUSES = new Set([502, 503, 504]);
const RETRY_DELAY_MS = 1200;

const wait = (ms: number) =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });

/**
 * Sends one chat turn to `POST /api/v1/chat` and consumes the Server-Sent
 * Events response. Throws `ChatClientError` with a user-safe message on
 * failure, or the original `AbortError` when the request is cancelled.
 */
export async function streamChat(args: {
  message: string;
  history: ChatHistoryMessage[];
  signal?: AbortSignal;
  onEvent: (event: ChatStreamEvent) => void;
}): Promise<void> {
  const url = `${API_BASE_URL}/chat`;
  let response: Response | null = null;

  // Retry once on transient network errors or gateway errors (e.g. a sleeping
  // free-tier API instance returning 502/503/504).
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "text/event-stream",
        },
        body: JSON.stringify({
          message: args.message,
          history: args.history,
        }),
        signal: args.signal,
      });
    } catch (error) {
      if (isAbortError(error)) throw error;
      if (attempt === 0 && !args.signal?.aborted) {
        await wait(RETRY_DELAY_MS);
        continue;
      }
      console.error("Chat request failed:", url, error);
      throw new ChatClientError(
        "Couldn't reach the assistant. Check your connection and try again.",
      );
    }

    if (
      RETRYABLE_STATUSES.has(response.status) &&
      attempt === 0 &&
      !args.signal?.aborted
    ) {
      await wait(RETRY_DELAY_MS);
      continue;
    }

    break;
  }

  if (!response) {
    throw new ChatClientError(DEFAULT_ERROR_MESSAGE);
  }

  if (!response.ok) {
    let body: unknown = null;
    try {
      body = await response.json();
    } catch {
      // Non-JSON error body; fall back to a status-based message.
    }
    console.error(
      `Chat request failed: ${url} returned ${response.status}`,
      body ?? "(non-JSON response)",
    );
    throw new ChatClientError(getHttpErrorMessage(response.status, body));
  }

  if (!response.body) {
    throw new ChatClientError(DEFAULT_ERROR_MESSAGE);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let receivedDone = false;
  let streamError: ChatClientError | null = null;

  const handleBlock = (block: string) => {
    if (streamError) return;

    let eventName = "message";
    const dataLines: string[] = [];

    for (const line of block.split("\n")) {
      if (!line || line.startsWith(":")) continue;
      if (line.startsWith("event:")) {
        eventName = line.slice(6).trim();
      } else if (line.startsWith("data:")) {
        dataLines.push(line.slice(5).trimStart());
      }
    }

    if (dataLines.length === 0) return;

    let payload: unknown;
    try {
      payload = JSON.parse(dataLines.join("\n"));
    } catch {
      return;
    }

    switch (eventName) {
      case "status": {
        if (isRecord(payload)) {
          const stage = payload.stage;
          if (stage === "thinking" || stage === "searching" || stage === "writing") {
            args.onEvent({ type: "status", stage });
          }
        }
        break;
      }
      case "listings": {
        if (isRecord(payload) && Array.isArray(payload.items)) {
          const items = payload.items
            .map(parseListing)
            .filter((item): item is ChatListing => item !== null);
          args.onEvent({ type: "listings", items });
        }
        break;
      }
      case "delta": {
        if (isRecord(payload) && typeof payload.text === "string" && payload.text) {
          args.onEvent({ type: "delta", text: payload.text });
        }
        break;
      }
      case "done": {
        receivedDone = true;
        args.onEvent({ type: "done" });
        break;
      }
      case "error": {
        const message =
          isRecord(payload) && typeof payload.message === "string" && payload.message.trim()
            ? payload.message.trim()
            : DEFAULT_ERROR_MESSAGE;
        streamError = new ChatClientError(message);
        break;
      }
      default:
        break;
    }
  };

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      buffer = buffer.replace(/\r\n/g, "\n");

      let boundary = buffer.indexOf("\n\n");
      while (boundary !== -1) {
        const block = buffer.slice(0, boundary);
        buffer = buffer.slice(boundary + 2);
        handleBlock(block);
        if (streamError) break;
        boundary = buffer.indexOf("\n\n");
      }

      if (streamError) break;
    }

    if (!streamError) {
      buffer += decoder.decode();
      buffer = buffer.replace(/\r\n/g, "\n");
      if (buffer.trim()) {
        handleBlock(buffer);
      }
    }
  } catch (error) {
    if (isAbortError(error) || args.signal?.aborted) throw error;
    throw new ChatClientError(
      "The connection to the assistant was interrupted. Please try again.",
    );
  } finally {
    reader.releaseLock();
  }

  if (streamError) {
    throw streamError;
  }

  if (!receivedDone && !args.signal?.aborted) {
    throw new ChatClientError(
      "The connection to the assistant was interrupted. Please try again.",
    );
  }
}
