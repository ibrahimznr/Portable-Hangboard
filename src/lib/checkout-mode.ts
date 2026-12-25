import "server-only";
import { stripeEnabled } from "./stripe";

/**
 * Test modu: ödeme formundaki ad/adres/şehir/eyalet/ZIP kontrollerini pasife alır.
 * .env.local içinde CHECKOUT_SKIP_VALIDATION=true ile açılır. Canlı derlemede ya da
 * Stripe anahtarı girilmişken hiçbir zaman devreye girmez.
 */
export function checkoutChecksDisabled() {
  return process.env.CHECKOUT_SKIP_VALIDATION === "true" && process.env.NODE_ENV !== "production" && !stripeEnabled();
}
