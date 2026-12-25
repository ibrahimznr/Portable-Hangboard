"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useCart } from "@/components/cart";
import { money } from "@/lib/format";
import { US_STATES } from "@/lib/us-states";
import { placeOrder } from "./actions";

type Props = {
  user: { email: string; name: string } | null;
  prefill: Record<string, string> | null;
  shippingFlatCents: number;
  freeOverCents: number | null;
  paymentsLive: boolean;
  /** Test modu: adres alanları zorunlu değil (bkz. lib/checkout-mode.ts) */
  checksDisabled: boolean;
};

export function CheckoutForm({ user, prefill, shippingFlatCents, freeOverCents, paymentsLive, checksDisabled }: Props) {
  const { lines, subtotalCents, ready } = useCart();
  const [error, setError] = useState<string | null>(null);
  const [createAccount, setCreateAccount] = useState(false);
  const [pending, start] = useTransition();
  const shipping = freeOverCents != null && subtotalCents >= freeOverCents ? 0 : shippingFlatCents;

  if (!ready) return null;
  if (!lines.length) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <p className="text-ink/60">Your cart is empty.</p>
        <Link href="/#product" className="btn btn-primary mt-6">Shop</Link>
      </div>
    );
  }

  // <form action> yerine onSubmit: action, hata dönse bile formu sıfırlayıp yazılanları siliyordu
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setError(null);
    fd.set("cart", JSON.stringify(lines.map((l) => ({ productId: l.productId, optionLabel: l.optionLabel, qty: l.qty }))));
    start(async () => {
      const r = await placeOrder(fd);
      if (r.ok) window.location.href = r.redirectUrl;
      else setError(r.error);
    });
  };

  const v = (k: string) => prefill?.[k] ?? "";

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 lg:grid-cols-[1fr_380px]">
      <form onSubmit={onSubmit} className="space-y-8">
        <h1 className="font-display text-3xl font-extrabold tracking-tight">Checkout</h1>

        <section>
          <h2 className="font-semibold">Contact</h2>
          {user ? (
            <p className="mt-2 text-sm text-ink/70">Ordering as <b>{user.email}</b></p>
          ) : (
            <>
              <p className="mt-1 text-sm text-ink/60">
                Have an account? <Link href="/account/login?next=/checkout" className="font-semibold underline">Log in</Link> — or continue as a guest.
              </p>
              <div className="mt-3">
                <label className="label" htmlFor="email">Email</label>
                <input id="email" name="email" type="email" required autoComplete="email" className="input" />
              </div>
            </>
          )}
        </section>

        <section className="space-y-3">
          <h2 className="font-semibold">Shipping address (United States)</h2>
          <div>
            <label className="label" htmlFor="name">Full name</label>
            <input id="name" name="name" required={!checksDisabled} autoComplete="name" defaultValue={v("name") || user?.name} className="input" />
          </div>
          <div>
            <label className="label" htmlFor="address1">Address</label>
            <input id="address1" name="address1" required={!checksDisabled} autoComplete="address-line1" defaultValue={v("address1")} className="input" />
          </div>
          <div>
            <label className="label" htmlFor="address2">Apartment, suite, etc. (optional)</label>
            <input id="address2" name="address2" autoComplete="address-line2" defaultValue={v("address2")} className="input" />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="label" htmlFor="city">City</label>
              <input id="city" name="city" required={!checksDisabled} autoComplete="address-level2" defaultValue={v("city")} className="input" />
            </div>
            <div>
              <label className="label" htmlFor="state">State</label>
              <select id="state" name="state" required={!checksDisabled} autoComplete="address-level1" defaultValue={v("state")} className="input">
                <option value="">Select…</option>
                {US_STATES.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="zip">ZIP code</label>
              <input id="zip" name="zip" required={!checksDisabled} inputMode="numeric" autoComplete="postal-code" defaultValue={v("zip")} className="input" />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="phone">Phone (for the carrier, optional)</label>
            <input id="phone" name="phone" type="tel" autoComplete="tel" defaultValue={v("phone")} className="input" />
          </div>
        </section>

        {!user && (
          <section className="rounded-xl bg-white p-4 ring-1 ring-ink/10">
            <label className="flex items-center gap-2 text-sm font-medium">
              <input type="checkbox" name="createAccount" checked={createAccount} onChange={(e) => setCreateAccount(e.target.checked)} />
              Create an account to track all your orders (optional)
            </label>
            {createAccount && (
              <div className="mt-3">
                <label className="label" htmlFor="password">Password (min. 10 characters)</label>
                <input id="password" name="password" type="password" minLength={10} required autoComplete="new-password" className="input" />
              </div>
            )}
          </section>
        )}

        {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-800 ring-1 ring-red-200">{error}</p>}

        {!paymentsLive && (
          <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-200">
            Payments are not configured yet (STRIPE_SECRET_KEY is empty). The order will be created as &quot;awaiting payment&quot;.
          </p>
        )}

        {checksDisabled && (
          <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-200">
            Test mode: address and ZIP checks are off (CHECKOUT_SKIP_VALIDATION).
          </p>
        )}

        <button className="btn btn-primary w-full" disabled={pending}>
          {pending ? "Starting secure payment…" : `Continue to payment · ${money(subtotalCents + shipping)}`}
        </button>
        <p className="text-center text-xs text-ink/50">
          Payment is processed securely by Stripe. By placing a pre-order you agree to our{" "}
          <Link href="/legal/terms" className="underline">terms of sale</Link>.
        </p>
      </form>

      <aside className="card h-fit p-5 lg:sticky lg:top-24">
        <h2 className="font-semibold">Order summary</h2>
        <ul className="mt-4 space-y-3 text-sm">
          {lines.map((l) => (
            <li key={l.productId + l.optionLabel} className="flex justify-between gap-3">
              <span>
                {l.qty} × {l.name}
                {l.optionLabel && <span className="block text-ink/55">{l.optionLabel}</span>}
              </span>
              <span className="font-medium">{money(l.unitPriceCents * l.qty)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-1.5 border-t border-ink/10 pt-4 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(subtotalCents)}</dd></div>
          <div className="flex justify-between"><dt>Shipping</dt><dd>{shipping ? money(shipping) : "Free"}</dd></div>
          <div className="flex justify-between text-ink/55"><dt>Sales tax</dt><dd>Calculated at payment</dd></div>
          <div className="flex justify-between border-t border-ink/10 pt-2 text-base font-bold"><dt>Total</dt><dd>{money(subtotalCents + shipping)}</dd></div>
        </dl>
      </aside>
    </div>
  );
}
