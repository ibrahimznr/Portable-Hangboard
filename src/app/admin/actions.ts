"use server";

import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { safeHttpsUrl } from "@/lib/carriers";
import { cleanGaId } from "@/lib/consent";
import { cutoutProduct, CutoutError, type Cutout } from "@/lib/cutout";
import { get, run, UPLOAD_DIR } from "@/lib/db";
import { centsFromInput, slugify } from "@/lib/format";
import { parseHeroImage } from "@/lib/hero-image";
import { createInvoiceFor } from "@/lib/invoices";
import { countryName, isCountry } from "@/lib/regions";
import type { ShippingCountry } from "@/lib/shipping";
import { cleanHex } from "@/lib/theme";
import { ORDER_STATUSES, type OrderStatus, type ProductOption, type Spec } from "@/lib/types";

const str = (fd: FormData, k: string, max = 5000) => String(fd.get(k) ?? "").trim().slice(0, max);

// ---------- Görsel yükleme ----------
const IMG: Record<string, string> = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/avif": ".avif" };

export async function uploadImage(fd: FormData): Promise<{ url?: string; error?: string; note?: string }> {
  await requireAdmin();
  const file = fd.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Dosya seçilmedi" };
  if (!IMG[file.type]) return { error: "Yalnız JPG, PNG, WEBP veya AVIF" };
  if (file.size > 8 * 1024 * 1024) return { error: "En fazla 8 MB" };
  let data: Buffer = Buffer.from(await file.arrayBuffer());
  let ext = IMG[file.type];
  let note: string | undefined;
  if (fd.get("cutout") === "on") {
    try {
      const cut = await cutoutProduct(data, { keepFrame: true });
      if (cut.removed) {
        data = cut.data;
        ext = ".webp";
      }
    } catch (e) {
      // Kullanım/ortam fotoğraflarında zemin tek renk değildir; fotoğraf olduğu gibi kalır
      if (!(e instanceof CutoutError)) {
        console.error("Ürün görseli işlenemedi", e);
        return { error: "Bu dosya görsel olarak açılamadı" };
      }
      note = "zemini tek renk olmadığı için olduğu gibi yüklendi";
    }
  }
  const name = crypto.randomBytes(10).toString("hex") + ext;
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, name), data);
  return { url: `/uploads/${name}`, note };
}

// ---------- Logo ----------
export type LogoState = { error?: string; ok?: string } | undefined;

async function setLogo(url: string) {
  const old = get<{ value: string }>("SELECT value FROM settings WHERE key = 'logo'")?.value;
  run("INSERT INTO settings (key, value) VALUES ('logo', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value", url);
  // Yalnız bu alandan yüklenmiş eski logo dosyası silinir
  if (old && /^\/uploads\/logo-[a-f0-9]+\.(svg|png)$/.test(old)) await fs.rm(path.join(UPLOAD_DIR, path.basename(old)), { force: true });
  revalidatePath("/", "layout");
}

export async function uploadLogo(_: LogoState, fd: FormData): Promise<LogoState> {
  await requireAdmin();
  const file = fd.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Dosya seçilmedi." };
  if (file.size > 1024 * 1024) return { error: "Logo en fazla 1 MB olabilir." };
  const buf = Buffer.from(await file.arrayBuffer());

  let ext: string;
  let warning = "";
  if (buf.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) {
    ext = ".png";
  } else {
    const svg = buf.toString("utf8");
    const root = svg.match(/<svg\b[^>]*>/i)?.[0];
    if (!root || !/<\/svg>\s*$/i.test(svg)) return { error: "Bu dosya geçerli bir SVG ya da PNG değil." };
    if (!/xmlns\s*=/.test(root)) return { error: "SVG dosyasında xmlns bilgisi yok. Illustrator'dan SVG olarak yeniden dışa aktarın." };
    if (/<script\b|\son[a-z]+\s*=|javascript:|<foreignObject\b/i.test(svg)) {
      return { error: "SVG içinde kod (script) var; güvenlik için kabul edilmedi. Illustrator'dan yeniden dışa aktarın." };
    }
    if (!/viewBox\s*=/.test(root)) return { error: "SVG dosyasında viewBox yok, doğru ölçeklenemez. Dışa aktarırken 'Responsive' seçeneğini açın." };
    if (/<text\b/i.test(svg)) warning = " Uyarı: logoda konturlara çevrilmemiş yazı var, müşterilerde farklı yazı tipiyle görünebilir.";
    else if (/<image\b[^>]*href\s*=\s*["'](?!data:)/i.test(svg)) warning = " Uyarı: logoda dosyaya gömülmemiş (bağlantılı) bir görsel var, sitede görünmez.";
    ext = ".svg";
  }

  const name = `logo-${crypto.randomBytes(8).toString("hex")}${ext}`;
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, name), buf);
  await setLogo(`/uploads/${name}`);
  return { ok: "Logo yüklendi, sitede görünüyor." + warning };
}

