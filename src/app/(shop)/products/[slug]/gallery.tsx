"use client";

import Image from "next/image";
import { useState } from "react";

export function Gallery({ images, alt }: { images: string[]; alt: string }) {
  const [i, setI] = useState(0);
  if (!images.length) return <div className="aspect-square rounded-3xl bg-wood-100" />;
  const src = images[Math.min(i, images.length - 1)];
  return (
    <div className="md:sticky md:top-24 md:self-start">
      <div className="relative aspect-square overflow-hidden rounded-3xl bg-wood-100">
        <Image src={src} alt={alt} fill priority className="object-cover" sizes="(min-width: 768px) 50vw, 100vw" unoptimized={src.endsWith(".svg")} />
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto">
          {images.map((im, k) => (
            <button
              key={im + k}
              onClick={() => setI(k)}
              className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-wood-100 ring-2 ${k === i ? "ring-ink" : "ring-transparent"}`}
              aria-label={`Image ${k + 1}`}
            >
              <Image src={im} alt="" fill className="object-cover" sizes="80px" unoptimized={im.endsWith(".svg")} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
