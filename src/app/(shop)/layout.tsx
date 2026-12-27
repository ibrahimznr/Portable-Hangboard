import { cookies } from "next/headers";
import { CookieConsent } from "@/components/cookie-consent";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { cleanGaId, CONSENT_COOKIE, parseConsent } from "@/lib/consent";
import { settings } from "@/lib/store";
import { cleanHex, DEFAULT_BG, themeVars } from "@/lib/theme";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const consent = parseConsent((await cookies()).get(CONSENT_COOKIE)?.value);
  const s = settings();
  // Yalnız doğrulanmış #rrggbb değerlerinden üretilir
  const vars = Object.entries(themeVars(cleanHex(s.bg_color) ?? DEFAULT_BG)).map(([k, v]) => `${k}:${v}`).join(";");
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `:root{${vars}}` }} />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <CookieConsent initial={consent} gaId={cleanGaId(s.ga_id)} />
    </>
  );
}
