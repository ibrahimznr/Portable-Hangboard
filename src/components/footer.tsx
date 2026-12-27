import Link from "next/link";
import { settings } from "@/lib/store";
import { CookieSettingsButton } from "./cookie-consent";
import { Logo } from "./logo";

export function Footer() {
  const s = settings();
  return (
    <footer className="mt-24 border-t border-ink/10 bg-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 text-sm sm:grid-cols-3">
        <div>
          <Logo name={s.store_name} src={s.logo} className="text-xl" />
          <p className="mt-2 text-ink/60">CNC-machined hardwood grip trainers. Designed and made in Türkiye.</p>
        </div>
        <div className="flex flex-col gap-2 text-ink/70">
          <Link href="/faq" className="hover:text-ink">FAQ</Link>
          <Link href="/tests" className="hover:text-ink">Durability tests</Link>
          <Link href="/order-status" className="hover:text-ink">Track your order</Link>
          {s.contact_email && <a href={`mailto:${s.contact_email}`} className="hover:text-ink">{s.contact_email}</a>}
        </div>
        <div className="flex flex-col gap-2 text-ink/70">
          <Link href="/legal/terms" className="hover:text-ink">Terms of sale</Link>
          <Link href="/legal/shipping-returns" className="hover:text-ink">Shipping & returns</Link>
          <Link href="/legal/privacy" className="hover:text-ink">Privacy policy</Link>
          <Link href="/legal/safety" className="hover:text-ink">Safety & warnings</Link>
          <CookieSettingsButton className="cursor-pointer text-left hover:text-ink" />
        </div>
      </div>
      <div className="border-t border-ink/5 py-4 text-center text-xs text-ink/50">
        © {new Date().getFullYear()} {s.store_name}. Prices in USD.
      </div>
    </footer>
  );
}
