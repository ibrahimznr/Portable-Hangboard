"use client";

import { useActionState } from "react";
import { removeHeroImage, uploadHeroImage } from "@/app/admin/actions";

export function HeroUploader({ src, background }: { src?: string; background: string }) {
  const [state, action, pending] = useActionState(uploadHeroImage, undefined);
  return (
    <section className="card mb-6 space-y-4 p-5">
      <div>
        <h2 className="font-semibold">Ana sayfa giriş görseli</h2>
        <p className="mt-1 text-xs text-ink/55">Başlığın yanındaki büyük ürün görseli. Beyaz ya da tek renk zemin yüklerken otomatik şeffaf yapılır.</p>
      </div>
      <div style={{ background }} className="flex justify-center rounded-lg px-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src ?? "/images/hero-block.webp"} alt="Şu anki giriş görseli" className="h-64 w-auto max-w-full object-contain" />
      </div>
      <form action={action} className="flex flex-wrap items-center gap-3">
        <input type="file" name="file" required accept="image/png,image/jpeg,image/webp,image/avif" aria-label="Giriş görseli dosyası" className="input !w-auto max-w-full flex-1 text-sm" />
        <button className="btn btn-primary !py-2" disabled={pending}>{pending ? "Hazırlanıyor…" : "Görseli yükle"}</button>
      </form>
      {state?.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
      {state?.ok && <p role="status" className="text-sm text-emerald-700">{state.ok}</p>}
      {src && (
        <form action={removeHeroImage}>
          <button className="text-sm font-semibold text-red-700 underline">Görseli kaldır, varsayılana dön</button>
        </form>
      )}
      <p className="text-xs text-ink/55">
        JPG, PNG, WEBP ya da AVIF, en fazla 8 MB. En iyi sonuç: şeffaf PNG ya da düz beyaz zeminde, gölgesiz, dik duran tek ürün. İp fotoğrafın üst
        kenarına kadar uzanıyorsa sitede de menünün arkasından yukarı uzanır.
      </p>
    </section>
  );
}
