import Link from "next/link";
import { currentUser } from "@/lib/auth";
import { settings } from "@/lib/store";
import { CartButton } from "./cart-button";
import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";
import { TopBar } from "./top-bar";

const NAV = [
  { href: "/#product", label: "Shop" },
  { href: "/tests", label: "Durability tests" },
  { href: "/faq", label: "FAQ" },
  { href: "/order-status", label: "Order status" },
];

export async function Header() {
  const s = settings();
  const user = await currentUser();
  return (
    <>
      <TopBar shipping={s.topbar_shipping} guarantee={s.topbar_guarantee} email={s.topbar_email} />
      {s.announcement && (
        <div className="bg-wood-200 px-4 py-1.5 text-center text-xs font-medium text-wood-800 sm:text-sm">
          {s.announcement}
        </div>
      )}
      <header className="sticky top-0 z-30 border-b border-ink/10 bg-wood-50/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
          <MobileNav nav={NAV} accountHref={user ? "/account" : "/account/login"} />
          <Link href="/" className="leading-none">
            <Logo name={s.store_name} src={s.logo} className="text-2xl" />
          </Link>
          <nav className="ml-8 hidden gap-6 text-sm font-medium text-ink/70 md:flex">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="hover:text-ink">
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <Link
              href={user ? "/account" : "/account/login"}
              className="hidden rounded-full px-3 py-2 text-sm font-medium text-ink/70 hover:text-ink sm:block"
            >
              {user ? "My account" : "Log in"}
            </Link>
            <CartButton />
          </div>
        </div>
      </header>
    </>
  );
}
