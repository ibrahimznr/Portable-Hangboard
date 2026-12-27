import sharp from "sharp";

const MAX_SIDE = 1600;
/** Zemin rengine bu kadar yakın pikseller (kanal başına en büyük fark) zemin sayılır. */
const NEAR = 32;
/** Kenar yumuşatması için ürün sınırından içeri bakılan piksel sayısı */
const EDGE = 3;

export type Cutout = { data: Buffer; width: number; height: number; removed: boolean };
export class CutoutError extends Error {}

/**
 * Ürün fotoğrafını giriş alanı için hazırlar: görsel zaten şeffafsa zemine dokunmaz; değilse tek renk
 * (beyaz vb.) zemini şeffaf yapar. Zemin tek renk değilse CutoutError fırlatır.
 * Sonuç ürüne göre kırpılır; ürün/ip üst kenara değiyorsa orada boşluk bırakılmaz (menünün arkasına uzanır).
 * keepFrame: ürün galerisi için; fotoğrafın çerçevesi olduğu gibi kalır.
 */
export async function cutoutProduct(input: Buffer, { keepFrame = false } = {}): Promise<Cutout> {
  const { data, info } = await sharp(input, { limitInputPixels: 60_000_000 })
    .rotate()
    .resize(MAX_SIDE, MAX_SIDE, { fit: "inside", withoutEnlargement: true })
    .toColourspace("srgb")
    .ensureAlpha()
    .raw({ depth: "uchar" })
    .toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;

  let clear = 0;
  for (let i = 3; i < data.length; i += 4) if (data[i] < 128) clear++;
  const removed = clear < w * h * 0.01;
  if (removed) removeBackground(data, w, h);

  // Görünen alanın sınırları
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (data[(y * w + x) * 4 + 3] > 24) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  if (x1 - x0 < 40 || y1 - y0 < 40) throw new CutoutError("Zemin temizlenince görselde ürün kalmadı. Ürünü zeminden daha belirgin bir fotoğraf deneyin.");

  if (keepFrame) {
    const full = await sharp(data, { raw: { width: w, height: h, channels: 4 } }).webp({ quality: 90 }).toBuffer();
    return { data: full, width: w, height: h, removed };
  }

  const cw = x1 - x0 + 1, ch = y1 - y0 + 1;
  const top = y0 <= 2 ? 0 : Math.round(ch * 0.18); // üst kenara değmeyen ürün menünün altından başlasın
  const bottom = Math.round(ch * 0.12);
  const out = await sharp(data, { raw: { width: w, height: h, channels: 4 } })
    .extract({ left: x0, top: y0, width: cw, height: ch })
    .extend({ top, bottom, left: 0, right: 0, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .webp({ quality: 90 })
    .toBuffer({ resolveWithObject: true });
  return { data: out.data, width: out.info.width, height: out.info.height, removed };
}

function removeBackground(px: Buffer, w: number, h: number) {
  const n = w * h;
  const border: number[] = [];
  for (let x = 0; x < w; x++) border.push(x, (h - 1) * w + x);
  for (let y = 1; y < h - 1; y++) border.push(y * w, y * w + w - 1);

  // Zemin rengi: kenar piksellerinin ortancası
  const bg = [0, 1, 2].map((c) => {
    const v = border.map((i) => px[i * 4 + c]).sort((a, b) => a - b);
    return v[v.length >> 1];
  });
  const dist = (i: number) => Math.max(Math.abs(px[i * 4] - bg[0]), Math.abs(px[i * 4 + 1] - bg[1]), Math.abs(px[i * 4 + 2] - bg[2]));
  if (border.filter((i) => dist(i) < NEAR).length < border.length * 0.6)
    throw new CutoutError("Fotoğrafın zemini tek renk değil, otomatik temizlenemedi. Beyaz zeminli bir fotoğraf ya da şeffaf PNG yükleyin.");

  // depth: 0 = ürün, 1 = zemin, 2.. = ürünün zemine uzaklığı (kenar bandı)
  const depth = new Uint8Array(n);
  const queue = new Int32Array(n);
  const flood = (seeds: number[], limit: number, mark: number) => {
    let head = 0, tail = 0;
    for (const s of seeds) if (!depth[s] && dist(s) < limit) { depth[s] = mark; queue[tail++] = s; }
    while (head < tail) {
      const i = queue[head++], x = i % w;
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w])
        if (j >= 0 && j < n && !depth[j] && dist(j) < limit) { depth[j] = mark; queue[tail++] = j; }
    }
    return tail;
  };
  flood(border, NEAR, 1);

  // İp ilmeği gibi çevresi kapalı boşluklar: zeminle neredeyse aynı renkte ve yeterince büyükse
  for (let i = 0; i < n; i++) {
    if (depth[i] || dist(i) >= 10) continue;
    const size = flood([i], 14, 255);
    const mark = size > n * 0.0015 ? 1 : 254;
    for (let k = 0; k < size; k++) depth[queue[k]] = mark;
  }
  for (let i = 0; i < n; i++) if (depth[i] === 254) depth[i] = 0;

  // Kenar bandı
  for (let d = 1; d <= EDGE + 2; d++)
    for (let i = 0; i < n; i++) {
      if (depth[i]) continue;
      const x = i % w;
      if ((x > 0 && depth[i - 1] === d) || (x < w - 1 && depth[i + 1] === d) || (i >= w && depth[i - w] === d) || (i + w < n && depth[i + w] === d)) depth[i] = d + 1;
    }

  // Kenarda zemin rengini ayıkla: içerideki ürün rengine göre saydamlık hesapla, beyaz hale kalmasın
  const src = Buffer.from(px);
  for (let i = 0; i < n; i++) {
    if (depth[i] === 1) { px[i * 4 + 3] = 0; continue; }
    if (depth[i] < 2 || depth[i] > EDGE + 1) continue;
    const x = i % w, y = (i - x) / w, f = [0, 0, 0];
    let count = 0;
    for (let yy = Math.max(0, y - 5); yy <= Math.min(h - 1, y + 5); yy++)
      for (let xx = Math.max(0, x - 5); xx <= Math.min(w - 1, x + 5); xx++) {
        const j = yy * w + xx;
        if (depth[j] !== 0 && depth[j] < EDGE + 2) continue;
        for (let c = 0; c < 3; c++) f[c] += src[j * 4 + c];
        count++;
      }
    if (!count) continue;
    let dot = 0, len = 0;
    for (let c = 0; c < 3; c++) {
      const v = f[c] / count - bg[c];
      dot += (src[i * 4 + c] - bg[c]) * v;
      len += v * v;
    }
    const a = len ? Math.min(1, Math.max(0, dot / len)) : 1;
    px[i * 4 + 3] = Math.round(a * 255);
    if (a > 0.05) for (let c = 0; c < 3; c++) px[i * 4 + c] = Math.min(255, Math.max(0, Math.round(bg[c] + (src[i * 4 + c] - bg[c]) / a)));
  }
}
