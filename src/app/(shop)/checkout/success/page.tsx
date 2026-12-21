import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderView } from "@/components/order-view";
import { markPaid, orderByCode } from "@/lib/orders";
import { stripe, stripeEnabled } from "@/lib/stripe";
import { ClearCart } from "./clear-cart";
import { DevPayButton } from "./dev-pay";

export const metadata: Metadata = { title: "Thank you", robots: { index: false } };

export default async function SuccessPage({ searchParams }: PageProps<"/checkout/success">) {
  const sp = await searchParams;
  const code = String(sp.code ?? "");
  const t = String(sp.t ?? "");
  let order = code ? orderByCode(code) : undefined;
  if (!order || order.access_token !== t) notFound();

  // Webhook gecikse bile Stripe'tan doğrula
  if (order.status === "pending_payment" && order.stripe_session_id && stripeEnabled()) {
    try {
      const s = await stripe().checkout.sessions.retrieve(order.stripe_session_id);
      if (s.payment_status === "paid") {
        markPaid(order.id, typeof s.payment_intent === "string" ? s.payment_intent : null, s.total_details?.amount_tax ?? undefined, s.amount_total ?? undefined);
        order = orderByCode(code)!;
      }
    } catch (e) {
      console.error(e);
    }
  }

  const paid = order.status !== "pending_payment";
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      {paid && <ClearCart />}
      <h1 className="font-display text-3xl font-extrabold tracking-tight">
        {paid ? "Thank you — your pre-order is confirmed!" : "Your order is awaiting payment"}
      </h1>
      <p className="mt-3 text-ink/70">
        {paid
          ? "Save your order code. You can check the status any time with your code and email address."
          : "We haven't received a payment confirmation yet. If you just paid, refresh this page in a moment."}
      </p>
      {!paid && !stripeEnabled() && process.env.NODE_ENV !== "production" && <DevPayButton code={order.code} token={t} />}
      <div className="mt-8">
        <OrderView order={order} />
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href={`/order-status/${order.code}?t=${t}`} className="btn btn-outline">Bookmark order status</Link>
        <Link href="/" className="btn btn-primary">Back to home</Link>
      </div>
    </div>
  );
}
