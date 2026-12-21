"use server";

import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { get, run, UPLOAD_DIR } from "@/lib/db";
import { centsFromInput, slugify } from "@/lib/format";
import { ORDER_STATUSES, type OrderStatus, type ProductOption, type Spec } from "@/lib/types";

const str = (fd: FormData, k: string, max = 5000) => String(fd.get(k) ?? "").trim().slice(0, max);

// ---------- Görsel yükleme ----------
const IMG: Record<string, string> = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/avif": ".avif" };

export async function uploadImage(fd: FormData): Promise<{ url?: string; error?: string }> {
  await requireAdmin();
  const file = fd.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Dosya seçilmedi" };
  if (!IMG[file.type]) return { error: "Yalnız JPG, PNG, WEBP veya AVIF" };
  if (file.size > 8 * 1024 * 1024) return { error: "En fazla 8 MB" };
  const name = crypto.randomBytes(10).toString("hex") + IMG[file.type];
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, name), Buffer.from(await file.arrayBuffer()));
  return { url: `/uploads/${name}` };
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
    `UPDATE orders SET status=?, carrier=?, tracking_number=?, admin_note=?, updated_at=datetime('now') WHERE id=?`,
    status, str(fd, "carrier", 100), str(fd, "tracking_number", 100), str(fd, "admin_note", 5000), id
  );
  revalidatePath(`/admin/orders/${id}`);
  redirect(`/admin/orders/${id}?saved=1`);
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
  "store_name", "announcement", "hero_title", "hero_subtitle", "contact_email", "shipping_flat_cents", "free_shipping_over_cents",
] as const;

export async function saveSettings(fd: FormData) {
  await requireAdmin();
  for (const k of SETTING_KEYS) {
    let v = str(fd, k, 2000);
    if (k === "shipping_flat_cents" || k === "free_shipping_over_cents") {
      const c = centsFromInput(v);
      v = c == null ? (k === "shipping_flat_cents" ? "0" : "") : String(c);
    }
    run("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value", k, v);
  }
  revalidatePath("/", "layout");
  redirect("/admin/settings?saved=1");
}
