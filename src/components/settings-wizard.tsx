"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { saveBackground, saveSettings, uploadHeroImage, uploadLogo } from "@/app/admin/actions";

type Step = { id: string; title: string; kind: "logo" | "background" | "hero" | "fields" | "info"; body: React.ReactNode };

const ACTIONS = { logo: uploadLogo, background: saveBackground, hero: uploadHeroImage, fields: saveSettings };

const serialize = (form: HTMLFormElement) =>
  JSON.stringify([...new FormData(form)].map(([k, v]) => [k, typeof v === "string" ? v : `${v.name}:${v.size}`]));

/**
 * Ayarları adım adım gösterir. Bir alan değişince kaydet çubuğu çıkar; kaydetmeden adım değiştirme, menüden çıkma,
 * tarayıcıda geri gitme ve sekmeyi kapatma sorulur.
 */
export function SettingsWizard({ steps, initial }: { steps: Step[]; initial: number }) {
  const router = useRouter();
  const [index, setIndex] = useState(initial);
  const [version, setVersion] = useState(0); // artınca adım kayıtlı değerlerle yeniden kurulur
  const [dirty, setDirtyState] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ error?: string; ok?: string }>({});

  const formRef = useRef<HTMLFormElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const snapshot = useRef<string | null>(null);
  const dirtyRef = useRef(false);
  const next = useRef<(() => void) | null>(null);
  // Tarayıcının geri tuşunu yakalamak için değişiklik varken geçmişe eklenen, aynı adresli kayıt
  const guard = useRef<{ state: unknown; url: string } | null>(null);
  const guardDropped = useRef<(() => void) | null>(null);

  const step = steps[index];

  const setDirty = useCallback((d: boolean) => {
    dirtyRef.current = d;
    setDirtyState(d);
    if (d && !guard.current) {
      guard.current = { state: window.history.state, url: window.location.href };
      window.history.pushState(guard.current.state, "", guard.current.url);
    }
  }, []);

  const ask = useCallback((run: () => void) => {
    next.current = run;
    if (!dialogRef.current?.open) dialogRef.current?.showModal();
  }, []);

  /** Geçmişteki ek kaydı kaldırıp istenen yere gider */
  const proceed = useCallback(async (run: () => void) => {
    if (guard.current) {
      await new Promise<void>((resolve) => {
        guardDropped.current = resolve;
        window.history.back();
      });
    }
    run();
  }, []);

  useEffect(() => {
    snapshot.current = formRef.current ? serialize(formRef.current) : null;
  }, [index, version]);

  useEffect(() => {
    const onUnload = (e: BeforeUnloadEvent) => {
      if (dirtyRef.current) e.preventDefault();
    };
    const onClick = (e: MouseEvent) => {
      if ((!dirtyRef.current && !guard.current) || e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download") || !/^https?:$/.test(a.protocol)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      const go = () => {
        if (a.origin === window.location.origin) router.push(a.pathname + a.search + a.hash);
        else window.location.assign(a.href);
      };
      if (dirtyRef.current) ask(go);
      else void proceed(go);
    };
    const onSubmit = (e: SubmitEvent) => {
      const form = e.target as HTMLFormElement;
      if (!dirtyRef.current || form === formRef.current) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      ask(() => form.requestSubmit());
    };
    const onPop = (e: PopStateEvent) => {
      const g = guard.current;
      if (!g) return;
      e.stopImmediatePropagation(); // Next bu geçişi sayfa değişimi saymasın
      guard.current = null;
      if (guardDropped.current) {
        guardDropped.current();
        guardDropped.current = null;
      } else if (dirtyRef.current) {
        window.history.pushState(g.state, "", g.url);
        guard.current = g;
        ask(() => window.history.back());
      } else {
        window.history.back();
      }
    };
    window.addEventListener("beforeunload", onUnload);
    window.addEventListener("click", onClick, true);
    window.addEventListener("submit", onSubmit, true);
    window.addEventListener("popstate", onPop, true);
    return () => {
      window.removeEventListener("beforeunload", onUnload);
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("submit", onSubmit, true);
      window.removeEventListener("popstate", onPop, true);
    };
  }, [ask, proceed, router]);

  function checkDirty() {
    if (!formRef.current || snapshot.current == null) return;
    const d = serialize(formRef.current) !== snapshot.current;
    if (d) setMsg((m) => (m.ok ? {} : m));
    if (d !== dirtyRef.current) setDirty(d);
  }

  async function save(): Promise<boolean> {
    const form = formRef.current;
    if (!form || step.kind === "info" || saving || !form.reportValidity()) return false;
    const sent = serialize(form);
    setSaving(true);
    setMsg({});
    try {
      const r = await ACTIONS[step.kind](undefined, new FormData(form));
      if (r?.error) {
        setMsg({ error: r.error });
        return false;
      }
      setMsg({ ok: r?.ok ?? "Kaydedildi." });
      if (step.kind === "logo" || step.kind === "hero") {
        setDirty(false);
        setVersion((v) => v + 1); // seçilen dosyayı temizle
      } else {
        snapshot.current = sent;
        setDirty(serialize(form) !== sent); // kayıt sürerken yazılanlar kaybolmasın
      }
      return true;
    } catch {
      setMsg({ error: "Kaydedilemedi. Bağlantınızı kontrol edip yeniden deneyin." });
      return false;
    } finally {
      setSaving(false);
    }
  }

  function discard() {
    setDirty(false);
    setMsg({});
    setVersion((v) => v + 1);
  }

  function goTo(i: number) {
    if (i === index) return;
    const run = () => {
      window.history.replaceState(null, "", `?step=${steps[i].id}`);
      setMsg({});
      setIndex(i);
      window.scrollTo({ top: 0 });
    };
    if (dirtyRef.current) ask(run);
    else void proceed(run);
  }

  async function answer(choice: "save" | "discard" | "stay") {
    const run = next.current;
    next.current = null;
    dialogRef.current?.close();
    if (choice === "stay" || !run) return;
    if (choice === "save" && !(await save())) return;
    if (choice === "discard") discard();
    await proceed(run);
  }

  return (
    <div>
      <nav aria-label="Ayar adımları" className="mb-4">
        <ol className="flex flex-wrap gap-2">
          {steps.map((s, i) => (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => goTo(i)}
                aria-current={i === index ? "step" : undefined}
                className={`cursor-pointer rounded-lg border px-3 py-1.5 text-sm font-medium ${i === index ? "border-ink bg-ink text-white" : "border-ink/15 bg-white text-ink/75 hover:border-ink"}`}
              >
                {i + 1}. {s.title}
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <form
        ref={formRef}
        key={`${step.id}-${version}`}
        onInput={checkDirty}
        onChange={checkDirty}
        onSubmit={(e) => {
          e.preventDefault();
          void save();
        }}
        className="card p-5"
      >
        {step.body}
      </form>

      <div className="sticky bottom-0 z-20 -mx-4 bg-zinc-50/95 px-4 py-3 backdrop-blur md:mx-0 md:px-0">
        {msg.error && <p role="alert" className="mb-2 text-sm text-red-700">{msg.error}</p>}
        {msg.ok && !dirty && <p role="status" className="mb-2 text-sm text-emerald-700">{msg.ok}</p>}
        {(dirty || saving) && (
          <div role="region" aria-label="Kaydedilmemiş değişiklik" className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 p-3">
            <p className="text-sm font-medium">Değişiklik yaptınız. Kaydedilsin mi?</p>
            <div className="flex gap-2">
              <button type="button" onClick={discard} disabled={saving} className="btn btn-outline !px-4 !py-2">Vazgeç</button>
              <button type="button" onClick={() => void save()} disabled={saving} className="btn btn-primary !py-2">{saving ? "Kaydediliyor…" : "Kaydet"}</button>
            </div>
          </div>
        )}
        <div className="flex items-center justify-between gap-3">
          <button type="button" onClick={() => goTo(index - 1)} disabled={index === 0 || saving} className="btn btn-outline !px-4 !py-2.5">← Önceki</button>
          <span className="text-sm text-ink/60">{index + 1} / {steps.length}</span>
          <button type="button" onClick={() => goTo(index + 1)} disabled={index === steps.length - 1 || saving} className="btn btn-outline !px-4 !py-2.5">Sonraki →</button>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby="leave-title"
        className="m-auto w-[calc(100vw-2rem)] max-w-md rounded-2xl bg-white p-5 text-ink shadow-2xl backdrop:bg-black/50"
      >
        <h2 id="leave-title" className="text-lg font-semibold">Değişiklikler kaydedilsin mi?</h2>
        <p className="mt-2 text-sm text-ink/70">&quot;{step.title}&quot; adımında kaydetmediğiniz değişiklikler var.</p>
        <div className="mt-5 flex flex-col gap-2">
          <button type="button" onClick={() => void answer("save")} className="btn btn-primary">Kaydet ve devam et</button>
          <button type="button" onClick={() => void answer("discard")} className="btn btn-outline !text-red-700">Kaydetmeden devam et</button>
          <button type="button" onClick={() => void answer("stay")} className="btn">Bu adımda kal</button>
        </div>
      </dialog>
    </div>
  );
}
