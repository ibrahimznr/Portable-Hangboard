import { PageTitle } from "@/components/admin-ui";
import { BackgroundPicker } from "@/components/background-picker";
import { HeroUploader } from "@/components/hero-uploader";
import { LogoUploader } from "@/components/logo-uploader";
import { SettingsWizard } from "@/components/settings-wizard";
import { parseHeroImage } from "@/lib/hero-image";
import { aboutText, settings } from "@/lib/store";
import { stripeEnabled } from "@/lib/stripe";
import { cleanHex, DEFAULT_BG } from "@/lib/theme";

export const metadata = { title: "Ayarlar" };

export default async function SettingsPage({ searchParams }: PageProps<"/admin/settings">) {
  const s = settings();
  const bg = cleanHex(s.bg_color) ?? DEFAULT_BG;
  const heroSrc = parseHeroImage(s.hero_image)?.src;
  const usd = (c: string) => (c ? (Number(c) / 100).toFixed(2) : "");
  const steps: React.ComponentProps<typeof SettingsWizard>["steps"] = [
    { id: "logo", title: "Logo", kind: "logo", body: <LogoUploader name={s.store_name} src={s.logo} /> },
    {
      id: "renk", title: "Arka plan", kind: "background",
      body: <BackgroundPicker saved={bg} name={s.store_name} logo={s.logo} title={s.hero_title} image={heroSrc ?? "/images/hero-block.webp"} />,
    },
    { id: "gorsel", title: "Giriş görseli", kind: "hero", body: <HeroUploader src={heroSrc} background={bg} /> },
    {
      id: "metinler", title: "Metinler", kind: "fields",
      body: (
        <div className="space-y-4">
        <h2 className="font-semibold">Ana sayfa metinleri</h2>
        <label className="block"><span className="label">Ana sayfa başlığı</span><input name="hero_title" defaultValue={s.hero_title} className="input" /></label>
        <label className="block"><span className="label">Ana sayfa alt metni</span><textarea name="hero_subtitle" rows={3} defaultValue={s.hero_subtitle} className="input" /></label>
        <label className="block"><span className="label">&quot;About&quot; bölümü metni (boş = varsayılan metin)</span><textarea name="about_text" rows={6} maxLength={2000} defaultValue={aboutText(s)} className="input" /></label>
        <fieldset className="space-y-3 rounded-xl border border-ink/10 p-4">
          <legend className="px-1 text-sm font-semibold">Üst siyah çubuk (boş bırakılan gizlenir)</legend>
          <label className="block"><span className="label">Kargo bilgisi</span><input name="topbar_shipping" defaultValue={s.topbar_shipping} maxLength={60} className="input" /></label>
          <label className="block"><span className="label">İade garantisi</span><input name="topbar_guarantee" defaultValue={s.topbar_guarantee} maxLength={60} className="input" /></label>
          <label className="block"><span className="label">Yardım e-postası</span><input name="topbar_email" type="email" defaultValue={s.topbar_email} className="input" /></label>
          <p className="text-xs text-ink/50">Bu metinler yalnız bilgi verir; kargo ücreti &quot;Mağaza ve kargo&quot; adımından hesaplanır.</p>
        </fieldset>
        <label className="block"><span className="label">Çubuğun altındaki duyuru şeridi (boş = gizli)</span><input name="announcement" defaultValue={s.announcement} className="input" /></label>
        </div>
      ),
    },
    {
      id: "magaza", title: "Mağaza ve kargo", kind: "fields",
      body: (
        <div className="space-y-4">
        <h2 className="font-semibold">Mağaza ve kargo</h2>
        <label className="block"><span className="label">Mağaza / marka adı</span><input required name="store_name" defaultValue={s.store_name} className="input" /></label>
        <label className="block"><span className="label">İletişim e-postası</span><input name="contact_email" type="email" defaultValue={s.contact_email} className="input" /></label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block"><span className="label">Sabit kargo ücreti (USD)</span><input name="shipping_flat_cents" inputMode="decimal" defaultValue={usd(s.shipping_flat_cents)} className="input" /></label>
          <label className="block"><span className="label">Ücretsiz kargo alt sınırı (USD, boş = yok)</span><input name="free_shipping_over_cents" inputMode="decimal" defaultValue={usd(s.free_shipping_over_cents)} className="input" /></label>
        </div>
        <div>
          <label className="block"><span className="label">Google Analytics ölçüm kimliği (ops.)</span><input name="ga_id" defaultValue={s.ga_id} placeholder="G-XXXXXXXXXX" pattern="\s*[Gg]-[A-Za-z0-9]{4,20}\s*" title="G- ile başlayan ölçüm kimliği" className="input" /></label>
          <p className="mt-1 text-xs text-ink/50">Boşsa analitik çalışmaz. Doluysa yalnız çerez mesajını kabul eden ziyaretçilerde yüklenir. Çift sayımı önlemek için Analytics&apos;te &quot;Gelişmiş ölçüm › tarayıcı geçmişi etkinliklerine dayalı sayfa değişiklikleri&quot; seçeneğini kapatın.</p>
        </div>
        </div>
      ),
    },
    {
      id: "fatura", title: "Fatura", kind: "fields",
      body: (
        <div className="space-y-4">
          <h2 className="font-semibold">Fatura bilgileri</h2>
          <p className="text-xs text-ink/55">Yeni kesilen faturalarda görünür; daha önce kesilenler değişmez.</p>
          <label className="block"><span className="label">Şirket unvanı (boş = mağaza adı)</span><input name="invoice_seller_name" defaultValue={s.invoice_seller_name} className="input" /></label>
          <label className="block"><span className="label">Şirket adresi</span><textarea name="invoice_address" rows={3} defaultValue={s.invoice_address} className="input" /></label>
          <label className="block"><span className="label">Vergi no / EIN (ops.)</span><input name="invoice_tax_id" defaultValue={s.invoice_tax_id} className="input" /></label>
        </div>
      ),
    },
    {
      id: "odeme", title: "Ödeme", kind: "info",
      body: (
        <div className="text-sm">
        <h2 className="font-semibold">Ödeme</h2>
        <p className="mt-2">
          Stripe: {stripeEnabled() ? <b className="text-emerald-700">bağlı{process.env.STRIPE_SECRET_KEY?.startsWith("sk_test") ? " (test modu)" : " (CANLI)"}</b> : <b className="text-red-700">yapılandırılmamış</b>}
          {" · "}Webhook: {process.env.STRIPE_WEBHOOK_SECRET ? "var" : <b className="text-red-700">yok</b>}
          {" · "}Satış vergisi: {process.env.STRIPE_AUTOMATIC_TAX === "true" ? "Stripe Tax açık" : "kapalı"}
        </p>
        <p className="mt-1 text-ink/55">Anahtarlar sunucudaki .env.local dosyasından okunur, buradan değiştirilemez.</p>
        </div>
      ),
    },
  ];
  const wanted = (await searchParams).step;
  return (
    <div className="max-w-2xl">
      <PageTitle>Ayarlar</PageTitle>
      <SettingsWizard steps={steps} initial={Math.max(0, steps.findIndex((x) => x.id === wanted))} />
    </div>
  );
}