export async function removeLogo() {
  await requireAdmin();
  await setLogo("");
}

// ---------- Arka plan rengi ----------
export async function saveBackground(_: LogoState, fd: FormData): Promise<LogoState> {
  await requireAdmin();
  const color = cleanHex(str(fd, "color", 10));
  if (!color) return { error: "Geçerli bir renk seçin." };
  run("INSERT INTO settings (key, value) VALUES ('bg_color', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value", color);
  revalidatePath("/", "layout");
  return { ok: "Renk kaydedildi, sitede görünüyor." };
}

// ---------- Ana sayfa giriş görseli ----------
async function setHeroImage(url: string) {
  const old = parseHeroImage(get<{ value: string }>("SELECT value FROM settings WHERE key = 'hero_image'")?.value);
  run("INSERT INTO settings (key, value) VALUES ('hero_image', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value", url);
  if (old) await fs.rm(path.join(UPLOAD_DIR, path.basename(old.src)), { force: true });
  revalidatePath("/", "layout");
}

export async function uploadHeroImage(_: LogoState, fd: FormData): Promise<LogoState> {
  await requireAdmin();
  const file = fd.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Dosya seçilmedi." };
  if (!IMG[file.type]) return { error: "Yalnız JPG, PNG, WEBP veya AVIF yükleyebilirsiniz." };
  if (file.size > 8 * 1024 * 1024) return { error: "Görsel en fazla 8 MB olabilir." };
  let img: Cutout;
  try {
    img = await cutoutProduct(Buffer.from(await file.arrayBuffer()));
  } catch (e) {
    if (e instanceof CutoutError) return { error: e.message };
    console.error("Giriş görseli işlenemedi", e);
    return { error: "Bu dosya görsel olarak açılamadı. Başka bir dosya deneyin." };
  }
  const name = `hero-${crypto.randomBytes(8).toString("hex")}-${img.width}x${img.height}.webp`;
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, name), img.data);
  await setHeroImage(`/uploads/${name}`);
  return { ok: img.removed ? "Görsel yüklendi, zemini şeffaf yapıldı. Kenarları yukarıdaki önizlemede kontrol edin." : "Görsel yüklendi. Zemini zaten şeffaftı." };
}

export async function removeHeroImage() {
  await requireAdmin();
  await setHeroImage("");
}

// ---------- Ürünler ----------
function parseJson<T>(v: string, fallback: T): T {
  try {
    return JSON.parse(v) as T;
  } catch {
    return fallback;
  }
}

