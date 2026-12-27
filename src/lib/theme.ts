/** Vitrin arka plan rengi: seçilen tek renkten yazı, buton ve açık tonlar türetilir. */
export const DEFAULT_BG = "#dde3e5";

const INK = "#12181b", SLATE = "#364046", WHITE = "#ffffff";

/** #rgb / #rrggbb (başında # olmayabilir) → küçük harfli #rrggbb; geçersizse null */
export function cleanHex(v: string | undefined | null): string | null {
  const s = (v ?? "").trim().toLowerCase().replace(/^#/, "");
  if (/^[0-9a-f]{3}$/.test(s)) return "#" + [...s].map((c) => c + c).join("");
  return /^[0-9a-f]{6}$/.test(s) ? "#" + s : null;
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

function luminance(hex: string) {
  const [r, g, b] = rgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

/** Rengi beyazla karıştırır (p = rengin payı) */
const tint = (hex: string, p: number) =>
  "#" + rgb(hex).map((v) => Math.round(v * p + 255 * (1 - p)).toString(16).padStart(2, "0")).join("");

/** hsl (0-360, 0-100, 0-100) → #rrggbb */
export function hsl(h: number, s: number, l: number) {
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return Math.round(255 * (l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

/** Rengin tonu (0-360); gri ise null */
function hue(hex: string): number | null {
  const [r, g, b] = rgb(hex), max = Math.max(r, g, b), d = max - Math.min(r, g, b);
  if (d < 6) return null;
  const h = max === r ? (g - b) / d : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return (h * 60 + 360) % 360;
}

export function themeVars(bg: string): Record<string, string> {
  const ink = contrast(bg, INK) >= contrast(bg, WHITE) ? INK : WHITE;
  const light = luminance(bg) > 0.45;
  const mist200 = light ? bg : tint(bg, 0.18);

  // Buton ve vurgu rengi: zeminle aynı tonda, üstündeki beyaz yazı ve açık zeminler üzerinde okunacak koyulukta
  const h = hue(bg);
  const shade = (l: number) => hsl(h ?? 0, h == null ? 0 : 55, l);
  let l = h == null ? 16 : 40; // gri zeminde orta gri buton pasif gibi durur
  while (l > 12 && (contrast(shade(l), WHITE) < 6 || contrast(shade(l), mist200) < 4.5)) l--;
  const accent = shade(l);
  const pale = hsl(h ?? 0, h == null ? 0 : 70, 90);

  // Giriş alanındaki buton zeminden ayrışmalı: açık zeminde koyu ton, koyu zeminde açık ton
  const btn = ink === INK ? (contrast(bg, accent) >= 3 ? accent : INK) : contrast(bg, pale) >= 4.5 ? pale : WHITE;
  const vars: Record<string, string> = {
    "--color-hero": bg,
    "--color-hero-ink": ink,
    "--color-hero-muted": ink === INK && contrast(bg, SLATE) >= 4.5 ? SLATE : ink,
    "--color-hero-link": ink === INK && contrast(bg, accent) >= 4.5 ? accent : ink,
    "--color-hero-btn": btn,
    "--color-hero-btn-ink": ink === INK ? WHITE : INK,
    "--color-accent-400": hsl(h ?? 0, h == null ? 0 : 60, 76),
    "--color-accent-600": accent,
    "--color-accent-800": shade(Math.max(8, l - 9)),
  };
  // Sayfa zemini, görsel kutuları ve etiketler aynı rengin açık tonları olur
  if (bg !== DEFAULT_BG) {
    vars["--color-mist-50"] = tint(bg, light ? 0.29 : 0.05);
    vars["--color-mist-100"] = tint(bg, light ? 0.65 : 0.11);
    vars["--color-mist-200"] = mist200;
  }
  return vars;
}
