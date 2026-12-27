"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/components/cart";
import { money } from "@/lib/format";
import type { ProductOption } from "@/lib/types";

type P = { id: number; slug: string; name: string; price: number; options: ProductOption[]; image: string };

/** Fiyat (seçeneğe göre değişir), seçenekler, özellikler (children), adet ve sepete ekle düğmesi */
export function AddToCart({ product, compareAt, soldOut, children }: { product: P; compareAt: number | null; soldOut: boolean; children?: React.ReactNode }) {
  const { add } = useCart();
  const [opt, setOpt] = useState(product.options[0]?.label ?? "");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const delta = product.options.find((o) => o.label === opt)?.priceDeltaCents ?? 0;
  const unit = product.price + delta;

  return (
    <div className="mt-6 space-y-6">
      <div className="flex items-baseline gap-3">
        <span className="text-4xl font-bold tracking-tight">{money(unit)}</span>
        {compareAt != null && compareAt > product.price && (
          <s className="text-xl text-hero-ink/60"><span className="sr-only">Regular price </span>{money(compareAt + delta)}</s>
        )}
      </div>

      {product.options.length > 0 && (
        <fieldset>
          <legend className="sr-only">Options</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {product.options.map((o) => (
              <label
                key={o.label}
                className={`cursor-pointer rounded-xl border-2 p-4 transition has-focus-visible:outline-2 has-focus-visible:outline-offset-2 ${opt === o.label ? "border-hero-btn bg-hero-btn/10" : "border-hero-ink/20 hover:border-hero-ink/50"}`}
              >
                <input type="radio" name="opt" className="sr-only" checked={opt === o.label} onChange={() => setOpt(o.label)} />
                <span className="block font-semibold">{o.label}</span>
                <span className="mt-0.5 block text-sm text-hero-ink/75">{money(product.price + (o.priceDeltaCents ?? 0))}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {children}

      <div className="flex items-stretch gap-3">
        <div className="flex items-center rounded-lg border border-hero-ink/25">
          <button type="button" className="cursor-pointer px-4 py-3 text-lg disabled:opacity-40" disabled={qty <= 1} onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease">−</button>
          <span className="w-6 text-center font-semibold" aria-live="polite">{qty}</span>
          <button type="button" className="cursor-pointer px-4 py-3 text-lg disabled:opacity-40" disabled={qty >= 10} onClick={() => setQty((q) => Math.min(10, q + 1))} aria-label="Increase">+</button>
        </div>
        <button
          type="button"
          className="btn min-h-14 flex-1 cursor-pointer bg-hero-btn !text-base text-hero-btn-ink hover:brightness-85"
          disabled={soldOut}
          onClick={() => {
            add({ productId: product.id, slug: product.slug, name: product.name, optionLabel: opt, unitPriceCents: unit, qty, image: product.image });
            setAdded(true);
          }}
        >
          {soldOut ? "Sold out" : "Add to Cart"}
        </button>
      </div>
      {added && (
        <p role="status" className="text-sm">
          ✓ Added to your cart. <Link href="/cart" className="font-semibold underline">View cart & check out →</Link>
        </p>
      )}
    </div>
  );
}