export async function saveProduct(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get("id") || 0);
  const name = str(fd, "name", 200);
  const price = centsFromInput(fd.get("price"));
  if (!name || price == null) throw new Error("Ad ve fiyat zorunlu");
  let slug = slugify(str(fd, "slug", 100) || name) || "product";
  const clash = get<{ id: number }>("SELECT id FROM products WHERE slug = ?", slug);
  if (clash && clash.id !== id) slug = `${slug}-${crypto.randomBytes(2).toString("hex")}`;

  const options = parseJson<ProductOption[]>(str(fd, "options", 20000), [])
    .filter((o) => o.label?.trim())
    .map((o) => ({ label: o.label.trim().slice(0, 100), priceDeltaCents: Math.round(Number(o.priceDeltaCents) || 0) }));
  const specs = parseJson<Spec[]>(str(fd, "specs", 20000), [])
    .filter((s) => s.label?.trim())
    .map((s) => ({ label: s.label.trim().slice(0, 100), value: String(s.value ?? "").trim().slice(0, 300) }));
  const images = parseJson<string[]>(str(fd, "images", 20000), []).filter((u) => typeof u === "string" && u.startsWith("/"));
  const status = ["draft", "active", "archived"].includes(str(fd, "status")) ? str(fd, "status") : "draft";
  const limitRaw = str(fd, "preorder_limit");
  const limit = limitRaw === "" ? null : Math.max(0, Math.floor(Number(limitRaw)) || 0);

  const vals = [
    slug, name, str(fd, "tagline", 300), str(fd, "description", 20000), price, centsFromInput(fd.get("compare_at")),
    status, fd.get("preorder") === "on" ? 1 : 0, str(fd, "ship_estimate", 300), limit,
    JSON.stringify(options), JSON.stringify(specs), JSON.stringify(images), Number(fd.get("sort") || 0),
  ] as (string | number | null)[];

  let savedId = id;
  if (id) {
    run(
      `UPDATE products SET slug=?, name=?, tagline=?, description=?, price_cents=?, compare_at_cents=?, status=?, preorder=?,
         ship_estimate=?, preorder_limit=?, options=?, specs=?, images=?, sort=?, updated_at=datetime('now') WHERE id=?`,
      ...vals, id
    );
  } else {
    savedId = Number(
      run(
        `INSERT INTO products (slug, name, tagline, description, price_cents, compare_at_cents, status, preorder,
           ship_estimate, preorder_limit, options, specs, images, sort) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
        ...vals
      ).lastInsertRowid
    );
  }
  revalidatePath("/", "layout");
  redirect(`/admin/products/${savedId}?saved=1`);
}

export async function deleteProduct(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get("id"));
  const used = get("SELECT 1 FROM order_items WHERE product_id = ?", id);
  if (used) {
    // Siparişi olan ürün silinmez, arşivlenir (sipariş geçmişi korunur)
    run("UPDATE products SET status = 'archived', updated_at = datetime('now') WHERE id = ?", id);
  } else {
    run("DELETE FROM products WHERE id = ?", id);
  }
  revalidatePath("/", "layout");
  redirect("/admin/products");
}

// ---------- Siparişler ----------
export async function updateOrder(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get("id"));
  const status = str(fd, "status") as OrderStatus;
  if (!ORDER_STATUSES.includes(status)) throw new Error("Geçersiz durum");
  run(
    `UPDATE orders SET status=?, carrier=?, tracking_number=?, tracking_url=?, admin_note=?, updated_at=datetime('now') WHERE id=?`,
    status, str(fd, "carrier", 100), str(fd, "tracking_number", 100), safeHttpsUrl(str(fd, "tracking_url", 1000)),
    str(fd, "admin_note", 5000), id
  );
  revalidatePath(`/admin/orders/${id}`);
  // Açılır pencereden kaydedildiyse aynı listeye ve pencereye dön (yalnız bu sayfaya)
  const back = str(fd, "back", 500);
  redirect(back.startsWith("/admin/orders?") ? `${back}&saved=1` : `/admin/orders/${id}?saved=1`);
}

export async function createInvoice(fd: FormData) {
  await requireAdmin();
  createInvoiceFor(Number(fd.get("id")));
  revalidatePath("/admin/orders", "layout");
}

export async function bulkOrderStatus(fd: FormData) {
  await requireAdmin();
  const status = str(fd, "status") as OrderStatus;
  if (!ORDER_STATUSES.includes(status)) return;
  const ids = fd.getAll("ids").map(Number).filter(Boolean);
  for (const id of ids) run("UPDATE orders SET status=?, updated_at=datetime('now') WHERE id=?", status, id);
  revalidatePath("/admin/orders");
}

// ---------- SSS ----------
export async function saveFaq(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get("id") || 0);
  const q = str(fd, "question", 500);
  const a = str(fd, "answer", 5000);
  if (!q || !a) return;
  const pub = fd.get("published") === "on" ? 1 : 0;
  const sort = Number(fd.get("sort") || 0);
  if (id) run("UPDATE faqs SET question=?, answer=?, published=?, sort=? WHERE id=?", q, a, pub, sort, id);
  else run("INSERT INTO faqs (question, answer, published, sort) VALUES (?,?,?,?)", q, a, pub, sort);
  revalidatePath("/", "layout");
}

export async function deleteFaq(fd: FormData) {
  await requireAdmin();
  run("DELETE FROM faqs WHERE id = ?", Number(fd.get("id")));
  revalidatePath("/", "layout");
}

// ---------- Dayanıklılık testleri ----------
export async function saveTest(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get("id") || 0);
  const title = str(fd, "title", 200);
  if (!title) return;
  const image = str(fd, "image", 300);
  const vals = [
    title, str(fd, "method"), str(fd, "result"), str(fd, "metric", 100), str(fd, "tested_on", 50),
    image.startsWith("/") ? image : "", fd.get("published") === "on" ? 1 : 0, Number(fd.get("sort") || 0),
  ] as (string | number)[];
  if (id) run("UPDATE tests SET title=?, method=?, result=?, metric=?, tested_on=?, image=?, published=?, sort=? WHERE id=?", ...vals, id);
  else run("INSERT INTO tests (title, method, result, metric, tested_on, image, published, sort) VALUES (?,?,?,?,?,?,?,?)", ...vals);
  revalidatePath("/", "layout");
}

export async function deleteTest(fd: FormData) {
  await requireAdmin();
  run("DELETE FROM tests WHERE id = ?", Number(fd.get("id")));
  revalidatePath("/", "layout");
}

// ---------- Ayarlar ----------
const SETTING_KEYS = [
  "store_name", "announcement", "hero_title", "hero_subtitle", "about_text", "contact_email", "shipping_countries",
  "invoice_seller_name", "invoice_address", "invoice_tax_id", "ga_id",
  "topbar_shipping", "topbar_guarantee", "topbar_email",
] as const;

/** Yalnız formda bulunan ayarları yazar (her adım kendi alanlarını gönderir). */
export async function saveSettings(_: LogoState, fd: FormData): Promise<LogoState> {
  await requireAdmin();
  const values: [string, string][] = [];
  for (const k of SETTING_KEYS) {
    if (!fd.has(k)) continue;
    let v = str(fd, k, k === "shipping_countries" ? 50000 : 2000);
    if (k === "store_name" && !v) return { error: "Mağaza adı boş olamaz." };
    if (k === "shipping_countries") {
      const list: ShippingCountry[] = [];
      for (const r of parseJson<{ code: string; fee: string; freeOver: string }[]>(v, [])) {
        if (!isCountry(r.code) || list.some((x) => x.code === r.code)) continue;
        const feeCents = centsFromInput(r.fee);
        const freeOverCents = centsFromInput(r.freeOver);
        const name = new Intl.DisplayNames("tr", { type: "region" }).of(r.code) ?? countryName(r.code);
        if (feeCents == null) return { error: `${name}: kargo ücretini 15 ya da 15.90 biçiminde yazın (ücretsizse 0).` };
        if (r.freeOver.trim() && freeOverCents == null) return { error: `${name}: ücretsiz kargo sınırını 50 ya da 50.00 biçiminde yazın ya da boş bırakın.` };
        list.push({ code: r.code, feeCents, freeOverCents });
      }
      if (!list.length) return { error: "En az bir ülke ekleyin; liste boşken kimse sipariş veremez." };
      v = JSON.stringify(list);
    }
    if (k === "ga_id") v = cleanGaId(v);
    values.push([k, v]);
  }
  for (const [k, v] of values) run("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value", k, v);
  revalidatePath("/", "layout");
  return { ok: "Kaydedildi, sitede görünüyor." };
}
