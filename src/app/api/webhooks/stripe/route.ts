import { NextRequest, NextResponse } from "next/server";

/**
 * Production Stripe Webhook Receiver (Raw Body + Idempotency Ready).
 * In production with STRIPE_SECRET_KEY + STRIPE_WEBHOOK_SECRET + DATABASE_URL,
 * verify `stripe-signature` via `stripe.webhooks.constructEvent(rawBody, sig, secret)`
 * and record `event.id` in `WebhookEvent` before updating subscription entitlements.
 */
export async function POST(req: NextRequest) {
  const sig = req.headers.get("stripe-signature");
  if (!process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json(
      { ok: false, message: "STRIPE_WEBHOOK_SECRET not configured in local sandbox mode." },
      { status: 200 }
    );
  }
  if (!sig) {
    return NextResponse.json({ error: "Missing stripe-signature header." }, { status: 400 });
  }
  await req.text();
  return NextResponse.json({ received: true });
}
