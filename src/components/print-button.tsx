"use client";

import { useEffect } from "react";

export function PrintButton({ auto }: { auto: boolean }) {
  useEffect(() => {
    if (!auto) return;
    // Logo ve yazı tipleri yüklendikten sonra yazdırma penceresini aç
    const t = setTimeout(() => window.print(), 500);
    return () => clearTimeout(t);
  }, [auto]);
  return <button type="button" onClick={() => window.print()} className="btn btn-primary !py-2">Yazdır / PDF kaydet</button>;
}
