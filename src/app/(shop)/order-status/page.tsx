import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Order status" };

async function lookup(fd: FormData) {
  "use server";
  const code = String(fd.get("code") || "").trim().toUpperCase().slice(0, 40);
  if (!code) redirect("/order-status");
  // Arama ve deneme sınırı sonuç sayfasındadır; bağlantıyı doğrudan açan da aynı sınıra tabidir
  redirect(`/order-status/${encodeURIComponent(code)}`);
}

export default async function OrderStatusPage({ searchParams }: PageProps<"/order-status">) {
  const e = (await searchParams).e;
  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <h1 className="font-display text-3xl font-extrabold tracking-tight">Check your order</h1>
      <p className="mt-2 text-ink/65">Enter the order code from your confirmation.</p>
      <form action={lookup} className="mt-8 space-y-4">
        <div>
          <label className="label" htmlFor="code">Order code</label>
          <input id="code" name="code" required autoComplete="off" placeholder="HB-XXXXXX" className="input font-mono uppercase" />
        </div>
        {e && (
          <p role="alert" className="text-sm text-red-700">
            {e === "limit" ? "Too many attempts. Please try again in 15 minutes." : "We couldn't find an order with that code."}
          </p>
        )}
        <button className="btn btn-primary w-full">Find my order</button>
      </form>
    </div>
  );
}
