"use client";

import { useEffect, useRef, useState } from "react";

type Row = { code: string; fee: string; freeOver: string };
type Country = { code: string; label: string };

/** Gönderim ülkeleri: ekle, çıkar, ücret yaz. Satırları JSON olarak gizli alana yazar. */
export function ShippingCountries({ name, initial, countries }: { name: string; initial: Row[]; countries: Country[] }) {
  const [rows, setRows] = useState(initial);
  const [pick, setPick] = useState("");
  const [filter, setFilter] = useState("");
  const [bulk, setBulk] = useState("");
  const hidden = useRef<HTMLInputElement>(null);
  const last = useRef(rows);

  // Düğmeyle yapılan ekleme/silme de ayar formunda "değişiklik" sayılsın
  useEffect(() => {
    if (last.current === rows) return;
    last.current = rows;
    hidden.current?.dispatchEvent(new Event("input", { bubbles: true }));
  }, [rows]);

  const label = new Map(countries.map((c) => [c.code, c.label]));
  const used = new Set(rows.map((r) => r.code));
  const free = countries.filter((c) => !used.has(c.code));
  const q = filter.trim().toLocaleLowerCase("tr");
  const shown = rows.filter((r) => !q || label.get(r.code)?.toLocaleLowerCase("tr").includes(q));
  const edit = (code: string, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.code === code ? { ...r, ...patch } : r)));

  function addCountry() {
    if (!pick) return;
    setRows((rs) => [{ code: pick, fee: "", freeOver: "" }, ...rs]);
    setPick("");
    setFilter("");
  }
  function applyBulk() {
    if (bulk.trim()) setRows((rs) => rs.map((r) => (r.code === "US" || r.code === "CA" ? r : { ...r, fee: bulk.trim() })));
  }
  const onEnter = (run: () => void) => (e: React.KeyboardEvent) => {
    if (e.key !== "Enter") return;
    e.preventDefault(); // formu kaydetmesin
    run();
  };

  return (
    <div className="space-y-4">
      <input ref={hidden} type="hidden" name={name} value={JSON.stringify(rows)} />

      <div>
        <label className="label" htmlFor="country-add">Ülke ekle</label>
        <div className="flex gap-2">
          <select id="country-add" value={pick} onChange={(e) => setPick(e.target.value)} className="input min-w-0 flex-1">
            <option value="">Ülke seçin…</option>
            {free.map((c) => <option key={c.code} value={c.code}>{c.label}</option>)}
          </select>
          <button type="button" onClick={addCountry} disabled={!pick} className="btn btn-outline shrink-0 !px-4 !py-2">Ekle</button>
        </div>
      </div>

      <div>
        <label className="label" htmlFor="fee-bulk">Toplu ücret (ABD ve Kanada dışındaki tüm ülkeler, USD)</label>
        <div className="flex gap-2">
          <input id="fee-bulk" value={bulk} onChange={(e) => setBulk(e.target.value)} onKeyDown={onEnter(applyBulk)} inputMode="decimal" placeholder="15.90" className="input min-w-0 flex-1" />
          <button type="button" onClick={applyBulk} disabled={!bulk.trim()} className="btn btn-outline shrink-0 !px-4 !py-2">Uygula</button>
        </div>
      </div>

      <div className="rounded-xl border border-ink/10">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/10 p-3">
          <h3 className="text-sm font-semibold">Gönderim yapılan ülkeler ({rows.length})</h3>
          <div className="w-full sm:w-52">
            <input type="search" value={filter} onChange={(e) => setFilter(e.target.value)} onKeyDown={onEnter(() => {})} placeholder="Listede ara" aria-label="Listede ara" className="input !py-1.5" />
          </div>
        </div>
        <div className="max-h-96 overflow-y-auto">
          <div className="sticky top-0 z-10 grid grid-cols-[1fr_3.75rem_3.75rem_1.75rem] items-end gap-1.5 bg-white px-3 py-2 text-xs sm:gap-2 text-ink/60 sm:grid-cols-[1fr_7rem_7rem_2rem]">
            <span>Ülke</span><span>Ücret ($)</span><span>Ücretsiz sınırı ($)</span><span />
          </div>
          <ul>
            {shown.map((r) => {
              const n = label.get(r.code) ?? r.code;
              return (
                <li key={r.code} className="grid grid-cols-[1fr_3.75rem_3.75rem_1.75rem] items-center gap-1.5 border-t border-ink/5 px-3 sm:gap-2 py-1.5 sm:grid-cols-[1fr_7rem_7rem_2rem]">
                  <span className="min-w-0 text-sm break-words">{n}</span>
                  <input value={r.fee} onChange={(e) => edit(r.code, { fee: e.target.value })} inputMode="decimal" placeholder="?" aria-label={`${n} kargo ücreti`} className="input !px-2 !py-1.5" />
                  <input value={r.freeOver} onChange={(e) => edit(r.code, { freeOver: e.target.value })} inputMode="decimal" placeholder="yok" aria-label={`${n} ücretsiz kargo sınırı`} className="input !px-2 !py-1.5" />
                  <button type="button" onClick={() => setRows((rs) => rs.filter((x) => x.code !== r.code))} aria-label={`${n} ülkesini çıkar`} title="Çıkar" className="cursor-pointer p-1.5 text-red-700">✕</button>
                </li>
              );
            })}
            {!shown.length && <li className="border-t border-ink/5 p-3 text-sm text-ink/55">{rows.length ? "Eşleşen ülke yok." : "Listede ülke yok."}</li>}
          </ul>
        </div>
      </div>
      <p className="text-xs text-ink/55">
        Ücret 0 ise ziyaretçi &quot;Free&quot; görür. &quot;Ücretsiz sınırı&quot; yazılırsa sepet o tutara ulaşınca kargo ücretsiz olur; boş bırakılabilir.
        ABD ya da Kanada ücretini değiştirirseniz üst siyah çubuktaki kargo yazısını da güncelleyin.
      </p>
    </div>
  );
}
