"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useCart } from "@/components/cart";
import { money } from "@/lib/format";

function CartInner() {
  const { lines, subtotalCents, setQty, remove, ready } = useCart();
  const cancelled = useSearchParams().get("cancelled");

  if (!ready) return null;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-display text-3xl font-extrabold tracking-tight">Your cart</h1>
      {cancelled && (
        <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-200">
          Payment was cancelled — you have not been charged. Your cart is still here.
        </p>
      )}
      {lines.length === 0 ? (
        <div className="mt-10 text-center">
          <p className="text-ink/60">Your cart is empty.</p>
          <Link href="/#product" className="btn btn-primary mt-6">Shop</Link>
        </div>
      ) : (
        <>
          <ul className="mt-8 divide-y divide-ink/10 border-y border-ink/10">
            {lines.map((l) => (
              <li key={l.productId + l.optionLabel} className="flex gap-4 py-5">
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-wood-100">
                  {l.image && <Image src={l.image} alt="" fill className="object-cover" sizes="80px" unoptimized={l.image.endsWith(".svg")} />}
                </div>
                <div className="flex-1">
                  <Link href={`/products/${l.slug}`} className="font-semibold hover:underline">{l.name}</Link>
                  {l.optionLabel && <div className="text-sm text-ink/60">{l.optionLabel}</div>}
                  <div className="mt-2 flex items-center gap-3">
                    <select
                      className="rounded-lg border border-ink/15 bg-white px-2 py-1 text-sm"
                      value={l.qty}
                      onChange={(e) => setQty(l.productId, l.optionLabel, Number(e.target.value))}
                      aria-label="Quantity"
                    >
                      {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => <option key={n}>{n}</option>)}
                    </select>
                    <button className="text-sm text-ink/50 underline hover:text-ink" onClick={() => remove(l.productId, l.optionLabel)}>
                      Remove
                    </button>
                  </div>
                </div>
                <div className="font-semibold">{money(l.unitPriceCents * l.qty)}</div>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex items-center justify-between text-lg">
            <span>Subtotal</span>
            <span className="font-bold">{money(subtotalCents)}</span>
          </div>
          <p className="mt-1 text-sm text-ink/55">Shipping and sales tax are calculated at checkout.</p>
          <Link href="/checkout" className="btn btn-primary mt-6 w-full">Check out</Link>
        </>
      )}
    </div>
  );
}

export default function CartPage() {
  return (
    <Suspense>
      <CartInner />
    </Suspense>
  );
}
