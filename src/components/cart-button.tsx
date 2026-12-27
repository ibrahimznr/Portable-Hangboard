"use client";

import Link from "next/link";
import { useCart } from "./cart";

export function CartButton() {
  const { count } = useCart();
  return (
    <Link href="/cart" className="relative rounded-full p-2 hover:bg-hero-ink/5" aria-label={`Cart, ${count} items`}>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M6 7h12l-1 13H7L6 7Z" strokeLinejoin="round" />
        <path d="M9 7a3 3 0 0 1 6 0" />
      </svg>
      {count > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-hero-btn px-1 text-[11px] font-bold text-hero-btn-ink">
          {count}
        </span>
      )}
    </Link>
  );
}
