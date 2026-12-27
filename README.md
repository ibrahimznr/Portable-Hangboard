# cruxready

Portable hangboard (tırmanış bloğu) için ABD pazarına yönelik ön sipariş e-ticaret sitesi.
Vitrin İngilizce, yönetim paneli Türkçe.

**Teknoloji:** Next.js 16 (App Router) · Tailwind 4 · SQLite (`node:sqlite`, Node ≥ 22.5) · Stripe Checkout · kendi oturum sistemi (jose + bcrypt)

## Özellikler

- **Vitrin:** ana sayfa (tanıtım, kullanım şekilleri, ön sipariş süreci), ürün sayfası (galeri, seçenek/ahşap türü, teknik özellikler, parti doluluk çubuğu), dayanıklılık testleri, SSS, yasal sayfa yer tutucuları
- **Sepet:** tarayıcıda (localStorage); fiyatlar ödeme anında sunucuda yeniden hesaplanır
- **Ödeme:** misafir ya da üye; isteğe bağlı ödeme sırasında hesap oluşturma; Stripe Checkout (kart, Apple/Google Pay), isteğe bağlı Stripe Tax ile ABD satış vergisi
- **Sipariş kodu:** `HB-XXXXXX`; müşteri yalnız bu kodla `/order-status`'tan durumu ve kargo takip bağlantısını görür (ad, adres ve tutar gösterilmez)
- **Ön sipariş kontenjanı:** ürün başına parti limiti, dolunca "Sold out"
- **Yönetim (`/admin`):** pano (ciro, üretilecek adet), siparişler (filtre, toplu durum, kargo/takip no, iç not, CSV), ürün ekle/düzenle/sil (görsel yükleme, seçenekler, özellikler), testler, SSS, müşteriler, ayarlar (logo – SVG/PNG, marka adı, duyuru, gönderim ülkeleri ve ülkeye göre kargo ücreti)

## Adresler

| Sayfa | Adres (yerel) |
|---|---|
| Mağaza (müşteri tarafı) | http://localhost:3100 |
| **Admin paneli girişi** | **http://localhost:3100/admin/login** |
| Admin paneli | http://localhost:3100/admin (giriş yapılmamışsa giriş sayfasına yönlendirir) |
| Müşteri sipariş takibi | http://localhost:3100/order-status |

Admin paneline yalnız `admin` rolündeki hesaplar girebilir; ilk yöneticiyi aşağıdaki `npm run create-admin` ile oluşturun.
Sitenin menüsünde admin bağlantısı bilerek yoktur. Yönetici hesabıyla giriş yaptıysanız "My account" sayfasında "Admin panel" düğmesi çıkar.

## Kurulum

```powershell
cd D:\hangboard-store
npm install
Copy-Item .env.example .env.local   # SESSION_SECRET'i doldurun
npm run dev                          # http://localhost:3100
```
İlk yönetici (site bir kez açıldıktan sonra):
```powershell
$env:ADMIN_EMAIL = "..."; $env:ADMIN_PASSWORD = "..."   # en az 12 karakter
npm run create-admin
Remove-Item env:ADMIN_PASSWORD
```
Stripe anahtarı yokken geliştirme modunda başarı sayfasında "Simulate successful payment" düğmesi çıkar (üretimde yok).

## Stripe

1. `.env.local`: `STRIPE_SECRET_KEY=sk_test_...`
2. Webhook (yerelde): `stripe listen --forward-to localhost:3100/api/stripe/webhook` → verdiği `whsec_...` değerini `STRIPE_WEBHOOK_SECRET`'e yazın.
   Canlıda Stripe panelinde `https://<alan-adı>/api/stripe/webhook` için `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.expired`, `charge.refunded` olaylarını ekleyin.
3. Satış vergisi: Stripe Tax'ı panelde açıp `STRIPE_AUTOMATIC_TAX=true`.
4. Test kartı: `4242 4242 4242 4242`.

## Yayına alma

SQLite dosyası ve yüklenen görseller `DATA_DIR` klasöründe durur; bu yüzden **kalıcı diski olan** bir sunucu gerekir
(VPS, Railway/Render + volume, Fly.io + volume). Vercel gibi sunucusuz ortamlarda dosya sistemi kalıcı değildir.
`npm run build && npm start` (port 3100), önüne HTTPS'li bir ters vekil. `DATA_DIR` klasörünü düzenli yedekleyin.

## Yayından önce yapılacaklar

- Ürün fotoğrafları (şu an SVG yer tutucular), `[TBD]` teknik değerler, fiyat
- Yasal sayfalar (`/legal/*`) — avukatın yazması gereken metinler için yer tutucu var
- SSS'deki `[CONFIRM BEFORE LAUNCH]` (gümrük/vergi: DDP mi DDU mu?)
- Dayanıklılık testleri taslak gelir: yalnız gerçek ölçümleri girip yayınlayın
- Sipariş e-postaları henüz yok (Stripe makbuz e-postasını panelden açabilirsiniz)
