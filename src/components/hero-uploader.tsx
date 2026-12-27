"use client";

import { useTransition } from "react";
import { removeHeroImage } from "@/app/admin/actions";

/** Ayarlar adımının alanları; kaydetme SettingsWizard'dadır. */
export function HeroUploader({ src, background }: { src?: string; background: string }) {
  const [pending, start] = useTransition();
  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-semibold">Ana sayfa giriş görseli</h2>
        <p className="mt-1 text-xs text-ink/55">Başlığın yanındaki büyük ürün görseli. Beyaz ya da tek renk zemin kaydederken otomatik şeffaf yapılır.</p>
      </div>
      <div style={{ background }} className="flex justify-center rounded-lg px-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src ?? "/images/hero-block.webp"} alt="Şu anki giriş görseli" className="h-64 w-auto max-w-full object-contain" />
      </div>
      <input type="file" name="file" accept="image/png,image/jpeg,image/webp,image/avif" aria-label="Giriş görseli dosyası" className="input text-sm" />
      {src && (
        <button type="button" disabled={pending} onClick={() => start(() => removeHeroImage())} className="text-sm font-semibold text-red-700 underline">
          {pending ? "Kaldırılıyor…" : "Görseli kaldır, varsayılana dön"}
        </button>
      )}
      <p className="text-xs text-ink/55">
        JPG, PNG, WEBP ya da AVIF, en fazla 8 MB. En iyi sonuç: şeffaf PNG ya da düz beyaz zeminde, gölgesiz, dik duran tek ürün. İp fotoğrafın üst
        kenarına kadar uzanıyorsa sitede de menünün arkasından yukarı uzanır.
      </p>
    </div>
  );
}
