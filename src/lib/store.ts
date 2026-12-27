import "server-only";
import { all, get } from "./db";
import { parseShippingCountries, shippingCost } from "./shipping";
import type { Faq, Product, ProductRow, TestResult } from "./types";

export function parseProduct(r: ProductRow): Product {
  const j = <T,>(s: string, d: T): T => {
    try {
      return JSON.parse(s) as T;
    } catch {
      return d;
    }
  };
  return { ...r, options: j(r.options, []), specs: j(r.specs, []), images: j(r.images, []) };
}

export function activeProducts(): Product[] {
  return all<ProductRow>("SELECT * FROM products WHERE status = 'active' ORDER BY sort, id").map(parseProduct);
}

export function productBySlug(slug: string, includeDraft = false): Product | null {
  const r = get<ProductRow>(
    `SELECT * FROM products WHERE slug = ? ${includeDraft ? "" : "AND status = 'active'"}`,
    slug
  );
  return r ? parseProduct(r) : null;
}

export function productById(id: number): Product | null {
  const r = get<ProductRow>("SELECT * FROM products WHERE id = ?", id);
  return r ? parseProduct(r) : null;
}

/** Ödemesi alınmış (iptal/iade dışı) ön sipariş adedi */
export function reservedQty(productId: number): number {
  const r = get<{ q: number | null }>(
    `SELECT SUM(oi.qty) AS q FROM order_items oi JOIN orders o ON o.id = oi.order_id
     WHERE oi.product_id = ? AND o.status IN ('paid','in_production','shipped','delivered')`,
    productId
  );
  return r?.q ?? 0;
}

export function publishedFaqs(): Faq[] {
  return all<Faq>("SELECT * FROM faqs WHERE published = 1 ORDER BY sort, id");
}

export function publishedTests(): TestResult[] {
  return all<TestResult>("SELECT * FROM tests WHERE published = 1 ORDER BY sort, id");
}

export function settings(): Record<string, string> {
  const rows = all<{ key: string; value: string }>("SELECT key, value FROM settings");
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}

/** Ana sayfadaki "About" metni; ayarda boşsa genel metin kullanılır. */
export function aboutText(s: Record<string, string>): string {
  return s.about_text?.trim() ||
    `${s.store_name} makes portable grip trainers for climbers. We design each block ourselves, machine it from a single piece of hardwood and finish it by hand in Türkiye.\n\nWe work in small batches sized to the pre-orders we receive, and every block is inspected before it ships.`;
}

/** Ülkeye göre kargo ücreti; o ülkeye gönderim yoksa null */
export function shippingFor(subtotalCents: number, country: string): number | null {
  const c = parseShippingCountries(settings().shipping_countries).find((x) => x.code === country);
  return c ? shippingCost(c, subtotalCents) : null;
}
