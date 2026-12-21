import Link from "next/link";
import { StatusBadge, PageTitle } from "@/components/admin-ui";
import { all, get } from "@/lib/db";
import { dateStr, money } from "@/lib/format";
import type { Order } from "@/lib/types";

const PAID = "('paid','in_production','shipped','delivered')";

export default function Dashboard() {
  const revenue = get<{ s: number | null; n: number }>(`SELECT SUM(total_cents) s, COUNT(*) n FROM orders WHERE status IN ${PAID}`)!;
  const pending = get<{ n: number }>("SELECT COUNT(*) n FROM orders WHERE status = 'pending_payment'")!;
  const toShip = get<{ n: number }>("SELECT COUNT(*) n FROM orders WHERE status IN ('paid','in_production')")!;
  const demand = all<{ name: string; option_label: string; q: number }>(
    `SELECT oi.name, oi.option_label, SUM(oi.qty) q FROM order_items oi JOIN orders o ON o.id = oi.order_id
     WHERE o.status IN ${PAID} GROUP BY oi.name, oi.option_label ORDER BY q DESC`
  );
  const recent = all<Order>("SELECT * FROM orders ORDER BY id DESC LIMIT 8");
  const totalUnits = demand.reduce((s, d) => s + d.q, 0);

  const cards = [
    { l: "Tahsil edilen ciro", v: money(revenue.s ?? 0) },
    { l: "Ödenmiş sipariş", v: revenue.n },
    { l: "Üretilecek / gönderilecek", v: toShip.n },
    { l: "Ödeme bekleyen", v: pending.n },
  ];

  return (
    <>
      <PageTitle>Pano</PageTitle>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.l} className="card p-4">
            <div className="text-xs text-ink/55">{c.l}</div>
            <div className="mt-1 text-2xl font-bold">{c.v}</div>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="font-semibold">Ön sipariş talebi (üretim adedi)</h2>
          <p className="text-xs text-ink/55">Ödemesi alınmış siparişlerdeki adetler — üretim partisini buna göre planlayın.</p>
          {demand.length === 0 ? (
            <p className="mt-4 text-sm text-ink/55">Henüz ödenmiş sipariş yok.</p>
          ) : (
            <table className="mt-4 w-full text-sm">
              <tbody>
                {demand.map((d) => (
                  <tr key={d.name + d.option_label} className="border-t border-ink/5">
                    <td className="py-2">{d.name}{d.option_label && <span className="text-ink/55"> — {d.option_label}</span>}</td>
                    <td className="py-2 text-right font-semibold">{d.q} adet</td>
                  </tr>
                ))}
                <tr className="border-t border-ink/20 font-bold"><td className="py-2">Toplam</td><td className="py-2 text-right">{totalUnits} adet</td></tr>
              </tbody>
            </table>
          )}
        </section>

        <section className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Son siparişler</h2>
            <Link href="/admin/orders" className="text-sm underline">Tümü</Link>
          </div>
          <ul className="mt-3 divide-y divide-ink/5 text-sm">
            {recent.map((o) => (
              <li key={o.id}>
                <Link href={`/admin/orders/${o.id}`} className="flex items-center justify-between gap-3 py-2 hover:bg-zinc-50">
                  <span><span className="font-mono font-semibold">{o.code}</span> <span className="text-ink/55">· {o.name} · {dateStr(o.created_at)}</span></span>
                  <span className="flex items-center gap-2"><StatusBadge status={o.status} />{money(o.total_cents)}</span>
                </Link>
              </li>
            ))}
            {recent.length === 0 && <li className="py-2 text-ink/55">Henüz sipariş yok.</li>}
          </ul>
        </section>
      </div>
    </>
  );
}
