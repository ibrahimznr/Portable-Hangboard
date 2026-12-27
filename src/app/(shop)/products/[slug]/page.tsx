import type { Metadata } from "next";
import { notFound } from "next/navigation";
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

  const paragraphs = (p.description.trim() || p.tagline).split(/(?:\r?\n){2,}/);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 text-hero-ink md:py-14">
      {/* Sayfanın tamamı üst menüyle aynı zeminde; şeffaf ürün fotoğrafları kutu gibi durmaz */}
      <style dangerouslySetInnerHTML={{ __html: "body{background:var(--color-hero)}" }} />
      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-[1.2fr_1fr] lg:gap-14">
        <Gallery images={p.images} alt={p.name} />
        <div>
          {p.preorder ? (
            <span className="inline-block rounded-md bg-hero-btn/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-hero-link">
              Pre-order
            </span>
          ) : null}
          <h1 className="mt-4 font-display text-3xl leading-tight font-extrabold tracking-tight sm:text-4xl">{p.name}</h1>
          <div className="prose-plain mt-4 text-hero-ink/75">
            {paragraphs.map((para, i) => (
              <p key={i} className="whitespace-pre-line">{para}</p>
            ))}
          </div>

          <AddToCart
            product={{ id: p.id, slug: p.slug, name: p.name, price: p.price_cents, options: p.options, image: p.images[0] ?? "" }}
            compareAt={p.compare_at_cents}
            soldOut={left === 0}
          >
            {p.specs.length > 0 && (
              <ul className="space-y-3">
                {p.specs.map((s, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-hero-link">
                      <path d="m5 12.5 4.5 4.5L19 7.5" />
                    </svg>
                    <span>{[s.label.trim(), s.value.trim()].filter(Boolean).join(": ")}</span>
                  </li>
                ))}
              </ul>
            )}
          </AddToCart>

          {left != null && p.preorder_limit != null && (
            <div className="mt-6">
              <div className="flex justify-between text-xs font-semibold text-hero-ink/75">
                <span>{reserved} reserved</span>
                <span>{left > 0 ? `${left} left in this batch` : "Batch full"}</span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-hero-ink/10">
                <div className="h-full rounded-full bg-hero-btn" style={{ width: `${Math.min(100, (reserved / p.preorder_limit) * 100)}%` }} />
              </div>
            </div>
          )}

          {p.ship_estimate && (
            <p className="mt-5 flex items-start gap-2 rounded-xl border border-hero-ink/15 p-3 text-sm text-hero-ink/75">
              <span aria-hidden>🚚</span>
              <span>{p.ship_estimate}. If we can&apos;t ship on time we&apos;ll email you — you can cancel for a full refund.</span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
