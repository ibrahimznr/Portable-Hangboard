"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/** Üst menü. Ana sayfada kaydırdıkça ekrandaki bölümün başlığı işaretlenir. */
export function NavLinks({ nav }: { nav: { id: string; label: string }[] }) {
  const home = usePathname() === "/";
  const [active, setActive] = useState("");

  useEffect(() => {
    if (!home) return;
    const update = () => {
      const line = window.innerHeight * 0.35;
      const atEnd = window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      const passed = nav.filter((n) => (document.getElementById(n.id)?.getBoundingClientRect().top ?? Infinity) <= line);
      setActive((atEnd ? nav.at(-1) : passed.at(-1))?.id ?? "");
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [home, nav]);

  return (
    <nav aria-label="Main" className="ml-8 hidden gap-6 text-sm font-medium lg:flex xl:ml-12 xl:gap-8">
      {nav.map((n) => {
        const on = home && active === n.id;
        return (
          <Link
            key={n.id}
            href={`/#${n.id}`}
            aria-current={on ? "location" : undefined}
            className={`border-b-2 py-1 transition-colors hover:text-hero-link ${on ? "border-current text-hero-link" : "border-transparent"}`}
          >
            {n.label}
          </Link>
        );
      })}
    </nav>
  );
}
