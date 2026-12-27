"use client";

import { useState } from "react";

type Col = { key: string; label: string; type?: "text" | "money"; width?: string };
type Row = Record<string, string>;

/** Basit satır düzenleyici: satırları JSON olarak gizli input'a yazar. money sütunu USD girilir, cent olarak saklanır. */
export function Repeater({ name, cols, initial, addLabel }: { name: string; cols: Col[]; initial: Record<string, unknown>[]; addLabel: string }) {
  const toRow = (r: Record<string, unknown>): Row =>
    Object.fromEntries(cols.map((c) => [c.key, c.type === "money" ? String((Number(r[c.key + "Cents"] ?? 0) || 0) / 100) : String(r[c.key] ?? "")]));
  const [rows, setRows] = useState<Row[]>(initial.map(toRow));
  const out = rows.map((r) =>
    Object.fromEntries(cols.map((c) => (c.type === "money" ? [c.key + "Cents", Math.round(Number(r[c.key].replace(",", ".")) * 100) || 0] : [c.key, r[c.key]])))
  );

  return (
    <div>
      <input type="hidden" name={name} value={JSON.stringify(out)} />
      <div className="space-y-2">
        {rows.map((r, i) => (
          <div key={i} className="flex gap-2">
            {cols.map((c) => (
              // Genişlik sarmalayıcıda: .input her zaman %100'dür
              <div key={c.key} className={c.width ? `shrink-0 ${c.width}` : "min-w-0 flex-1"}>
              <input
                value={r[c.key]}
                placeholder={c.label}
                aria-label={c.label}
                inputMode={c.type === "money" ? "decimal" : undefined}
                onChange={(e) => setRows((rs) => rs.map((x, k) => (k === i ? { ...x, [c.key]: e.target.value } : x)))}
                className="input"
              />
              </div>
            ))}
            <button type="button" onClick={() => setRows((rs) => rs.filter((_, k) => k !== i))} className="px-2 text-red-700" aria-label="Satırı sil">✕</button>
          </div>
        ))}
      </div>
      <button type="button" onClick={() => setRows((rs) => [...rs, Object.fromEntries(cols.map((c) => [c.key, ""]))])} className="mt-2 text-sm font-semibold underline">
        {addLabel}
      </button>
    </div>
  );
}
