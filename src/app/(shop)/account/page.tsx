import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { all } from "@/lib/db";
import { dateStr, money } from "@/lib/format";
import { STATUS_LABEL_EN, type Order } from "@/lib/types";
import { logout } from "./actions";

export const metadata: Metadata = { title: "My account" };

export default async function AccountPage() {
  const user = await requireUser();
  const orders = all<Order>("SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC", user.id);
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight">Hi, {user.name.split(" ")[0] || "there"}</h1>
          <p className="text-sm text-ink/60">{user.email}</p>
        </div>
        <div className="flex gap-2">
          {user.role === "admin" && <Link href="/admin" className="btn btn-outline">Admin panel</Link>}
          <form action={logout}><button className="btn btn-outline">Log out</button></form>
        </div>
      </div>
      <h2 className="mt-10 font-semibold">Your orders</h2>
      {orders.length === 0 ? (
        <p className="mt-3 text-ink/60">No orders yet. <Link href="/#product" className="underline">Shop now</Link></p>
      ) : (
        <ul className="mt-3 divide-y divide-ink/10 border-y border-ink/10">
          {orders.map((o) => (
            <li key={o.id}>
              <Link href={`/order-status/${o.code}`} className="flex items-center justify-between gap-4 py-4 hover:bg-white">
                <div>
                  <div className="font-mono font-semibold">{o.code}</div>
                  <div className="text-sm text-ink/55">{dateStr(o.created_at)} · {STATUS_LABEL_EN[o.status]}</div>
                </div>
                <div className="font-semibold">{money(o.total_cents)}</div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
