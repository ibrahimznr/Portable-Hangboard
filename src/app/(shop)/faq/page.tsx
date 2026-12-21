import type { Metadata } from "next";
import { publishedFaqs, settings } from "@/lib/store";

export const metadata: Metadata = { title: "FAQ" };

export default function FaqPage() {
  const faqs = publishedFaqs();
  const s = settings();
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-display text-4xl font-extrabold tracking-tight">Frequently asked questions</h1>
      <div className="mt-8 divide-y divide-ink/10 border-y border-ink/10">
        {faqs.map((f) => (
          <details key={f.id} className="group py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold">
              {f.question}
              <span className="text-2xl text-ink/40 transition group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 whitespace-pre-line text-ink/70">{f.answer}</p>
          </details>
        ))}
      </div>
      {s.contact_email && (
        <p className="mt-8 text-ink/65">
          Still have a question? Email us at <a className="font-semibold underline" href={`mailto:${s.contact_email}`}>{s.contact_email}</a>.
        </p>
      )}
    </div>
  );
}
