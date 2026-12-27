"use client";

import { useTransition } from "react";
import { removeLogo } from "@/app/admin/actions";
import { Logo } from "./logo";

/** Ayarlar adımının alanları; kaydetme SettingsWizard'dadır. */
export function LogoUploader({ name, src }: { name: string; src?: string }) {
  const [pending, start] = useTransition();
  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-semibold">Logo</h2>
        <p className="mt-1 text-xs text-ink/55">
          Sitenin üst menüsünde ve sayfa altında görünür. Logo yoksa mağaza adı yazı olarak çıkar.
        </p>
      </div>
      <div className="flex min-h-20 items-center rounded-lg border border-ink/10 bg-mist-50 px-4 py-3">
        <Logo name={name} src={src} className="text-2xl" />
      </div>
      <input type="file" name="file" accept=".svg,.png,image/svg+xml,image/png" aria-label="Logo dosyası" className="input text-sm" />
      {src && (
        <button type="button" disabled={pending} onClick={() => start(() => removeLogo())} className="text-sm font-semibold text-red-700 underline">
          {pending ? "Kaldırılıyor…" : "Logoyu kaldır, yazıya dön"}
        </button>
      )}
      <p className="text-xs text-ink/55">
        SVG (önerilir) ya da şeffaf PNG, en fazla 1 MB. Illustrator&apos;da önce yazıları konturlara çevirin (Type › Create Outlines) ve
        çalışma yüzeyini logoya sığdırın (Object › Artboards › Fit to Artwork Bounds); yoksa yazı tipi bozulabilir ya da logo küçük görünür.
      </p>
    </div>
  );
}
