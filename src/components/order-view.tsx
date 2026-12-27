import { trackingLink } from "@/lib/carriers";
import { all } from "@/lib/db";
import { dateStr, money } from "@/lib/format";
import { STATUS_LABEL_EN, type Order, type OrderItem, type OrderStatus } from "@/lib/types";
import { COUNTRIES, isCountry } from "@/lib/regions";

const FLOW: OrderStatus[] = ["paid", "in_production", "shipped", "delivered"];

/** full=false: yalnız sipariş koduyla bakan ziyaretçi; ad, adres ve tutarlar gösterilmez. */
export function OrderView({ order, full = true }: { order: Order; full?: boolean }) {
  const track = trackingLink(order);
  const items = all<OrderItem>("SELECT * FROM order_items WHERE order_id = ?", order.id);
  const step = FLOW.indexOf(order.status);
  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-ink/50">Order code</div>
          <div className="font-mono text-2xl font-bold tracking-wider">{order.code}</div>
        </div>
        <div className="text-sm text-ink/60">Placed {dateStr(order.created_at)}</div>
      </div>

      <div className="mt-5 rounded-xl bg-mist-100 px-4 py-3 text-sm">
        Status: <b>{STATUS_LABEL_EN[order.status]}</b>
        {order.carrier && <div className="mt-1">Carrier: <b>{order.carrier}</b></div>}
        {order.tracking_number && <div className="mt-1">Tracking number: <span className="font-mono break-all">{order.tracking_number}</span></div>}
        {track && (
          <a href={track} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-3 !py-2">
            Track package{order.carrier && ` on ${order.carrier}`} ↗
          </a>
        )}
      </div>

      {step >= 0 && (
        <ol className="mt-5 grid grid-cols-4 gap-1 text-center text-[11px] font-medium sm:text-xs">
          {FLOW.map((s, i) => (
            <li key={s}>
              <div className={`h-1.5 rounded-full ${i <= step ? "bg-accent-600" : "bg-ink/10"}`} />
              <div className={`mt-1.5 ${i <= step ? "text-ink" : "text-ink/40"}`}>{STATUS_LABEL_EN[s]}</div>
            </li>
          ))}
        </ol>
      )}

      <ul className="mt-6 space-y-2 border-t border-ink/10 pt-4 text-sm">
        {items.map((it) => (
          <li key={it.id} className="flex justify-between gap-3">
            <span>{it.qty} × {it.name}{it.option_label && <span className="text-ink/55"> — {it.option_label}</span>}</span>
            {full && <span>{money(it.unit_price_cents * it.qty)}</span>}
          </li>
        ))}
      </ul>
      {full && <><dl className="mt-4 space-y-1 border-t border-ink/10 pt-4 text-sm">
        <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(order.subtotal_cents)}</dd></div>
        <div className="flex justify-between"><dt>Shipping</dt><dd>{order.shipping_cents ? money(order.shipping_cents) : "Free"}</dd></div>
        {order.tax_cents > 0 && <div className="flex justify-between"><dt>Sales tax</dt><dd>{money(order.tax_cents)}</dd></div>}
        <div className="flex justify-between font-bold"><dt>Total</dt><dd>{money(order.total_cents)}</dd></div>
      </dl>
      <div className="mt-4 border-t border-ink/10 pt-4 text-sm text-ink/70">
        <div className="font-semibold text-ink">Ship to</div>
        {order.name}<br />
        {order.address1}{order.address2 && `, ${order.address2}`}<br />
        {order.city}, {order.state} {order.zip}<br />
        {isCountry(order.country) ? COUNTRIES[order.country].name : order.country}
      </div></>}
    </div>
  );
}
