import { countryName } from "./regions";
import type { Order } from "./types";

export type Address = { name: string; address1: string; address2: string; city: string; state: string; zip: string; country: string };

/** Adresi boş alanları atlayarak satırlara böler. */
export function addressLines(a: Omit<Address, "name">) {
  const cityLine = [a.city, [a.state, a.zip].filter(Boolean).join(" ")].filter(Boolean).join(", ");
  return [a.address1, a.address2, cityLine, countryName(a.country)].filter(Boolean);
}

/** Fatura adresi; teslimat adresiyle aynıysa null */
export function billingAddress(o: Pick<Order, "billing">): Address | null {
  if (!o.billing) return null;
  try {
    return JSON.parse(o.billing) as Address;
  } catch {
    return null;
  }
}
