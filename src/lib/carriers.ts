/** Bilinen kargo şirketleri ve takip sayfaları. Listede olmayanlar için admin takip bağlantısını elle girer. */
const CARRIERS: { name: string; match: RegExp; url: (n: string) => string }[] = [
  { name: "UPS", match: /\bups\b/i, url: (n) => `https://www.ups.com/track?tracknum=${n}` },
  { name: "USPS", match: /\busps\b/i, url: (n) => `https://tools.usps.com/go/TrackConfirmAction?tLabels=${n}` },
  { name: "FedEx", match: /\bfed\s?ex\b/i, url: (n) => `https://www.fedex.com/fedextrack/?trknbr=${n}` },
  { name: "DHL", match: /\bdhl\b/i, url: (n) => `https://www.dhl.com/us-en/home/tracking.html?tracking-id=${n}` },
];

export const CARRIER_NAMES = CARRIERS.map((c) => c.name);

/** Yalnız https bağlantı kabul edilir (javascript: vb. sayfaya basılmaz). */
export function safeHttpsUrl(v: string): string {
  try {
    const u = new URL(v);
    return u.protocol === "https:" ? u.href : "";
  } catch {
    return "";
  }
}

/** Kargo takip bağlantısı: elle girilen varsa o, yoksa bilinen şirketin takip sayfası. */
export function trackingLink(o: { carrier: string; tracking_number: string; tracking_url: string }): string | null {
  const custom = safeHttpsUrl(o.tracking_url);
  if (custom) return custom;
  const n = o.tracking_number.replace(/\s+/g, "");
  const c = n ? CARRIERS.find((x) => x.match.test(o.carrier)) : undefined;
  return c ? c.url(encodeURIComponent(n)) : null;
}
