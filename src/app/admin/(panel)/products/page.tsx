import Link from "next/link";
import { PageTitle } from "@/components/admin-ui";
import { all } from "@/lib/db";
import { money } from "@/lib/format";
import { parseProduct, reservedQty } from "@/lib/store";
import type { ProductRow } from "@/lib/types";

export const metadata = { title: "Ürünler" };
const ST = { draft: "Taslak", active: "Yayında", archived: "Arşiv" };

export default function ProductsPage() {
  const products = all<ProductRow>("SELECT * FROM products ORDER BY status = 'archived', sort, id").map(parseProduct);
  return (
    <>
      <PageTitle action={<Link href="/admin/products/new" className="btn btn-primary !py-2">+ Yeni ürün</Link>}>Ürünler</PageTitle>
      <div className="card divide-y divide-ink/5">
        {products.map((p) => (
          <Link key={p.id} href={`/admin/products/${p.id}`} className="flex items-center gap-4 p-4 hover:bg-zinc-50">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {p.images[0] ? <img src={p.images[0]} alt="" className="h-14 w-14 rounded-lg object-cover" /> : <div className="h-14 w-14 rounded-lg bg-zinc-100" />}
            <div className="flex-1">
              <div className="font-semibold">{p.name}</div>
              <div className="text-xs text-ink/55">/{p.slug} · {ST[p.status]} · {reservedQty(p.id)}{p.preorder_limit != null ? ` / ${p.preorder_limit}` : ""} adet ön sipariş</div>
            </div>
            <div className="font-semibold">{money(p.price_cents)}</div>
          </Link>
        ))}
        {products.length === 0 && <p className="p-6 text-center text-ink/55">Ürün yok.</p>}
      </div>
    </>
  );
}
