import { byCountry, isCountry } from "./regions";

/** Gönderim yapılan ülke. freeOverCents: bu tutardan itibaren ücretsiz (null = yok) */
export type ShippingCountry = { code: string; feeCents: number; freeOverCents: number | null };

// Panelden hiç kaydedilmemişse geçerli liste: ABD ve Kanada ücretsiz, diğerleri başlangıç ücretiyle
const DEFAULT_FEE = 1590;
const DEFAULT_CODES = (
  "US CA MX AL AD AT BY BE BA BG HR CY CZ DK EE FO FI FR DE GI GR HU IS IE IT XK LV LI LT LU MT MD MC ME NL MK NO PL PT RO SM RS SK SI ES SE CH TR UA GB VA"
).split(" ");

export function parseShippingCountries(raw: string | undefined): ShippingCountry[] {
  const list: ShippingCountry[] = [];
  try {
    for (const r of raw ? (JSON.parse(raw) as ShippingCountry[]) : []) {
      if (isCountry(r.code) && Number.isInteger(r.feeCents) && r.feeCents >= 0) {
        list.push({ code: r.code, feeCents: r.feeCents, freeOverCents: Number.isInteger(r.freeOverCents) ? r.freeOverCents : null });
      }
    }
  } catch {}
  const out = list.length ? list : DEFAULT_CODES.map((code) => ({ code, feeCents: code === "US" || code === "CA" ? 0 : DEFAULT_FEE, freeOverCents: null }));
  return out.sort((a, b) => byCountry(a.code, b.code));
}

export const shippingCost = (c: ShippingCountry, subtotalCents: number) =>
  c.freeOverCents != null && subtotalCents >= c.freeOverCents ? 0 : c.feeCents;
