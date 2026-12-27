import { currentUser } from "@/lib/auth";
import { all } from "@/lib/db";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/types";

export async function GET(req: Request) {
  const u = await currentUser();
  if (!u || u.role !== "admin") return new Response("Forbidden", { status: 403 });
  const sp = new URL(req.url).searchParams;
  const status = sp.get("status") ?? "";
  const q = (sp.get("q") ?? "").trim();
  const where: string[] = [];
  const params: string[] = [];
  if (ORDER_STATUSES.includes(status as OrderStatus)) { where.push("o.status = ?"); params.push(status); }
  if (q) { where.push("(o.code LIKE ? OR o.email LIKE ? OR o.name LIKE ?)"); params.push(`%${q}%`, `%${q}%`, `%${q}%`); }
  const rows = all<Record<string, string | number>>(
    `SELECT o.code, o.created_at, o.status, o.email, o.name, o.phone, o.address1, o.address2, o.city, o.state, o.zip, o.country,
       oi.name AS product, oi.option_label, oi.qty, oi.unit_price_cents, o.shipping_cents, o.tax_cents, o.total_cents,
       o.carrier, o.tracking_number
     FROM orders o JOIN order_items oi ON oi.order_id = o.id ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY o.id`,
    ...params
  );
  const cols = rows[0] ? Object.keys(rows[0]) : ["code"];
  // Excel'de formül enjeksiyonunu önle (=,+,-,@ ile başlayan hücreler)
  const cell = (v: unknown) => {
    let s = String(v ?? "");
    if (/^[=+\-@]/.test(s)) s = "'" + s;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const csv = "\ufeff" + [cols.join(","), ...rows.map((r) => cols.map((c) => cell(r[c])).join(","))].join("\r\n");
  return new Response(csv, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="orders-${new Date().toISOString().slice(0, 10)}.csv"` },
  });
}
