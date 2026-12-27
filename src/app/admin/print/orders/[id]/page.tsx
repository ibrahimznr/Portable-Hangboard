import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Logo } from "@/components/logo";
import { addressLines, billingAddress } from "@/lib/address";
import { PrintButton } from "@/components/print-button";
import { requireAdmin } from "@/lib/auth";
import { all, get } from "@/lib/db";
import { dateStr, money } from "@/lib/format";
import { invoiceFor } from "@/lib/invoices";
import { settings } from "@/lib/store";
import { STATUS_LABEL_TR, type Order, type OrderItem } from "@/lib/types";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

// Sipariş fişi mağaza içi kullanım için Türkçe, fatura ABD'deki müşteri için İngilizce
const TR = { item: "Ürün", qty: "Adet", unit: "Birim", total: "Tutar", sub: "Ara toplam", ship: "Kargo", tax: "Satış vergisi", grand: "Toplam", to: "Teslimat adresi" };
const EN = { item: "Item", qty: "Qty", unit: "Unit price", total: "Amount", sub: "Subtotal", ship: "Shipping", tax: "Sales tax", grand: "Total", to: "Ship to" };

async function load({ params, searchParams }: Props) {
  await requireAdmin();
  const id = Number((await params).id) || 0;
  const sp = await searchParams;
  const order = get<Order>("SELECT * FROM orders WHERE id = ?", id);
  const isInvoice = sp.type === "invoice";
  const invoice = isInvoice ? invoiceFor(id) : undefined;
  if (!order || (isInvoice && !invoice)) notFound();
  return { order, invoice, auto: sp.auto === "1" };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { order, invoice } = await load(props);
  // Sayfa başlığı PDF dosya adı olur
  return { title: { absolute: invoice ? `${invoice.number} ${order.code}` : `Siparis ${order.code}` }, robots: { index: false } };
}

export default async function PrintOrder(props: Props) {
  const { order: o, invoice, auto } = await load(props);
  const items = all<OrderItem>("SELECT * FROM order_items WHERE order_id = ?", o.id);
  const s = settings();
  const t = invoice ? EN : TR;
  const billing = billingAddress(o);

  return (
    <div lang={invoice ? "en" : "tr"} className="min-h-screen bg-zinc-100 px-3 py-6 print:min-h-0 print:bg-white print:p-0">
      <div className="mx-auto mb-4 flex max-w-3xl flex-wrap items-center gap-3 print:hidden">
        <PrintButton auto={auto} />
        {invoice && !invoice.seller_address && (
          <p className="text-sm text-amber-900">Bu faturada şirket adresi yok. Ayarlar › Fatura bilgileri&apos;ni doldurursanız sonraki faturalarda görünür.</p>
        )}
      </div>
      <article className="mx-auto max-w-3xl bg-white p-6 text-sm shadow sm:p-10 print:max-w-none print:p-0 print:shadow-none">
        <header className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <Logo name={s.store_name} src={s.logo} className="text-2xl" />
            {invoice && (
              <div className="mt-3 text-ink/70">
                <b className="block text-ink">{invoice.seller_name}</b>
                <span className="whitespace-pre-line">{invoice.seller_address}</span>
                {invoice.seller_tax_id && <span className="block">Tax ID: {invoice.seller_tax_id}</span>}
                {invoice.seller_email && <span className="block">{invoice.seller_email}</span>}
              </div>
            )}
          </div>
          <div className="sm:text-right">
            <h1 className="font-display text-2xl font-extrabold">{invoice ? "INVOICE" : "Sipariş fişi"}</h1>
            <dl className="mt-2 text-ink/70">
              {invoice && <div>Invoice no: <b className="text-ink">{invoice.number}</b></div>}
              {invoice && <div>Invoice date: {dateStr(invoice.created_at)}</div>}
              <div>{invoice ? "Order code" : "Sipariş kodu"}: <b className="font-mono text-ink">{o.code}</b></div>
              <div>{invoice ? "Order date" : "Sipariş tarihi"}: {dateStr(o.created_at)}</div>
              {!invoice && <div>Durum: {STATUS_LABEL_TR[o.status]}</div>}
              {invoice && o.status === "refunded" && <div className="font-bold text-red-700">REFUNDED</div>}
            </dl>
          </div>
        </header>

        <section className="mt-8 grid grid-cols-2 gap-6">
          <div>
            <h2 className="text-xs font-semibold tracking-wider text-ink/55 uppercase">{t.to}</h2>
            <p className="mt-1">
              <b>{o.name}</b>
              {addressLines(o).map((l, i) => <span key={i} className="block">{l}</span>)}
              <span className="block text-ink/70">{[o.email, o.phone].filter(Boolean).join(" · ")}</span>
            </p>
          </div>
          {billing && (
            <div>
              <h2 className="text-xs font-semibold tracking-wider text-ink/55 uppercase">{invoice ? "Bill to" : "Fatura adresi"}</h2>
              <p className="mt-1">
                <b>{billing.name}</b>
                {addressLines(billing).map((l, i) => <span key={i} className="block">{l}</span>)}
              </p>
            </div>
          )}
        </section>

        <table className="mt-8 w-full">
          <thead className="border-b-2 border-ink text-left">
            <tr><th className="py-2 pr-2">{t.item}</th><th className="p-2 text-right">{t.qty}</th><th className="p-2 text-right">{t.unit}</th><th className="py-2 pl-2 text-right">{t.total}</th></tr>
          </thead>
          <tbody>
            {items.map((it) => (
              <tr key={it.id} className="break-inside-avoid border-b border-ink/15">
                <td className="py-2.5 pr-2">{it.name}{it.option_label && <span className="text-ink/60"> — {it.option_label}</span>}</td>
                <td className="p-2.5 text-right">{it.qty}</td>
                <td className="p-2.5 text-right">{money(it.unit_price_cents)}</td>
                <td className="py-2.5 pl-2 text-right">{money(it.qty * it.unit_price_cents)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <dl className="mt-4 ml-auto w-full max-w-64 break-inside-avoid space-y-1">
          <div className="flex justify-between"><dt>{t.sub}</dt><dd>{money(o.subtotal_cents)}</dd></div>
          <div className="flex justify-between"><dt>{t.ship}</dt><dd>{money(o.shipping_cents)}</dd></div>
          <div className="flex justify-between"><dt>{t.tax}</dt><dd>{money(o.tax_cents)}</dd></div>
          <div className="flex justify-between border-t border-ink pt-1.5 text-base font-bold"><dt>{t.grand} (USD)</dt><dd>{money(o.total_cents)}</dd></div>
        </dl>

        {!invoice && (o.carrier || o.tracking_number) && <p className="mt-8">Kargo: {[o.carrier, o.tracking_number].filter(Boolean).join(" · ")}</p>}
      </article>
    </div>
  );
}
