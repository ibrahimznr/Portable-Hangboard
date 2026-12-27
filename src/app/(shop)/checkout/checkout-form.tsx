"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useCart } from "@/components/cart";
import { money } from "@/lib/format";
import { addressRules, ALL_COUNTRIES, countryName } from "@/lib/regions";
import { shippingCost, type ShippingCountry } from "@/lib/shipping";
import { placeOrder } from "./actions";

type Props = {
  user: { email: string; name: string } | null;
  prefill: Record<string, string> | null;
  /** Gönderim yapılan ülkeler ve ücretleri */
  shipTo: ShippingCountry[];
  paymentsLive: boolean;
  /** Test modu: adres alanları zorunlu değil (bkz. lib/checkout-mode.ts) */
  checksDisabled: boolean;
};

const HEADING = "font-display text-lg font-semibold";

function Field({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return <input placeholder={label} aria-label={label} className="input" {...props} />;
}

/** Teslimat ve fatura adresi aynı alanları kullanır; fatura alanlarının adı "billing_" ile başlar. */
function AddressFields({ prefix = "", section, required, value, countries, country, setCountry }: {
  prefix?: string;
  section: "shipping" | "billing";
  required: boolean;
  value: (k: string) => string;
  countries: string[];
  country: string;
  setCountry: (c: string) => void;
}) {
  const c = addressRules(country);
  const auto = (t: string) => `${section} ${t}`;
  return (
    <div className="space-y-3">
      <Field label="Full name" name={`${prefix}name`} required={required} autoComplete={auto("name")} defaultValue={value("name")} />
      <Field label="Address line 1" name={`${prefix}address1`} required={required} autoComplete={auto("address-line1")} defaultValue={value("address1")} />
      <Field label="Address line 2 (optional)" name={`${prefix}address2`} autoComplete={auto("address-line2")} defaultValue={value("address2")} />
      <select name={`${prefix}country`} aria-label="Country" required autoComplete={auto("country")} value={country} onChange={(e) => setCountry(e.target.value)} className="input">
        <option value="">Select country</option>
        {countries.map((k) => <option key={k} value={k}>{countryName(k)}</option>)}
      </select>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="City" name={`${prefix}city`} required={required} autoComplete={auto("address-level2")} defaultValue={value("city")} />
        {c.regions ? <select key={country} name={`${prefix}state`} aria-label={c.region} required={required} autoComplete={auto("address-level1")} defaultValue={c.regions.some((r) => r.code === value("state")) ? value("state") : ""} className="input">
          <option value="">{c.region}</option>
          {c.regions.map((r) => <option key={r.code} value={r.code}>{r.name}</option>)}
        </select> : (
          <Field key={country} label={c.region} name={`${prefix}state`} autoComplete={auto("address-level1")} defaultValue={country === value("country") ? value("state") : ""} />
        )}
      </div>
      <Field label={c.postal} name={`${prefix}zip`} required={required && c.postalRequired} inputMode={country === "US" ? "numeric" : undefined} autoComplete={auto("postal-code")} defaultValue={value("zip")} />
    </div>
  );
}

export function CheckoutForm({ user, prefill, shipTo, paymentsLive, checksDisabled }: Props) {
  const { lines, subtotalCents, ready } = useCart();
  const [error, setError] = useState<string | null>(null);
  const [createAccount, setCreateAccount] = useState(false);
  const [sameBilling, setSameBilling] = useState(true);
  const [country, setCountry] = useState(() => {
    const wanted = prefill?.country || "US";
    return shipTo.some((c) => c.code === wanted) ? wanted : "";
  });
  const [billingCountry, setBillingCountry] = useState("US");
  const [pending, start] = useTransition();
  const dest = shipTo.find((c) => c.code === country);
  const shipping = dest ? shippingCost(dest, subtotalCents) : null; // null: ülke seçilmedi
  const total = subtotalCents + (shipping ?? 0);

  if (!ready) return null;
  if (!lines.length) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <p className="text-ink/60">Your cart is empty.</p>
        <Link href="/#shop" className="btn btn-primary mt-6">Shop</Link>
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

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="font-display text-3xl font-bold tracking-tight">Checkout</h1>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_320px]">
        <form onSubmit={onSubmit} className="space-y-7">
          <p className="rounded-lg bg-mist-100 p-4 text-sm text-ink/80">
            {user ? (
              <>Ordering as <b>{user.email}</b></>
            ) : (
              <>Have an account? <Link href="/account/login?next=/checkout" className="font-medium text-accent-600 underline">Log in</Link> for faster checkout, or continue as a guest below.</>
            )}
          </p>

          <section className="space-y-3">
            <h2 className={HEADING}>Contact</h2>
            {!user && <Field label="Email" name="email" type="email" required autoComplete="email" />}
            <Field label="Phone for delivery (optional)" name="phone" type="tel" autoComplete="tel" defaultValue={prefill?.phone} />
          </section>

          <section className="space-y-3">
            <h2 className={HEADING}>Shipping address</h2>
            <AddressFields section="shipping" countries={shipTo.map((c) => c.code)} country={country} setCountry={setCountry} required={!checksDisabled} value={(k) => prefill?.[k] || (k === "name" ? user?.name ?? "" : "")} />
          </section>

          <div className="space-y-3 text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" name="sameBilling" checked={sameBilling} onChange={(e) => setSameBilling(e.target.checked)} />
              Billing address is the same as shipping
            </label>
            {!user && (
              <label className="flex items-center gap-2">
                <input type="checkbox" name="createAccount" checked={createAccount} onChange={(e) => setCreateAccount(e.target.checked)} />
                Create an account to track all your orders (optional)
              </label>
            )}
            {!user && createAccount && (
              <Field label="Password (min. 10 characters)" name="password" type="password" minLength={10} required autoComplete="new-password" />
            )}
          </div>

          {!sameBilling && (
            <section className="space-y-3">
              <h2 className={HEADING}>Billing address</h2>
              <AddressFields prefix="billing_" section="billing" countries={ALL_COUNTRIES} country={billingCountry} setCountry={setBillingCountry} required={!checksDisabled} value={() => ""} />
            </section>
          )}

          <div className="space-y-4">
            {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800 ring-1 ring-red-200">{error}</p>}
            {(!paymentsLive || checksDisabled) && (
              <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-900 ring-1 ring-amber-200">
                Test mode:
                {!paymentsLive && " payments are not configured (STRIPE_SECRET_KEY is empty), the order will be saved as awaiting payment."}
                {checksDisabled && " Address checks are off (CHECKOUT_SKIP_VALIDATION)."}
              </p>
            )}
            <button className="btn btn-primary min-h-12 w-full !text-base" disabled={pending}>
              {pending ? "Please wait…" : paymentsLive ? "Continue to payment" : "Place order"}
            </button>
            <p className="text-xs text-ink/60">
              {paymentsLive && "Payment is processed securely by Stripe on the next page. "}
              You will get an order code and can track your order any time. By ordering you agree to our{" "}
              <Link href="/legal/terms" className="underline">terms of sale</Link>.
            </p>
          </div>
        </form>

        <aside className="card h-fit p-5 max-lg:order-first lg:sticky lg:top-24">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className={HEADING}>Order summary</h2>
            <Link href="/cart" className="text-sm text-ink/60 underline hover:text-ink">Edit cart</Link>
          </div>
          <ul className="mt-3 space-y-2 text-sm">
            {lines.map((l) => (
              <li key={l.productId + l.optionLabel} className="flex justify-between gap-3">
                <span className="text-ink/75">{l.name}{l.optionLabel && ` — ${l.optionLabel}`} × {l.qty}</span>
                <span className="font-medium">{money(l.unitPriceCents * l.qty)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-3 space-y-2 border-t border-ink/60 pt-3 text-sm text-ink/75">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(subtotalCents)}</dd></div>
            <div className="flex justify-between"><dt>Shipping</dt><dd aria-live="polite">{shipping == null ? "Select country" : shipping ? money(shipping) : "Free"}</dd></div>
            {paymentsLive && <div className="flex justify-between"><dt>Sales tax</dt><dd>Calculated at payment</dd></div>}
            <div className="flex justify-between border-t border-ink/60 pt-2.5 text-base font-bold text-ink"><dt>Total</dt><dd>{money(total)}</dd></div>
          </dl>
        </aside>
      </div>
    </div>
  );
}
