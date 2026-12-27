"use client";

import Link from "next/link";
import { useState } from "react";

export function MobileNav({ nav, accountHref }: { nav: { href: string; label: string }[]; accountHref: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="lg:hidden">
      <button className="-ml-2 rounded-full p-2 hover:bg-hero-ink/5" onClick={() => setOpen((o) => !o)} aria-label="Menu" aria-expanded={open}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      {open && (
        <div className="absolute inset-x-0 top-16 border-b border-ink/10 bg-mist-50 px-4 pb-4 text-ink shadow-sm">
          {[...nav, { href: accountHref, label: "My account" }].map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="block border-b border-ink/5 py-3 text-base font-medium">
              {n.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
