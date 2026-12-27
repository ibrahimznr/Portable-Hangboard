import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { money } from "@/lib/format";
import { productBySlug, reservedQty } from "@/lib/store";
import { AddToCart } from "./add-to-cart";
import { Gallery } from "./gallery";

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const p = productBySlug((await params).slug);
  return p ? { title: p.name, description: p.tagline } : {};
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const p = productBySlug((await params).slug);
  if (!p) notFound();
  const reserved = reservedQty(p.id);
  const left = p.preorder_limit != null ? Math.max(0, p.preorder_limit - reserved) : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:py-14">
      <div className="grid gap-10 md:grid-cols-2">
        <Gallery images={p.images} alt={p.name} />
        <div>
          {p.preorder ? (
            <span className="inline-block rounded-full bg-mist-200 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-accent-800">
              Pre-order
            </span>
          ) : null}
          <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{p.name}</h1>
          <p className="mt-2 text-ink/65">{p.tagline}</p>
          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-2xl font-bold">{money(p.price_cents)}</span>
            {p.compare_at_cents && p.compare_at_cents > p.price_cents && (
              <span className="text-ink/40 line-through">{money(p.compare_at_cents)}</span>
            )}
          </div>

          {left != null && p.preorder_limit != null && (
            <div className="mt-5">
              <div className="flex justify-between text-xs font-semibold text-ink/60">
                <span>{reserved} reserved</span>
                <span>{left > 0 ? `${left} left in this batch` : "Batch full"}</span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-mist-100">
                <div className="h-full rounded-full bg-accent-600" style={{ width: `${Math.min(100, (reserved / p.preorder_limit) * 100)}%` }} />
              </div>
            </div>
          )}

          <AddToCart
            product={{ id: p.id, slug: p.slug, name: p.name, price: p.price_cents, options: p.options, image: p.images[0] ?? "" }}
            soldOut={left === 0}
          />

          {p.ship_estimate && (
            <p className="mt-4 flex items-start gap-2 rounded-xl bg-white p-3 text-sm text-ink/70 ring-1 ring-ink/10">
              <span aria-hidden>🚚</span>
              <span>{p.ship_estimate}. If we can&apos;t ship on time we&apos;ll email you — you can cancel for a full refund.</span>
            </p>
          )}

          <div className="prose-plain mt-8 text-ink/80">
            {p.description.split(/\n{2,}/).map((para, i) => (
              <p key={i} className="whitespace-pre-line">{para}</p>
            ))}
          </div>

          {p.specs.length > 0 && (
            <div className="mt-8">
              <h2 className="font-display text-lg font-semibold">Specifications</h2>
              <dl className="mt-3 divide-y divide-ink/10 border-y border-ink/10 text-sm">
                {p.specs.map((s, i) => (
                  <div key={i} className="grid grid-cols-3 gap-4 py-2.5">
                    <dt className="text-ink/55">{s.label}</dt>
                    <dd className="col-span-2">{s.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
