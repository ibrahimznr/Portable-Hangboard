"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/admin", label: "Pano" },
  { href: "/admin/orders", label: "Siparişler" },
  { href: "/admin/products", label: "Ürünler" },
  { href: "/admin/tests", label: "Dayanıklılık testleri" },
  { href: "/admin/faqs", label: "SSS" },
  { href: "/admin/customers", label: "Müşteriler" },
  { href: "/admin/settings", label: "Ayarlar" },
];

export function AdminNav() {
  const path = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto px-2 pb-2 text-sm md:flex-col md:pb-0">
      {ITEMS.map((i) => {
        const active = i.href === "/admin" ? path === "/admin" : path.startsWith(i.href);
        return (
          <Link key={i.href} href={i.href} className={`shrink-0 rounded-lg px-3 py-2 ${active ? "bg-white/15 font-semibold" : "text-white/70 hover:bg-white/10"}`}>
            {i.label}
          </Link>
        );
      })}
    </nav>
  );
}
