import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { tooManyAttempts, noteFailedAttempt } from "@/lib/auth";
import { get } from "@/lib/db";
import { headers } from "next/headers";

export const metadata: Metadata = { title: "Order status" };

async function lookup(fd: FormData) {
  "use server";
  const code = String(fd.get("code") || "").trim().toUpperCase();
  const email = String(fd.get("email") || "").trim().toLowerCase();
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0] || "local";
  if (tooManyAttempts("lookup:" + ip)) redirect("/order-status?e=limit");
  const o = get<{ code: string; access_token: string }>(
    "SELECT code, access_token FROM orders WHERE code = ? AND lower(email) = ?",
    code,
    email
  );
  if (!o) {
    noteFailedAttempt("lookup:" + ip);
    redirect("/order-status?e=notfound");
  }
  redirect(`/order-status/${o.code}?t=${o.access_token}`);
}

export default async function OrderStatusPage({ searchParams }: PageProps<"/order-status">) {
  const e = (await searchParams).e;
  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <h1 className="font-display text-3xl font-extrabold tracking-tight">Check your order</h1>
      <p className="mt-2 text-ink/65">Enter the order code from your confirmation and the email you used at checkout.</p>
      <form action={lookup} className="mt-8 space-y-4">
        <div>
          <label className="label" htmlFor="code">Order code</label>
          <input id="code" name="code" required placeholder="HB-XXXXXX" className="input font-mono uppercase" />
        </div>
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required className="input" />
        </div>
        {e && (
          <p className="text-sm text-red-700">
            {e === "limit" ? "Too many attempts. Please try again in 15 minutes." : "We couldn't find an order with that code and email."}
          </p>
        )}
        <button className="btn btn-primary w-full">Find my order</button>
      </form>
    </div>
  );
}
