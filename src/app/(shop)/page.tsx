import Image from "next/image";
import Link from "next/link";
import { money } from "@/lib/format";
import { parseHeroImage } from "@/lib/hero-image";
import { aboutText, activeProducts, publishedFaqs, publishedTests, reservedQty, settings } from "@/lib/store";

const FEATURES = [
  { t: "One solid block", d: "CNC-machined from a single piece of kiln-dried hardwood. No glue lines, no screws." },
  { t: "Multiple edge depths", d: "Train progressively from deep, friendly edges down to small crimps, plus a pinch slot." },
  { t: "Goes anywhere", d: "Fits in a backpack. Train at home, at the gym, at the crag or in a hotel room." },
  { t: "Skin-friendly finish", d: "Hand-sanded and oil-finished: grippy, warm and easy on your fingertips." },
];

const USES = [
  { t: "Lift it", d: "Clip a loading pin or a kettlebell to the cord and lift from the floor. Precise, measurable loads." },
  { t: "Pulley assisted", d: "Run the cord through a pulley to take weight off for rehab or easier sessions." },
  { t: "Hang it", d: "Loop the cord over a pull-up bar, beam or tree branch and hang like a classic board." },
];

const STEPS = [
  { t: "Pre-order", d: "Reserve your block. You get an order code right away." },
  { t: "Batch closes", d: "We size the production run to the pre-orders we receive." },
  { t: "CNC + hand finish", d: "Each block is machined, inspected, sanded and oiled." },
  { t: "Ships to you", d: "Tracked international shipping, with the cost for your country shown at checkout. We email you at every step." },
];

