import crypto from "node:crypto";

import Razorpay from "razorpay";

export type PaymentMode = "mock" | "test" | "live";

export function getPaymentMode(): PaymentMode {
  const mode = process.env.PAYMENTS_MODE;
  if (mode === "live" || mode === "test") return mode;
  return "mock";
}

export function hasRazorpayCredentials() {
  return Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
}

export async function createProviderOrder({
  amount,
  receipt,
}: {
  amount: number;
  receipt: string;
}) {
  const mode = getPaymentMode();

  if (mode !== "mock" && hasRazorpayCredentials()) {
    const client = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID!,
      key_secret: process.env.RAZORPAY_KEY_SECRET!,
    });

    const order = await client.orders.create({
      amount,
      currency: "INR",
      receipt,
      notes: { brand: "VELORA" },
    });

    return {
      provider: "RAZORPAY" as const,
      providerOrderId: order.id,
      keyId: process.env.RAZORPAY_KEY_ID!,
      mock: false,
    };
  }

  return {
    provider: "MOCK" as const,
    providerOrderId: `mock_order_${receipt}_${crypto.randomBytes(4).toString("hex")}`,
    keyId: null,
    mock: true,
  };
}

export function verifyRazorpaySignature({
  providerOrderId,
  providerPaymentId,
  signature,
}: {
  providerOrderId: string;
  providerPaymentId: string;
  signature: string;
}) {
  const secret = process.env.RAZORPAY_KEY_SECRET;

  if (!secret) return false;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${providerOrderId}|${providerPaymentId}`)
    .digest("hex");

  const expectedBuffer = Buffer.from(expected);
  const signatureBuffer = Buffer.from(signature);

  return (
    expectedBuffer.length === signatureBuffer.length &&
    crypto.timingSafeEqual(expectedBuffer, signatureBuffer)
  );
}
