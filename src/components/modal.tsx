"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

/** Sayfanın üzerinde açılan pencere. Kapanınca (Esc, dışına tıklama, ×) closeHref adresine döner. */
export function Modal({ closeHref, label, children }: { closeHref: string; label: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const router = useRouter();

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onClose={() => router.replace(closeHref, { scroll: false })}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) ref.current?.close();
      }}
      className="m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100vw-1.5rem)] max-w-4xl overflow-y-auto rounded-2xl bg-zinc-50 text-ink shadow-2xl backdrop:bg-black/50"
    >
      <div className="p-4 sm:p-6">
        <button
          type="button"
          onClick={() => ref.current?.close()}
          aria-label="Kapat"
          className="float-right ml-3 flex h-9 w-9 items-center justify-center rounded-full text-2xl leading-none text-ink/60 hover:bg-ink/10 hover:text-ink"
        >
          ×
        </button>
        {children}
      </div>
    </dialog>
  );
}