export default function Home() {
  const s = settings();
  const products = activeProducts();
  const hero = products[0];
  const heroImage = parseHeroImage(s.hero_image);
  const tests = publishedTests().slice(0, 3);
  const faqs = publishedFaqs().slice(0, 4);

  return (
    <>
      {/* -mt-16: zemin ve ip, saydam üst menünün (h-16) arkasına uzanır */}
      <section className="-mt-16 overflow-hidden bg-hero pt-16 text-hero-ink">
        <div className="mx-auto grid max-w-6xl items-center gap-x-8 px-4 md:grid-cols-2">
          <div className="pt-12 pb-4 md:py-16">
            <h1 className="font-display text-[clamp(3rem,5.3vw,4.75rem)] leading-[0.98] font-semibold tracking-[-0.04em] [font-stretch:112%]">
              {s.hero_title}
            </h1>
            <p className="mt-7 max-w-[30em] text-lg leading-normal text-hero-muted lg:text-xl">{s.hero_subtitle}</p>
            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-3">
              {hero && (
                <Link href={`/products/${hero.slug}`} className="btn min-h-14 bg-hero-btn text-hero-btn-ink hover:brightness-85 !px-8 !text-base">
                  Pre-order from {money(hero.price_cents)}
                </Link>
              )}
              <Link href="/#how-it-works" className="py-3 font-semibold underline decoration-2 underline-offset-[6px] hover:text-hero-link">See how it works</Link>
            </div>
            {s.topbar_guarantee && <p className="mt-7 text-hero-muted">{s.topbar_guarantee}</p>}
          </div>
          {/* Telefonda ip metnin altında başladığı için üst ucu yumuşatılır */}
          <div className="flex justify-center max-md:[mask-image:linear-gradient(to_bottom,transparent,black_18%)] md:-mt-16 md:self-start">
            {heroImage ? (
              <Image
                src={heroImage.src}
                alt={hero?.name ?? s.store_name}
                width={heroImage.width}
                height={heroImage.height}
                priority
                className="h-auto max-h-[480px] w-auto max-w-full object-contain object-top md:max-h-[690px]"
                sizes="(min-width: 768px) 50vw, 100vw"
              />
            ) : (
            <Image
              src="/images/hero-block.webp"
              alt="Hardwood grip block with three finger edges marked 25, 22 and 20, hanging from a blue cord"
              width={1300}
              height={1700}
              priority
              className="h-auto w-full max-w-[420px] md:max-w-[600px]"
              sizes="(min-width: 768px) 50vw, 420px"
            />
            )}
          </div>
        </div>
      </section>

      <section id="shop" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20">
        <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Shop</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => {
            const left = p.preorder_limit != null ? Math.max(0, p.preorder_limit - reservedQty(p.id)) : null;
            return (
              <Link key={p.id} href={`/products/${p.slug}`} className="card group overflow-hidden transition hover:shadow-lg">
                <div className="relative aspect-square">
                  {p.images[0] && (
                    <Image src={p.images[0]} alt={p.name} fill className="object-contain transition group-hover:scale-[1.02]" sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" unoptimized={p.images[0].endsWith(".svg")} />
                  )}
                </div>
                <div className="p-5">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="font-display text-lg font-semibold">{p.name}</h3>
                    <div className="font-semibold">{money(p.price_cents)}</div>
                  </div>
                  <p className="mt-1 text-sm text-ink/60">{p.tagline}</p>
                  {left != null && (
                    <p className="mt-3 text-xs font-semibold text-accent-600">
                      {left > 0 ? `${left} of ${p.preorder_limit} left in this batch` : "Sold out — join the next batch"}
                    </p>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <div id="how-it-works" className="scroll-mt-16">
      <section className="bg-ink text-white">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">How It Works</h2>
          <p className="mt-3 text-white/65">Three ways to train with one block.</p>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {USES.map((u, i) => (
              <div key={u.t} className="rounded-2xl border border-white/10 p-6">
                <div className="font-display text-4xl font-extrabold text-accent-400">0{i + 1}</div>
                <h3 className="mt-3 text-lg font-semibold">{u.t}</h3>
                <p className="mt-2 text-sm text-white/65">{u.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="border-b border-ink/10 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <h3 className="font-display text-2xl font-bold tracking-tight">How the pre-order works</h3>
          <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((st, i) => (
              <li key={st.t}>
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-mist-200 font-bold text-accent-800">{i + 1}</div>
                <h4 className="mt-4 font-semibold">{st.t}</h4>
                <p className="mt-1 text-sm text-ink/60">{st.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      </div>

      <section id="highlights" className="mx-auto max-w-6xl scroll-mt-16 px-4 py-20">
        <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Highlights</h2>
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <div key={f.t}>
              <div className="h-1 w-10 rounded bg-accent-400" />
              <h3 className="mt-4 font-display text-lg font-semibold">{f.t}</h3>
              <p className="mt-2 text-sm text-ink/65">{f.d}</p>
            </div>
          ))}
        </div>
        <div className="mt-16 flex flex-wrap items-end justify-between gap-4">
          <h3 className="font-display text-2xl font-bold tracking-tight">Built to be loaded</h3>
          <Link href="/tests" className="text-sm font-semibold underline underline-offset-4">All test results →</Link>
        </div>
        {tests.length ? (
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {tests.map((t) => (
              <div key={t.id} className="card p-6">
                <div className="font-display text-2xl font-extrabold text-accent-600">{t.metric}</div>
                <h4 className="mt-2 font-semibold">{t.title}</h4>
                <p className="mt-2 text-sm text-ink/60">{t.result}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-6 max-w-2xl text-ink/65">
            Our prototypes are going through static load and fatigue testing right now. We publish every result here — methods
            included — before the first block ships.
          </p>
        )}
      </section>

      <section id="faq" className="scroll-mt-16 border-y border-ink/10 bg-white">
          <div className="mx-auto max-w-3xl px-4 py-20">
          <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">FAQ</h2>
          <div className="mt-8 divide-y divide-ink/10 border-y border-ink/10">
            {faqs.map((f) => (
              <details key={f.id} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                  {f.question}
                  <span className="text-xl text-ink/40 transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 whitespace-pre-line text-ink/70">{f.answer}</p>
              </details>
            ))}
          </div>
          <Link href="/faq" className="mt-6 inline-block text-sm font-semibold underline underline-offset-4">All questions →</Link>
        </div>
        </section>

      <section id="about" className="mx-auto max-w-3xl scroll-mt-16 px-4 pt-20">
        <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">About</h2>
        <div className="prose-plain mt-6 text-lg text-ink/75">
          {aboutText(s).split(/\n{2,}/).map((para, i) => (
            <p key={i} className="whitespace-pre-line">{para}</p>
          ))}
        </div>
        {s.contact_email && <a href={`mailto:${s.contact_email}`} className="mt-6 inline-block font-semibold underline underline-offset-4">{s.contact_email}</a>}
      </section>
    </>
  );
}
