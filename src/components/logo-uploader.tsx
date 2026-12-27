"use client";

import { useActionState } from "react";
import { removeLogo, uploadLogo } from "@/app/admin/actions";
import { Logo } from "./logo";

export function LogoUploader({ name, src }: { name: string; src?: string }) {
  const [state, action, pending] = useActionState(uploadLogo, undefined);
  return (
    <section className="card mb-6 space-y-4 p-5">
      <div>
        <h2 className="font-semibold">Logo</h2>
        <p className="mt-1 text-xs text-ink/55">
          Sitenin üst menüsünde ve sayfa altında görünür. Logo yoksa mağaza adı yazı olarak çıkar.
        </p>
      </div>
      <div className="flex min-h-20 items-center rounded-lg border border-ink/10 bg-mist-50 px-4 py-3">
        <Logo name={name} src={src} className="text-2xl" />
      </div>
      <form action={action} className="flex flex-wrap items-center gap-3">
        <input type="file" name="file" required accept=".svg,.png,image/svg+xml,image/png" aria-label="Logo dosyası" className="input !w-auto max-w-full flex-1 text-sm" />
        <button className="btn btn-primary !py-2" disabled={pending}>{pending ? "Yükleniyor…" : "Logoyu yükle"}</button>
      </form>
      {state?.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
      {state?.ok && <p role="status" className="text-sm text-emerald-700">{state.ok}</p>}
      {src && (
        <form action={removeLogo}>
          <button className="text-sm font-semibold text-red-700 underline">Logoyu kaldır, yazıya dön</button>
        </form>
      )}
      <p className="text-xs text-ink/55">
        SVG (önerilir) ya da şeffaf PNG, en fazla 1 MB. Illustrator&apos;da önce yazıları konturlara çevirin (Type › Create Outlines) ve
        çalışma yüzeyini logoya sığdırın (Object › Artboards › Fit to Artwork Bounds); yoksa yazı tipi bozulabilir ya da logo küçük görünür.
      </p>
    </section>
  );
}
