import "server-only";
import crypto from "node:crypto";
import { get, run } from "./db";
import type { Order } from "./types";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // karışan karakterler (0/O, 1/I) yok

export function newOrderCode() {
  for (;;) {
    const bytes = crypto.randomBytes(6);
    const code = "HB-" + Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
    if (!get("SELECT 1 FROM orders WHERE code = ?", code)) return code;
  }
}

export function newAccessToken() {
  return crypto.randomBytes(24).toString("base64url");
}

export function orderByCode(code: string) {
  return get<Order>("SELECT * FROM orders WHERE code = ?", code.trim().toUpperCase());
}

/** Ödeme onaylandı: yalnız 'pending_payment' durumundaki siparişi 'paid' yapar (tekrar çağrılması güvenli). */
export function markPaid(orderId: number, paymentIntent: string | null, taxCents?: number, totalCents?: number) {
  run(
    `UPDATE orders SET status = 'paid', paid_at = datetime('now'), updated_at = datetime('now'),
       stripe_payment_intent = COALESCE(?, stripe_payment_intent),
       tax_cents = COALESCE(?, tax_cents), total_cents = COALESCE(?, total_cents)
     WHERE id = ? AND status = 'pending_payment'`,
    paymentIntent,
    taxCents ?? null,
    totalCents ?? null,
    orderId
  );
}
