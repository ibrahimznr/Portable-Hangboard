import Link from "next/link";
import { currentUser } from "@/lib/auth";
import { settings } from "@/lib/store";
import { CartButton } from "./cart-button";
import { HeaderShell } from "./header-shell";
import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";
import { NavLinks } from "./nav-links";
import { TopBar } from "./top-bar";

// Sıra ana sayfadaki bölümlerin sırasıyla aynıdır
const NAV = [
  { id: "shop", label: "Shop" },
  { id: "how-it-works", label: "How It Works" },
  { id: "highlights", label: "Highlights" },
  { id: "faq", label: "FAQ" },
  { id: "about", label: "About" },
];
const MOBILE_NAV = [...NAV.map((n) => ({ href: `/#${n.id}`, label: n.label })), { href: "/order-status", label: "Order status" }];

export async function Header() {
  const s = settings();
  const user = await currentUser();
  return (
    <>
      <TopBar shipping={s.topbar_shipping} guarantee={s.topbar_guarantee} email={s.topbar_email} />
      {s.announcement && (
        <div className="bg-mist-100 px-4 py-1.5 text-center text-xs font-medium text-ink/80 sm:text-sm">
          {s.announcement}
        </div>
      )}
      <HeaderShell>
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
          <MobileNav nav={MOBILE_NAV} accountHref={user ? "/account" : "/account/login"} />
          <Link href="/" className="leading-none">
            <Logo name={s.store_name} src={s.logo} className="text-2xl" />
          </Link>
          <NavLinks nav={NAV} />
          <div className="ml-auto flex items-center gap-2">
            <Link
              href={user ? "/account" : "/account/login"}
              className="hidden rounded-full px-3 py-2 text-sm font-medium hover:text-hero-link lg:block"
            >
              {user ? "My account" : "Log in"}
            </Link>
            <CartButton />
          </div>
        </div>
      </HeaderShell>
    </>
  );
}
