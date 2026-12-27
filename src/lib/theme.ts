/** Vitrin arka plan rengi: seçilen tek renkten yazı, buton ve açık tonlar türetilir. */
export const DEFAULT_BG = "#dde3e5";

const INK = "#12181b", SLATE = "#364046", BLUE = "#1b45c4", WHITE = "#ffffff";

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

export function themeVars(bg: string): Record<string, string> {
  const ink = contrast(bg, INK) >= contrast(bg, WHITE) ? INK : WHITE;
  const light = luminance(bg) > 0.45;
  const blueOk = contrast(bg, BLUE) >= 3;
  const vars: Record<string, string> = {
    "--color-hero": bg,
    "--color-hero-ink": ink,
    "--color-hero-muted": ink === INK && contrast(bg, SLATE) >= 4.5 ? SLATE : ink,
    "--color-hero-link": blueOk ? BLUE : ink,
    // Mavi buton zeminde kaybolacaksa yazı rengine döner
    "--color-hero-btn": blueOk ? BLUE : ink,
    "--color-hero-btn-ink": blueOk || ink === INK ? WHITE : INK,
  };
  // Sayfa zemini, görsel kutuları ve etiketler aynı rengin açık tonları olur
  if (bg !== DEFAULT_BG) {
    vars["--color-mist-50"] = tint(bg, light ? 0.29 : 0.05);
    vars["--color-mist-100"] = tint(bg, light ? 0.65 : 0.11);
    vars["--color-mist-200"] = light ? bg : tint(bg, 0.18);
  }
  return vars;
}
