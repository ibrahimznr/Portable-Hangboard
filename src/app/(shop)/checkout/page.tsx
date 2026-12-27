import type { Metadata } from "next";
import { currentUser } from "@/lib/auth";
import { checkoutChecksDisabled } from "@/lib/checkout-mode";
import { all } from "@/lib/db";
import { settings } from "@/lib/store";
import { stripeEnabled } from "@/lib/stripe";
import { CheckoutForm } from "./checkout-form";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const user = await currentUser();
  const s = settings();
  // Üyenin son siparişindeki adresi önceden doldur
  const last = user
    ? all<Record<string, string>>(
        "SELECT name, phone, address1, address2, city, state, zip, country FROM orders WHERE user_id = ? ORDER BY id DESC LIMIT 1",
        user.id
      )[0]
    : undefined;
  return (
    <CheckoutForm
      user={user ? { email: user.email, name: user.name } : null}
      prefill={last ?? null}
      shippingFlatCents={Number(s.shipping_flat_cents || 0)}
      freeOverCents={s.free_shipping_over_cents ? Number(s.free_shipping_over_cents) : null}
      paymentsLive={stripeEnabled()}
      checksDisabled={checkoutChecksDisabled()}
    />
  );
}
