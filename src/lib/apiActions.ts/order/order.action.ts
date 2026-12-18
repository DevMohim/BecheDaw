"use server";

import { headers } from "next/headers";

export interface CheckoutPayload {
  listingId: string;
  fullName: string;
  phone: string;
  shippingAddress: string;
  deliveryNote?: string;
}

export type CheckoutErrorCode =
  | "INVALID_INPUT"
  | "UNAUTHORIZED"
  | "CONFIG_ERROR"
  | "NETWORK_ERROR"
  | "SERVER_ERROR";

export type StartCheckoutResult =
  | { success: true; url: string; orderId: string }
  | { success: false; code: CheckoutErrorCode; message: string };

interface ApiEnvelope<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

const mapErrorCode = (status: number): CheckoutErrorCode => {
  if (status === 401) return "UNAUTHORIZED";
  if (status === 400 || status === 404 || status === 409) return "INVALID_INPUT";
  return "SERVER_ERROR";
};

/**
 * Creates a pending order on the backend and asks it to start a Stripe
 * Checkout Session. The backend derives the price from the listing document,
 * so only the listing id and shipping details are sent from here.
 */
export const startCheckout = async (
  payload: CheckoutPayload,
): Promise<StartCheckoutResult> => {
  const baseUrl = process.env.BASE_API_URL;

  if (!baseUrl) {
    return {
      success: false,
      code: "CONFIG_ERROR",
      message: "Checkout is not configured. Please try again later.",
    };
  }

  const requestHeaders = await headers();
  const cookie = requestHeaders.get("cookie");

  const post = async <T>(path: string, body: unknown) => {
    const res = await fetch(`${baseUrl}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(cookie ? { cookie } : {}),
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });

    const envelope = (await res.json().catch(() => null)) as ApiEnvelope<T> | null;

    return {
      ok: res.ok && Boolean(envelope?.success),
      status: res.status,
      envelope,
    };
  };

  try {
    // 1. Create the order (buyer id + price are resolved on the server)
    const orderRes = await post<{ orderId?: string }>("/api/v1/orders", {
      listingId: payload.listingId,
      fullName: payload.fullName,
      phone: payload.phone,
      shippingAddress: payload.shippingAddress,
      deliveryNote: payload.deliveryNote ?? "",
    });

    const orderId = orderRes.envelope?.data?.orderId;

    if (!orderRes.ok || !orderId) {
      return {
        success: false,
        code: mapErrorCode(orderRes.status),
        message:
          orderRes.envelope?.message ??
          "Could not create your order. Please try again.",
      };
    }

    // 2. Create the Stripe Checkout Session for that order
    const paymentRes = await post<{ url?: string }>("/api/v1/payments/init", {
      orderId,
    });

    const url = paymentRes.envelope?.data?.url;

    if (!paymentRes.ok || !url) {
      return {
        success: false,
        code: mapErrorCode(paymentRes.status),
        message:
          paymentRes.envelope?.message ??
          "Could not start payment. Please try again.",
      };
    }

    return { success: true, url, orderId };
  } catch (error) {
    console.error("startCheckout error", error);
    return {
      success: false,
      code: "NETWORK_ERROR",
      message: "Could not reach the server. Please try again.",
    };
  }
};
