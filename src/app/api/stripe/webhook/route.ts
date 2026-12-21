import type Stripe from "stripe";
import { get, run } from "@/lib/db";
import { markPaid } from "@/lib/orders";
import { stripe } from "@/lib/stripe";

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return new Response("Webhook not configured", { status: 500 });

  const body = await req.text();
  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(body, req.headers.get("stripe-signature") || "", secret);
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded": {
      const s = event.data.object as Stripe.Checkout.Session;
      if (s.payment_status !== "paid") break;
      const o = get<{ id: number }>("SELECT id FROM orders WHERE stripe_session_id = ?", s.id);
      if (o) {
        markPaid(o.id, typeof s.payment_intent === "string" ? s.payment_intent : null, s.total_details?.amount_tax ?? undefined, s.amount_total ?? undefined);
      }
      break;
    }
    case "checkout.session.expired": {
      const s = event.data.object as Stripe.Checkout.Session;
      run(
        "UPDATE orders SET status = 'cancelled', updated_at = datetime('now') WHERE stripe_session_id = ? AND status = 'pending_payment'",
        s.id
      );
      break;
    }
    case "charge.refunded": {
      const c = event.data.object as Stripe.Charge;
      if (c.refunded && typeof c.payment_intent === "string") {
        run("UPDATE orders SET status = 'refunded', updated_at = datetime('now') WHERE stripe_payment_intent = ?", c.payment_intent);
      }
      break;
    }
  }
  return Response.json({ received: true });
}
