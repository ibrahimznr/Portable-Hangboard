"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/components/cart";
import { money } from "@/lib/format";
import type { ProductOption } from "@/lib/types";

type P = { id: number; slug: string; name: string; price: number; options: ProductOption[]; image: string };

export function AddToCart({ product, soldOut }: { product: P; soldOut: boolean }) {
  const { add } = useCart();
  const [opt, setOpt] = useState(product.options[0]?.label ?? "");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const delta = product.options.find((o) => o.label === opt)?.priceDeltaCents ?? 0;
  const unit = product.price + delta;

  return (
    <div className="mt-6 space-y-5">
      {product.options.length > 0 && (
        <fieldset>
          <legend className="label">Finish</legend>
          <div className="flex flex-wrap gap-2">
            {product.options.map((o) => (
              <label
                key={o.label}
                className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-medium transition ${opt === o.label ? "border-ink bg-ink text-white" : "border-ink/20 bg-white hover:border-ink"}`}
              >
                <input type="radio" name="opt" className="sr-only" checked={opt === o.label} onChange={() => setOpt(o.label)} />
                {o.label}
                {o.priceDeltaCents ? ` (+${money(o.priceDeltaCents)})` : ""}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <div className="flex items-center gap-3">
        <div className="flex items-center rounded-full border border-ink/20 bg-white">
          <button className="px-4 py-3 text-lg" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease">−</button>
          <span className="w-6 text-center font-semibold">{qty}</span>
          <button className="px-4 py-3 text-lg" onClick={() => setQty((q) => Math.min(10, q + 1))} aria-label="Increase">+</button>
        </div>
        <button
          className="btn btn-primary flex-1"
          disabled={soldOut}
          onClick={() => {
            add({ productId: product.id, slug: product.slug, name: product.name, optionLabel: opt, unitPriceCents: unit, qty, image: product.image });
            setAdded(true);
          }}
        >
          {soldOut ? "Sold out" : `Add to cart · ${money(unit * qty)}`}
        </button>
      </div>
      {added && (
        <p className="text-sm text-emerald-700">
          Added to your cart. <Link href="/cart" className="font-semibold underline">View cart & check out →</Link>
        </p>
      )}
    </div>
  );
}
