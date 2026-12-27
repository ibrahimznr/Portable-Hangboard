import { createInvoice, updateOrder } from "@/app/admin/actions";
import { addressLines, billingAddress } from "@/lib/address";
import { CARRIER_NAMES, trackingLink } from "@/lib/carriers";
import { all } from "@/lib/db";
import { dateStr, money } from "@/lib/format";
import { canInvoice, invoiceFor } from "@/lib/invoices";
import { ORDER_STATUSES, STATUS_LABEL_TR, type Order, type OrderItem } from "@/lib/types";

/** Yazdır / fatura düğmeleri */
export function OrderActions({ order: o }: { order: Order }) {
  const invoice = invoiceFor(o.id);
  return (
    <div className="mb-5 flex flex-wrap items-center gap-2">
      <a href={`/admin/print/orders/${o.id}?auto=1`} target="_blank" className="btn btn-outline !px-4 !py-2">Yazdır</a>
      {invoice ? (
        <a href={`/admin/print/orders/${o.id}?type=invoice`} target="_blank" className="btn btn-outline !px-4 !py-2">Faturayı aç ({invoice.number})</a>
      ) : canInvoice(o.status) ? (
        <form action={createInvoice}>
          <input type="hidden" name="id" value={o.id} />
          <button className="btn btn-outline !px-4 !py-2">Fatura oluştur</button>
        </form>
      ) : (
        <span className="text-xs text-ink/55">Fatura, ödeme alındıktan sonra oluşturulabilir.</span>
      )}
    </div>
  );
}

/** Sipariş içeriği + durum/kargo formu. `back`: kaydettikten sonra dönülecek liste adresi (açılır pencerede). */
export function OrderDetails({ order: o, back }: { order: Order; back?: string }) {
  const items = all<OrderItem>("SELECT * FROM order_items WHERE order_id = ?", o.id);
  const stripeLink = o.stripe_payment_intent
    ? `https://dashboard.stripe.com/${process.env.STRIPE_SECRET_KEY?.startsWith("sk_test") ? "test/" : ""}payments/${o.stripe_payment_intent}`
    : null;

  const track = trackingLink(o);
  const billing = billingAddress(o);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="min-w-0 space-y-6">
        <section className="card p-5">
          <h2 className="font-semibold">Ürünler</h2>
          <table className="mt-3 w-full text-sm">
            <tbody>
              {items.map((it) => (
                <tr key={it.id} className="border-t border-ink/5">
                  <td className="py-2">{it.name}{it.option_label && <span className="text-ink/55"> — {it.option_label}</span>}</td>
                  <td className="py-2 pl-3 text-right whitespace-nowrap">{it.qty} × {money(it.unit_price_cents)}</td>
                  <td className="py-2 pl-3 text-right font-semibold whitespace-nowrap">{money(it.qty * it.unit_price_cents)}</td>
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
            <p className="mt-2">{addressLines(o).map((l, i) => <span key={i} className="block">{l}</span>)}</p>
            <h2 className="mt-4 font-semibold">Fatura adresi</h2>
            {billing ? (
              <p className="mt-2">{[billing.name, ...addressLines(billing)].filter(Boolean).map((l, i) => <span key={i} className="block">{l}</span>)}</p>
            ) : (
              <p className="mt-2 text-ink/55">Teslimat adresiyle aynı</p>
            )}
          </div>
        </section>
        <section className="card p-5 text-sm text-ink/70">
          <div>Oluşturma: {dateStr(o.created_at)} · Ödeme: {o.paid_at ? dateStr(o.paid_at) : "—"}</div>
          {stripeLink && <a href={stripeLink} target="_blank" rel="noreferrer" className="mt-2 inline-block underline">Stripe’ta ödemeyi aç (iade buradan) ↗</a>}
        </section>
      </div>

      <form key={o.updated_at} action={updateOrder} className="card h-fit space-y-4 p-5">
        <input type="hidden" name="id" value={o.id} />
        {back && <input type="hidden" name="back" value={back} />}
        <div>
          <label className="block"><span className="label">Durum</span><select name="status" defaultValue={o.status} className="input">
            {ORDER_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL_TR[s]}</option>)}
          </select></label>
          <p className="mt-1 text-xs text-ink/50">&quot;İade edildi&quot; yalnız durumu değiştirir; parayı Stripe panelinden iade edin.</p>
        </div>
        <label className="block"><span className="label">Kargo firması</span><input name="carrier" list="carriers" defaultValue={o.carrier} placeholder="UPS, DHL, USPS…" className="input" /></label>
        <datalist id="carriers">{CARRIER_NAMES.map((c) => <option key={c} value={c} />)}</datalist>
        <label className="block"><span className="label">Takip numarası</span><input name="tracking_number" defaultValue={o.tracking_number} className="input font-mono" /></label>
        <div>
          <label className="block"><span className="label">Takip bağlantısı (ops.)</span><input name="tracking_url" type="url" pattern="https://.*" title="https:// ile başlamalı" defaultValue={o.tracking_url} placeholder="https://…" className="input" /></label>
          <p className="mt-1 text-xs text-ink/50">{CARRIER_NAMES.join(", ")} için boş bırakın, bağlantı takip numarasından oluşur. Başka şirketlerde takip sayfasının adresini yapıştırın.</p>
          {track && <a href={track} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-sm underline">Müşterinin göreceği takip sayfası ↗</a>}
        </div>
        <label className="block"><span className="label">İç not (müşteri görmez)</span><textarea name="admin_note" defaultValue={o.admin_note} rows={4} className="input" /></label>
        <button className="btn btn-primary w-full">Kaydet</button>
      </form>
    </div>
  );
}
