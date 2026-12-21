import Link from "next/link";
import { notFound } from "next/navigation";
import { updateOrder } from "@/app/admin/actions";
import { PageTitle, Saved, StatusBadge } from "@/components/admin-ui";
import { all, get } from "@/lib/db";
import { dateStr, money } from "@/lib/format";
import { ORDER_STATUSES, STATUS_LABEL_TR, type Order, type OrderItem } from "@/lib/types";

export default async function OrderDetail({ params, searchParams }: PageProps<"/admin/orders/[id]">) {
  const id = Number((await params).id);
  const o = get<Order>("SELECT * FROM orders WHERE id = ?", id);
  if (!o) notFound();
  const items = all<OrderItem>("SELECT * FROM order_items WHERE order_id = ?", id);
  const saved = !!(await searchParams).saved;
  const stripeLink = o.stripe_payment_intent
    ? `https://dashboard.stripe.com/${process.env.STRIPE_SECRET_KEY?.startsWith("sk_test") ? "test/" : ""}payments/${o.stripe_payment_intent}`
    : null;

  return (
    <>
      <Link href="/admin/orders" className="text-sm text-ink/60 hover:underline">← Siparişler</Link>
      <PageTitle action={<StatusBadge status={o.status} />}>
        <span className="font-mono">{o.code}</span>
      </PageTitle>
      <Saved show={saved} />
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className="card p-5">
            <h2 className="font-semibold">Ürünler</h2>
            <table className="mt-3 w-full text-sm">
              <tbody>
                {items.map((it) => (
                  <tr key={it.id} className="border-t border-ink/5">
                    <td className="py-2">{it.name}{it.option_label && <span className="text-ink/55"> — {it.option_label}</span>}</td>
                    <td className="py-2 text-right">{it.qty} × {money(it.unit_price_cents)}</td>
                    <td className="py-2 text-right font-semibold">{money(it.qty * it.unit_price_cents)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <dl className="mt-3 space-y-1 border-t border-ink/10 pt-3 text-sm">
              <div className="flex justify-between"><dt>Ara toplam</dt><dd>{money(o.subtotal_cents)}</dd></div>
              <div className="flex justify-between"><dt>Kargo</dt><dd>{money(o.shipping_cents)}</dd></div>
              <div className="flex justify-between"><dt>Satış vergisi</dt><dd>{money(o.tax_cents)}</dd></div>
              <div className="flex justify-between font-bold"><dt>Toplam</dt><dd>{money(o.total_cents)}</dd></div>
            </dl>
          </section>
          <section className="card grid gap-4 p-5 text-sm sm:grid-cols-2">
            <div>
              <h2 className="font-semibold">Müşteri</h2>
              <p className="mt-2">{o.name}<br /><a className="underline" href={`mailto:${o.email}`}>{o.email}</a><br />{o.phone}</p>
              <p className="mt-2 text-ink/55">{o.user_id ? "Üye siparişi" : "Misafir siparişi"}</p>
            </div>
            <div>
              <h2 className="font-semibold">Teslimat adresi</h2>
              <p className="mt-2">{o.address1}{o.address2 && <><br />{o.address2}</>}<br />{o.city}, {o.state} {o.zip}<br />{o.country}</p>
            </div>
          </section>
          <section className="card p-5 text-sm text-ink/70">
            <div>Oluşturma: {dateStr(o.created_at)} · Ödeme: {o.paid_at ? dateStr(o.paid_at) : "—"}</div>
            {stripeLink && <a href={stripeLink} target="_blank" rel="noreferrer" className="mt-2 inline-block underline">Stripe’ta ödemeyi aç (iade buradan) ↗</a>}
          </section>
        </div>

        <form action={updateOrder} className="card h-fit space-y-4 p-5">
          <input type="hidden" name="id" value={o.id} />
          <div>
            <label className="block"><span className="label">Durum</span><select name="status" defaultValue={o.status} className="input">
              {ORDER_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL_TR[s]}</option>)}
            </select></label>
            <p className="mt-1 text-xs text-ink/50">&quot;İade edildi&quot; yalnız durumu değiştirir; parayı Stripe panelinden iade edin.</p>
          </div>
          <label className="block"><span className="label">Kargo firması</span><input name="carrier" defaultValue={o.carrier} placeholder="UPS, DHL, USPS…" className="input" /></label>
          <label className="block"><span className="label">Takip numarası</span><input name="tracking_number" defaultValue={o.tracking_number} className="input font-mono" /></label>
          <label className="block"><span className="label">İç not (müşteri görmez)</span><textarea name="admin_note" defaultValue={o.admin_note} rows={4} className="input" /></label>
          <button className="btn btn-primary w-full">Kaydet</button>
        </form>
      </div>
    </>
  );
}
