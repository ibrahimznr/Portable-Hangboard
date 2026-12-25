import Link from "next/link";
import { bulkOrderStatus } from "@/app/admin/actions";
import { PageTitle, Saved, StatusBadge } from "@/components/admin-ui";
import { Modal } from "@/components/modal";
import { OrderActions, OrderDetails } from "@/components/order-details";
import { all, get } from "@/lib/db";
import { dateStr, money } from "@/lib/format";
import { ORDER_STATUSES, STATUS_LABEL_TR, type Order, type OrderStatus } from "@/lib/types";

export const metadata = { title: "Siparişler" };

export default async function OrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  const sp = await searchParams;
  const status = String(sp.status ?? "");
  const q = String(sp.q ?? "").trim();
  const where: string[] = [];
  const params: string[] = [];
  if (ORDER_STATUSES.includes(status as OrderStatus)) {
    where.push("status = ?");
    params.push(status);
  }
  if (q) {
    where.push("(code LIKE ? OR email LIKE ? OR name LIKE ?)");
    params.push(`%${q}%`, `%${q}%`, `%${q}%`);
  }
  const orders = all<Order & { units: number }>(
    `SELECT o.*, (SELECT SUM(qty) FROM order_items WHERE order_id = o.id) units FROM orders o
     ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY o.id DESC LIMIT 500`,
    ...params
  );
  const exportQs = new URLSearchParams({ ...(status && { status }), ...(q && { q }) }).toString();

  // Açılır pencere: ?detail=<id>. Kapatınca aynı filtrelerle listeye dönülür.
  const listHref = `/admin/orders${exportQs ? `?${exportQs}` : ""}`;
  const detailHref = (id: number) => `/admin/orders?${exportQs ? `${exportQs}&` : ""}detail=${id}`;
  const detail = sp.detail ? get<Order>("SELECT * FROM orders WHERE id = ?", Number(sp.detail) || 0) : undefined;

  return (
    <>
      <PageTitle action={<a href={`/admin/orders/export?${exportQs}`} className="btn btn-outline !py-2">CSV indir</a>}>Siparişler</PageTitle>
      <form className="mb-4 flex flex-wrap gap-2">
        <input name="q" defaultValue={q} placeholder="Kod, e-posta, ad…" className="input !w-64" />
        <select name="status" defaultValue={status} className="input !w-48">
          <option value="">Tüm durumlar</option>
          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL_TR[s]}</option>)}
        </select>
        <button className="btn btn-primary !py-2">Filtrele</button>
      </form>

      <form action={bulkOrderStatus}>
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[800px] text-sm">
            <thead className="bg-zinc-50 text-left text-xs text-ink/55">
              <tr>
                <th className="w-8 p-3"></th>
                <th className="p-3">Kod</th><th className="p-3">Tarih</th><th className="p-3">Müşteri</th>
                <th className="p-3">Eyalet</th><th className="p-3 text-right">Adet</th><th className="p-3 text-right">Tutar</th><th className="p-3">Durum</th>
                <th className="sticky right-0 bg-zinc-50 p-3"><span className="sr-only">Detaylar</span></th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-t border-ink/5 hover:bg-zinc-50">
                  <td className="p-3"><input type="checkbox" name="ids" value={o.id} aria-label={`Seç ${o.code}`} /></td>
                  <td className="p-3"><Link href={detailHref(o.id)} scroll={false} className="font-mono font-semibold underline-offset-2 hover:underline">{o.code}</Link></td>
                  <td className="p-3 text-ink/60">{dateStr(o.created_at)}</td>
                  <td className="p-3">{o.name}<div className="text-xs text-ink/50">{o.email}{o.user_id ? " · üye" : " · misafir"}</div></td>
                  <td className="p-3">{o.state}</td>
                  <td className="p-3 text-right">{o.units}</td>
                  <td className="p-3 text-right font-semibold">{money(o.total_cents)}</td>
                  <td className="p-3"><StatusBadge status={o.status} /></td>
                  <td className="sticky right-0 bg-white p-3 text-right">
                    <Link href={detailHref(o.id)} scroll={false} aria-label={`${o.code} detayları`} className="btn btn-outline !px-4 !py-1.5">Detaylar</Link>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && <tr><td colSpan={9} className="p-6 text-center text-ink/55">Sipariş bulunamadı.</td></tr>}
            </tbody>
          </table>
        </div>
        {orders.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
            Seçilenleri:
            <select name="status" className="input !w-48 !py-1.5">
              {ORDER_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL_TR[s]}</option>)}
            </select>
            <button className="btn btn-outline !py-1.5">durumuna al</button>
          </div>
        )}
      </form>

      {detail && (
        <Modal key={detail.id} closeHref={listHref} label={`Sipariş ${detail.code}`}>
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <h2 className="font-mono text-xl font-extrabold">{detail.code}</h2>
            <StatusBadge status={detail.status} />
          </div>
          <Saved show={!!sp.saved} />
          <OrderActions order={detail} />
          <OrderDetails order={detail} back={detailHref(detail.id)} />
        </Modal>
      )}
    </>
  );
}
