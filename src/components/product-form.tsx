import { deleteProduct, saveProduct } from "@/app/admin/actions";
import type { Product } from "@/lib/types";
import { ImageUploader } from "./image-uploader";
import { Repeater } from "./repeater";

const usd = (c: number | null | undefined) => (c == null ? "" : (c / 100).toFixed(2));

export function ProductForm({ p }: { p?: Product }) {
  return (
    <div className="max-w-3xl space-y-6">
      <form action={saveProduct} className="space-y-6">
        {p && <input type="hidden" name="id" value={p.id} />}
        <section className="card space-y-4 p-5">
          <h2 className="font-semibold">Temel bilgiler (sitede İngilizce görünür)</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block"><span className="label">Ürün adı</span><input name="name" required defaultValue={p?.name} className="input" /></label>
            <label className="block"><span className="label">URL (slug)</span><input name="slug" defaultValue={p?.slug} placeholder="boşsa addan üretilir" className="input" /></label>
          </div>
          <label className="block"><span className="label">Kısa açıklama</span><input name="tagline" defaultValue={p?.tagline} className="input" /></label>
          <label className="block"><span className="label">Açıklama (paragrafları boş satırla ayırın)</span><textarea name="description" rows={8} defaultValue={p?.description} className="input" /></label>
        </section>

        <section className="card space-y-4 p-5">
          <h2 className="font-semibold">Fiyat ve ön sipariş</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="block"><span className="label">Fiyat (USD)</span><input name="price" required inputMode="decimal" defaultValue={usd(p?.price_cents)} className="input" /></label>
            <label className="block"><span className="label">Üstü çizili fiyat (ops.)</span><input name="compare_at" inputMode="decimal" defaultValue={usd(p?.compare_at_cents)} className="input" /></label>
            <label className="block"><span className="label">Parti kontenjanı (adet, boş = sınırsız)</span><input name="preorder_limit" type="number" min={0} defaultValue={p?.preorder_limit ?? ""} className="input" /></label>
          </div>
          <label className="block"><span className="label">Tahmini gönderim metni</span><input name="ship_estimate" defaultValue={p?.ship_estimate} className="input" /></label>
          <div className="flex flex-wrap items-center gap-6">
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="preorder" defaultChecked={p ? !!p.preorder : true} /> Ön sipariş ürünü</label>
            <label className="flex items-center gap-2 text-sm">Durum
              <select name="status" defaultValue={p?.status ?? "draft"} className="input !w-auto !py-1.5">
                <option value="draft">Taslak (gizli)</option>
                <option value="active">Yayında</option>
                <option value="archived">Arşiv</option>
              </select>
            </label>
            <label className="flex items-center gap-2 text-sm">Sıra <input name="sort" type="number" defaultValue={p?.sort ?? 0} className="input !w-20 !py-1.5" /></label>
          </div>
        </section>

        <section className="card space-y-3 p-5">
          <h2 className="font-semibold">Görseller</h2>
          <ImageUploader name="images" initial={p?.images ?? []} cutout />
        </section>

        <section className="card space-y-3 p-5">
          <h2 className="font-semibold">Seçenekler (ör. ahşap türü)</h2>
          <p className="text-xs text-ink/55">Fiyat farkı ana fiyata eklenir (USD). Seçenek yoksa boş bırakın.</p>
          <Repeater
            name="options"
            initial={p?.options ?? []}
            cols={[{ key: "label", label: "Seçenek adı" }, { key: "priceDelta", label: "+ USD", type: "money", width: "w-28" }]}
            addLabel="+ Seçenek ekle"
          />
        </section>

        <section className="card space-y-3 p-5">
          <h2 className="font-semibold">Özellikler</h2>
          <p className="text-xs text-ink/55">Ürün sayfasında ✓ işaretli liste olarak görünür. Yalnız &quot;Özellik&quot; alanını doldurmanız yeterli; değer yazarsanız &quot;Özellik: değer&quot; olur.</p>
          <Repeater
            name="specs"
            initial={p?.specs ?? []}
            cols={[{ key: "label", label: "Özellik" }, { key: "value", label: "Değer (ops.)", width: "w-28 sm:w-52" }]}
            addLabel="+ Özellik ekle"
          />
        </section>

        <button className="btn btn-primary">Kaydet</button>
      </form>

      {p && (
        <form action={deleteProduct} className="border-t border-ink/10 pt-6">
          <input type="hidden" name="id" value={p.id} />
          <button className="text-sm font-semibold text-red-700 underline">Ürünü sil</button>
          <p className="text-xs text-ink/50">Siparişi olan ürün silinmez, arşive alınır.</p>
        </form>
      )}
    </div>
  );
}
