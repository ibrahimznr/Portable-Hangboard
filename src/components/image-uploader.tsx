"use client";

import { useRef, useState } from "react";
import { uploadImage } from "@/app/admin/actions";

/** Tek ya da çoklu görsel: yükler, sıralar, kaldırır; sonucu gizli input'a yazar. */
export function ImageUploader({ name, initial, multiple = true }: { name: string; initial: string[]; multiple?: boolean }) {
  const [images, setImages] = useState<string[]>(initial);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const ref = useRef<HTMLInputElement>(null);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setErr(null);
    const added: string[] = [];
    for (const f of Array.from(files)) {
      const fd = new FormData();
      fd.set("file", f);
      const r = await uploadImage(fd);
      if (r.url) added.push(r.url);
      else setErr(r.error ?? "Yükleme hatası");
    }
    setImages((im) => (multiple ? [...im, ...added] : added.slice(0, 1)));
    setBusy(false);
    if (ref.current) ref.current.value = "";
  }

  const move = (i: number, d: -1 | 1) =>
    setImages((im) => {
      const j = i + d;
      if (j < 0 || j >= im.length) return im;
      const c = [...im];
      [c[i], c[j]] = [c[j], c[i]];
      return c;
    });

  return (
    <div>
      <input type="hidden" name={name} value={multiple ? JSON.stringify(images) : images[0] ?? ""} />
      <div className="flex flex-wrap gap-3">
        {images.map((src, i) => (
          <div key={src + i} className="w-28">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" className="h-28 w-28 rounded-lg bg-zinc-100 object-cover ring-1 ring-ink/10" />
            <div className="mt-1 flex justify-between text-xs">
              {multiple && <button type="button" onClick={() => move(i, -1)} className="px-1 hover:underline" aria-label="Sola">←</button>}
              <button type="button" onClick={() => setImages((im) => im.filter((_, k) => k !== i))} className="px-1 text-red-700 hover:underline">Kaldır</button>
              {multiple && <button type="button" onClick={() => move(i, 1)} className="px-1 hover:underline" aria-label="Sağa">→</button>}
            </div>
            {multiple && i === 0 && <div className="text-center text-[10px] text-ink/50">Kapak</div>}
          </div>
        ))}
        <label className="flex h-28 w-28 cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-ink/20 text-center text-xs text-ink/55 hover:border-ink/50">
          {busy ? "Yükleniyor…" : "+ Görsel ekle"}
          <input ref={ref} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple={multiple} className="sr-only" onChange={(e) => onFiles(e.target.files)} />
        </label>
      </div>
      {err && <p className="mt-2 text-sm text-red-700">{err}</p>}
    </div>
  );
}
