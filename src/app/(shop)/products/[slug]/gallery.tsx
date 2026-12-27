"use client";

import Image from "next/image";
import { useState } from "react";

/** Solda dikey küçük fotoğraflar, yanında seçilinin büyüğü. Telefonda küçükler alta, yan yana gelir. */
export function Gallery({ images, alt }: { images: string[]; alt: string }) {
  const [i, setI] = useState(0);
  if (!images.length) return <div className="aspect-square" />;
  const src = images[Math.min(i, images.length - 1)];
  const many = images.length > 1;
  return (
    <div className={`relative md:sticky md:top-24 md:self-start ${many ? "md:pl-20 lg:pl-28" : ""}`}>
      <div className="relative aspect-square overflow-hidden rounded-2xl">
        <Image src={src} alt={alt} fill priority className="object-contain" sizes="(min-width: 768px) 50vw, 100vw" unoptimized={src.endsWith(".svg")} />
      </div>
      {many && (
        <div className="mt-3 flex gap-3 overflow-x-auto md:absolute md:inset-y-0 md:left-0 md:mt-0 md:w-16 md:flex-col md:overflow-x-hidden md:overflow-y-auto lg:w-24">
          {images.map((im, k) => (
            <button
              key={im + k}
              type="button"
              onClick={() => setI(k)}
              className={`relative aspect-square w-20 shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 transition md:w-full ${k === i ? "border-hero-btn" : "border-hero-ink/15 opacity-75 hover:border-hero-ink/40 hover:opacity-100"}`}
              aria-label={`Image ${k + 1}`}
              aria-pressed={k === i}
            >
              <Image src={im} alt="" fill className="object-contain p-1" sizes="96px" unoptimized={im.endsWith(".svg")} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
