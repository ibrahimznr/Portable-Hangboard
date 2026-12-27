import { cookies } from "next/headers";
import { CookieConsent } from "@/components/cookie-consent";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { cleanGaId, CONSENT_COOKIE, parseConsent } from "@/lib/consent";
import { settings } from "@/lib/store";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const consent = parseConsent((await cookies()).get(CONSENT_COOKIE)?.value);
  return (
    <>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <CookieConsent initial={consent} gaId={cleanGaId(settings().ga_id)} />
    </>
  );
}
