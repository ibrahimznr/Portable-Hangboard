"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { CONSENT_COOKIE, type Consent } from "@/lib/consent";

const OPEN_EVENT = "open-cookie-settings";
// Adresinde sipariş kodu / gizli bağlantı ya da kişisel bilgi bulunan sayfalar hiç ölçülmez
const PRIVATE_PATH = /^\/(checkout|order-status|account)(\/|$)/;

type Gtag = (...args: unknown[]) => void;
type W = Window & { dataLayer?: unknown[]; gtag?: Gtag } & Record<`ga-disable-${string}`, boolean | undefined>;

function loadGoogleAnalytics(w: W, gaId: string): Gtag {
  if (w.gtag) return w.gtag;
  const layer: unknown[] = (w.dataLayer = w.dataLayer || []);
  w.gtag = function () {
    // gtag.js dizi değil "arguments" nesnesi bekler
    // eslint-disable-next-line prefer-rest-params
    layer.push(arguments);
  };
  const sameSite = document.referrer.startsWith(location.origin);
  w.gtag("js", new Date());
  w.gtag("config", gaId, {
    send_page_view: false,
    page_referrer: sameSite ? "" : document.referrer,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`;
  document.head.appendChild(s);
  return w.gtag;
}

function deleteAnalyticsCookies() {
  const host = location.hostname.split(".");
  for (const name of document.cookie.split("; ").map((c) => c.split("=")[0]).filter((n) => /^_ga(_|$)/.test(n))) {
    document.cookie = `${name}=; path=/; max-age=0`;
    for (let i = 0; i < host.length - 1; i++) document.cookie = `${name}=; path=/; max-age=0; domain=.${host.slice(i).join(".")}`;
  }
}

/** Çerez izni: analitik yalnız ziyaretçi kabul ederse yüklenir. Tercih 180 gün saklanır. */
export function CookieConsent({ initial, gaId }: { initial: Consent | null; gaId: string }) {
  const [consent, setConsent] = useState(initial);
  const [open, setOpen] = useState(initial === null);
  const pathname = usePathname();

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, show);
    return () => window.removeEventListener(OPEN_EVENT, show);
  }, []);

  useEffect(() => {
    if (!gaId) return;
    const w = window as unknown as W;
    const off = consent !== "accepted" || PRIVATE_PATH.test(pathname);
    w[`ga-disable-${gaId}`] = off;
    if (off) return;
    const gtag = loadGoogleAnalytics(w, gaId);
    const page_location = location.origin + pathname; // sorgu parametreleri gönderilmez
    gtag("set", { page_location });
    gtag("event", "page_view", { page_location, page_title: document.title });
  }, [consent, gaId, pathname]);

  const choose = (c: Consent) => {
    const secure = location.protocol === "https:" ? "; secure" : "";
    document.cookie = `${CONSENT_COOKIE}=${c}; path=/; max-age=${180 * 24 * 60 * 60}; samesite=lax${secure}`;
    setOpen(false);
    if (c === "declined" && consent === "accepted") {
      deleteAnalyticsCookies();
      location.reload(); // yüklenmiş analitik kodu sayfadan tamamen kalksın
      return;
    }
    setConsent(c);
  };

  if (!open) return null;
  return (
    <section
      aria-label="Cookie consent"
      className="fixed inset-x-3 bottom-3 z-40 mx-auto max-w-2xl rounded-2xl border border-ink/10 bg-white p-4 shadow-2xl sm:bottom-5 sm:p-5 print:hidden"
    >
      <p className="text-sm text-ink/75">
        We use essential cookies to run the store. With your permission we&apos;d also like to use Google Analytics to understand how the site is used.{" "}
        <Link href="/legal/privacy" className="underline underline-offset-2">Privacy policy</Link>
      </p>
      <div className="mt-4 flex gap-2 sm:justify-end">
        <button type="button" onClick={() => choose("declined")} className="btn btn-outline flex-1 !px-5 !py-2.5 sm:flex-none">Decline</button>
        <button type="button" onClick={() => choose("accepted")} className="btn btn-primary flex-1 !px-5 !py-2.5 sm:flex-none">Accept analytics</button>
      </div>
    </section>
  );
}

/** Alt menüdeki bağlantı: ziyaretçi tercihini sonradan değiştirebilir. */
export function CookieSettingsButton({ className }: { className?: string }) {
  return <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))} className={className}>Cookie settings</button>;
}
