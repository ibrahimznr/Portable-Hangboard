"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/** Yapışkan üst menü. Ana sayfanın tepesinde saydamdır; ürünün ipi menünün arkasından geçer. */
export function HeaderShell({ children }: { children: React.ReactNode }) {
  const home = usePathname() === "/";
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    // Üstteki siyah çubuk kayıp menü tepeye yapışınca zemin gelir
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`sticky top-0 z-30 border-b text-hero-ink transition-colors ${home && !scrolled ? "border-white/40 bg-transparent" : "border-hero-ink/10 bg-hero/95 backdrop-blur"}`}>
      {children}
    </header>
  );
}
