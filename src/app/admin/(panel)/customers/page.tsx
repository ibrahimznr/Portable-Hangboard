import { PageTitle } from "@/components/admin-ui";
import { all } from "@/lib/db";
import { dateStr, money } from "@/lib/format";

export const metadata = { title: "Müşteriler" };

export default function CustomersPage() {
  // Üyeler + misafirler, e-postaya göre gruplanmış
  const rows = all<{ email: string; name: string; orders: number; spent: number | null; last: string; member: number }>(
    `SELECT lower(o.email) email, MAX(o.name) name, COUNT(*) orders,
       SUM(CASE WHEN o.status IN ('paid','in_production','shipped','delivered') THEN o.total_cents END) spent,
       MAX(o.created_at) last, MAX(o.user_id IS NOT NULL) member
     FROM orders o GROUP BY lower(o.email) ORDER BY last DESC`
  );
  const users = all<{ email: string; name: string; role: string; created_at: string }>(
    "SELECT email, name, role, created_at FROM users ORDER BY id DESC"
  );
  return (
    <>
      <PageTitle>Müşteriler</PageTitle>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[560px] text-sm">
          <thead className="bg-zinc-50 text-left text-xs text-ink/55">
            <tr><th className="p-3">Müşteri</th><th className="p-3">Tür</th><th className="p-3 text-right">Sipariş</th><th className="p-3 text-right">Ödenen</th><th className="p-3">Son sipariş</th></tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.email} className="border-t border-ink/5">
                <td className="p-3">{r.name}<div className="text-xs text-ink/50">{r.email}</div></td>
                <td className="p-3">{r.member ? "Üye" : "Misafir"}</td>
                <td className="p-3 text-right">{r.orders}</td>
                <td className="p-3 text-right">{money(r.spent ?? 0)}</td>
                <td className="p-3">{dateStr(r.last)}</td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={5} className="p-6 text-center text-ink/55">Henüz sipariş yok.</td></tr>}
          </tbody>
        </table>
      </div>
      <h2 className="mb-2 mt-8 font-semibold">Kayıtlı hesaplar ({users.length})</h2>
      <div className="card divide-y divide-ink/5 text-sm">
        {users.map((u) => (
          <div key={u.email} className="flex justify-between gap-3 p-3">
            <span>{u.name || "—"} <span className="text-ink/50">· {u.email}</span></span>
            <span className="text-ink/55">{u.role === "admin" ? "Yönetici" : "Müşteri"} · {dateStr(u.created_at)}</span>
          </div>
        ))}
      </div>
    </>
  );
}
