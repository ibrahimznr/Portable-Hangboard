import type { Metadata } from "next";
import Image from "next/image";
import { publishedTests } from "@/lib/store";

export const metadata: Metadata = { title: "Durability tests" };

export default function TestsPage() {
  const tests = publishedTests();
  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="font-display text-4xl font-extrabold tracking-tight">Durability tests</h1>
      <p className="mt-3 max-w-2xl text-ink/65">
        A grip block is only as good as the load it can take. Here is how we test our prototypes — the method, the numbers and
        what we observed.
      </p>
      {tests.length === 0 ? (
        <p className="mt-10 rounded-2xl bg-white p-6 text-ink/70 ring-1 ring-ink/10">
          Testing is in progress. Results will be published here before the first batch ships.
        </p>
      ) : (
        <div className="mt-10 space-y-6">
          {tests.map((t) => (
            <article key={t.id} className="card grid gap-6 overflow-hidden md:grid-cols-[280px_1fr]">
              {t.image ? (
                <div className="relative aspect-[4/3] bg-mist-100 md:aspect-auto">
                  <Image src={t.image} alt={t.title} fill className="object-cover" sizes="280px" />
                </div>
              ) : (
                <div className="flex items-center justify-center bg-mist-100 p-8 font-display text-3xl font-extrabold text-accent-600">{t.metric}</div>
              )}
              <div className="p-6 md:pl-0">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-display text-xl font-semibold">{t.title}</h2>
                  {t.tested_on && <span className="text-xs text-ink/50">Tested {t.tested_on}</span>}
                </div>
                {t.image && t.metric && <div className="mt-1 font-display text-2xl font-extrabold text-accent-600">{t.metric}</div>}
                <h3 className="mt-4 text-xs font-semibold uppercase tracking-wider text-ink/50">Method</h3>
                <p className="mt-1 whitespace-pre-line text-ink/75">{t.method}</p>
                <h3 className="mt-4 text-xs font-semibold uppercase tracking-wider text-ink/50">Result</h3>
                <p className="mt-1 whitespace-pre-line text-ink/75">{t.result}</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
