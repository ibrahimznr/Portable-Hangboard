import type { Metadata } from "next";
import { notFound } from "next/navigation";

const PAGES: Record<string, { title: string; notes: string[] }> = {
  terms: {
    title: "Terms of sale",
    notes: [
      "Seller identity and contact details (company name, address).",
      "Pre-order terms: when the card is charged, the estimated ship window, and the customer's right to cancel for a full refund if the ship date is missed (FTC Mail, Internet, or Telephone Order Merchandise Rule).",
      "Pricing, currency (USD), sales tax and import duties.",
      "Limitation of liability and governing law.",
    ],
  },
  "shipping-returns": {
    title: "Shipping & returns",
    notes: [
      "Ship-from country, carriers, delivery times to the US.",
      "Who pays duties and import fees (DDP vs DDU).",
      "Return window, condition of returned items, refund method and timing.",
      "Damaged or lost shipments.",
    ],
  },
  privacy: {
    title: "Privacy policy",
    notes: [
      "What personal data is collected (name, email, address, phone, order history) and why.",
      "Payment data is handled by Stripe; card numbers never reach this site.",
      "Data retention, customer rights (e.g. CCPA/CPRA for California residents), contact for privacy requests.",
      "Cookies: this site uses a session cookie for login, local storage for the cart and a cookie that remembers the cookie choice (180 days).",
      "Google Analytics: loaded only after the visitor accepts; what is collected, retention, and how to withdraw consent (Cookie settings in the footer).",
    ],
  },
  safety: {
    title: "Safety & warnings",
    notes: [
      "Rated load limit and the test basis for it.",
      "Warm-up, progressive loading and injury warnings.",
      "Inspection before each use (wood cracks, cord wear) and when to retire the product.",
      "Assumption of risk language.",
    ],
  },
};

export async function generateMetadata({ params }: PageProps<"/legal/[page]">): Promise<Metadata> {
  const p = PAGES[(await params).page];
  return p ? { title: p.title } : {};
}

export default async function LegalPage({ params }: PageProps<"/legal/[page]">) {
  const p = PAGES[(await params).page];
  if (!p) notFound();
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-display text-4xl font-extrabold tracking-tight">{p.title}</h1>
      <div className="mt-8 rounded-2xl border-2 border-dashed border-amber-400 bg-amber-50 p-6 text-amber-950">
        <p className="font-bold">[LEGAL TEXT — TO BE PROVIDED BY YOUR LAWYER BEFORE LAUNCH]</p>
        <p className="mt-3 text-sm">This page must cover at least:</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
          {p.notes.map((n) => <li key={n}>{n}</li>)}
        </ul>
      </div>
    </div>
  );
}
