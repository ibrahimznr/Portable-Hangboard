"use client";

import { useActionState, useState } from "react";
import { saveBackground } from "@/app/admin/actions";
import { cleanHex, contrast, DEFAULT_BG, themeVars } from "@/lib/theme";
import { Logo } from "./logo";

function hsl(h: number, s: number, l: number) {
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return Math.round(255 * (l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

// Açıktan koyuya tonlar; açık uçta doygunluk düşük ki zemin göz yormasın
const TONES = [[45, 95], [45, 90], [50, 82], [55, 70], [65, 55], [60, 40], [55, 27], [45, 15]];
const GROUPS: { title: string; rows: [string, string[]][] }[] = [
  { title: "Ana renkler", rows: [["Kırmızı", row(2)], ["Sarı", row(48)], ["Mavi", row(222)]] },
  { title: "Ara renkler", rows: [["Turuncu", row(26)], ["Yeşil", row(140)], ["Mor", row(272)]] },
  { title: "Geçiş renkleri", rows: [["Limon yeşili", row(80)], ["Turkuaz", row(184)], ["Pembe", row(330)]] },
  {
    title: "Nötr renkler",
    rows: [
      ["Gri-mavi", ["#f5f7f8", "#e9edef", DEFAULT_BG, "#c3cdd1", "#94a3a9", "#64737a", "#364046", "#12181b"]],
      ["Ahşap", ["#faf6f0", "#f3eadd", "#e8d9c3", "#d6bd9b", "#b8946a", "#8c6843", "#5c4229", "#33241a"]],
      ["Gri", ["#ffffff", "#f2f2f2", "#dedede", "#bdbdbd", "#8f8f8f", "#616161", "#363636", "#000000"]],
    ],
  },
];

function row(h: number) {
  return TONES.map(([s, l]) => hsl(h, s, l));
}

export function BackgroundPicker({ saved, name, logo, title, image }: { saved: string; name: string; logo?: string; title: string; image: string }) {
  const [color, setColor] = useState(saved);
  const [text, setText] = useState(saved);
  const [state, action, pending] = useActionState(saveBackground, undefined);
  const pick = (c: string) => { setColor(c); setText(c); };
  const badText = cleanHex(text) == null;
  const v = themeVars(color);

  return (
    <section className="card mb-6 space-y-5 p-5">
      <div>
        <h2 className="font-semibold">Arka plan rengi</h2>
        <p className="mt-1 text-xs text-ink/55">Ana sayfa girişinin ve üst menünün zemini. Yazı ve buton renkleri okunacak şekilde, sayfanın kalanı da bu rengin açık tonuna kendiliğinden ayarlanır.</p>
      </div>

      <div style={v as React.CSSProperties} className="overflow-hidden rounded-lg border border-ink/10 bg-hero text-hero-ink" aria-label="Önizleme">
        <div className="px-4 pt-3"><Logo name={name} src={logo} className="text-lg" imgClassName="h-7" /></div>
        <div className="flex items-center justify-between gap-4 px-4 pb-4">
          <div>
            <p className="font-display text-2xl leading-none font-semibold tracking-[-0.04em] [font-stretch:112%] sm:text-3xl">{title}</p>
            <span className="mt-4 inline-block rounded-lg bg-hero-btn px-4 py-2 text-xs font-semibold text-hero-btn-ink">Pre-order</span>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt="" className="-mt-10 h-44 w-auto max-w-[45%] object-contain object-top" />
        </div>
      </div>

      <div className="space-y-4">
        {GROUPS.map((g) => (
          <div key={g.title} role="group" aria-label={g.title}>
            <h3 className="mb-1.5 text-xs font-semibold text-ink/60">{g.title}</h3>
            {g.rows.map(([label, colors]) => (
              <div key={label} className="flex items-center gap-2 py-0.5">
                <span className="w-20 shrink-0 text-xs text-ink/70">{label}</span>
                <div className="grid flex-1 grid-cols-8 gap-1">
                  {colors.map((c, i) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => pick(c)}
                      style={{ background: c }}
                      aria-label={`${label}, ton ${i + 1}, ${c}`}
                      aria-pressed={c === color}
                      title={c}
                      className={`h-8 cursor-pointer rounded border border-ink/10 ${c === color ? "ring-2 ring-ink ring-offset-2" : "hover:ring-2 hover:ring-ink/30"}`}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <label className="block">
          <span className="label">Kendi renginiz</span>
          <input type="color" value={color} onChange={(e) => pick(e.target.value)} className="h-11 w-20 cursor-pointer rounded-lg border border-ink/15 bg-white p-1" />
        </label>
        <label className="block">
          <span className="label">Renk kodu</span>
          <input
            value={text}
            onChange={(e) => { setText(e.target.value); const c = cleanHex(e.target.value); if (c) setColor(c); }}
            maxLength={7}
            spellCheck={false}
            aria-invalid={badText}
            className="input !w-28"
          />
        </label>
        <form action={action}>
          <input type="hidden" name="color" value={color} />
          <button className="btn btn-primary" disabled={pending || badText}>{pending ? "Kaydediliyor…" : "Rengi kaydet"}</button>
        </form>
        {color !== DEFAULT_BG && <button type="button" onClick={() => pick(DEFAULT_BG)} className="py-3 text-sm font-semibold underline">Varsayılan rengi seç</button>}
      </div>
      {badText && <p role="alert" className="text-sm text-red-700">Renk kodu #dde3e5 biçiminde olmalı.</p>}
      {logo && contrast(color, "#ffffff") > 3 && <p className="text-sm text-amber-800">Bu zemin koyu. Logonuzun üstünde okunup okunmadığını önizlemede kontrol edin; gerekirse açık renkli bir logo yükleyin.</p>}
      {state?.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
      {state?.ok && color === saved && <p role="status" className="text-sm text-emerald-700">{state.ok}</p>}
      {color !== saved && !pending && <p className="text-sm text-ink/60">Seçiminiz henüz kaydedilmedi; sitede eski renk görünüyor.</p>}
    </section>
  );
}
