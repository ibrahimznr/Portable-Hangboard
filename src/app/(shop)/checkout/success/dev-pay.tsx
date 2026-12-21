import { redirect } from "next/navigation";
import { markPaid, orderByCode } from "@/lib/orders";
import { stripeEnabled } from "@/lib/stripe";

/** Yalnız geliştirmede, Stripe anahtarı yokken: ödemeyi simüle eder. Üretimde hiçbir şey yapmaz. */
export function DevPayButton({ code, token }: { code: string; token: string }) {
  async function simulate() {
    "use server";
    if (process.env.NODE_ENV === "production" || stripeEnabled()) return;
    const o = orderByCode(code);
    if (o && o.access_token === token) markPaid(o.id, null);
    redirect(`/checkout/success?code=${code}&t=${token}`);
  }
  return (
    <form action={simulate} className="mt-5 rounded-xl border border-dashed border-amber-400 bg-amber-50 p-4 text-sm text-amber-900">
      <p>Development mode: Stripe is not configured.</p>
      <button className="btn btn-outline mt-3">Simulate successful payment</button>
    </form>
  );
}
