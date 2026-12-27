"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { CartLine } from "@/lib/types";

const KEY = "hb_cart_v1";

type Ctx = {
  lines: CartLine[];
  count: number;
  subtotalCents: number;
  ready: boolean;
  add: (line: CartLine) => void;
  setQty: (productId: number, optionLabel: string, qty: number) => void;
  remove: (productId: number, optionLabel: string) => void;
  clear: () => void;
};

const CartContext = createContext<Ctx | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage yalnız istemcide okunabilir
      if (raw) setLines(JSON.parse(raw));
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(lines));
  }, [lines, ready]);

  const same = (a: CartLine, id: number, opt: string) => a.productId === id && a.optionLabel === opt;

  // Aynı ürün yeniden eklenirse adet üst üste binmez, son seçilen adet geçerli olur: düğme doğrudan ödemeye
  // götürdüğü için geri dönüp tekrar basan müşteri farkında olmadan iki kat sipariş vermesin
  const add = useCallback((line: CartLine) => {
    setLines((ls) => {
      const i = ls.findIndex((l) => same(l, line.productId, line.optionLabel));
      if (i === -1) return [...ls, line];
      const copy = [...ls];
      copy[i] = line;
      return copy;
    });
  }, []);

  const setQty = useCallback((id: number, opt: string, qty: number) => {
    setLines((ls) =>
      ls.map((l) => (same(l, id, opt) ? { ...l, qty: Math.max(1, Math.min(10, qty)) } : l))
    );
  }, []);

  const remove = useCallback((id: number, opt: string) => {
    setLines((ls) => ls.filter((l) => !same(l, id, opt)));
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<Ctx>(
    () => ({
      lines,
      ready,
      count: lines.reduce((s, l) => s + l.qty, 0),
      subtotalCents: lines.reduce((s, l) => s + l.qty * l.unitPriceCents, 0),
      add,
      setQty,
      remove,
      clear,
    }),
    [lines, ready, add, setQty, remove, clear]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const c = useContext(CartContext);
  if (!c) throw new Error("useCart must be used inside CartProvider");
  return c;
}
