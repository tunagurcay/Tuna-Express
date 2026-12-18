> 🌐 **Canlı Site:** [tunagurcay.github.io/Tuna-Express](https://tunagurcay.github.io/Tuna-Express/)
>
> Projeyi kurulum yapmadan doğrudan tarayıcınızda inceleyebilirsiniz: kargo takibi, teklif hesaplama, şube arama ve iletişim formu çalışır durumdadır. Site GitHub Pages ile yayınlanmaktadır.

# TUNA EXPRESS — Uluslararası Kargo ve Lojistik Web Sitesi

Bu proje, **İstanbul Arel Üniversitesi Bilgisayar Programcılığı Programı Web Tasarımı** dersi dönem sonu final projesi kapsamında hazırlanmıştır.

---

## Projenin Amacı ve Kapsamı

**TUNA EXPRESS**, uluslararası kargo ve lojistik hizmetleri sunan kurgusal bir marka için tasarlanmış, çok sayfalı ve mobil uyumlu bir web sitesidir. Projedeki tüm metinler, şube ve ofis adresleri, telefon numaraları, e-posta adresleri ve takip verileri tanıtım amaçlı kurgusal içeriklerdir.

Site, bir kargo firmasının ziyaretçisinden beklenen temel ihtiyaçları tek yerde toplar:

- Kargo takip numarasıyla gönderinin durumunu ve hareket geçmişini adım adım görmek,
- Taşıma modellerini (Ekspres Hava Kargo, Ekonomik Karayolu, Ağır Yük & Konteyner, Kurumsal Depolama) inceleyip tahmini navlun bedelini güncel döviz kurlarıyla hesaplamak ve teklif numarası almak,
- Size en yakın şubeyi aramak ve adresten kargo aldırmak için kurye talebi oluşturmak,
- Adres, telefon, e-posta ve WhatsApp ile firmaya tek tıkla ulaşmak,
- Tüm formlarda anlık doğrulama ve anlaşılır hata / onay mesajları almak,
- Siteyi Türkçe, İngilizce veya Japonca, açık ya da koyu temada kullanmak.

---

## Sayfalar ve Klasör Düzeni

```text
tuna-express/
├── index.html          # Ana sayfa: hero, kargo takip çubuğu, istatistikler, hizmetler, şube bul, kurye çağır
├── hakkimizda.html     # Kurumsal bilgiler, misyon-vizyon ve küresel ağ metrikleri
├── teklif.html         # Taşıma modeli seçimi, döviz kuru çubuğu ve fiyat teklifi hesaplama
├── iletisim.html       # Doğrulamalı iletişim formu, ofis bilgileri ve WhatsApp
├── css/
│   └── style.css       # Tüm sayfa düzeni, Flexbox/Grid yapıları, koyu tema ve media query'ler
├── js/
│   ├── i18n.js         # TR / EN / JA dil sözlüğü (window.TUNA_I18N)
│   ├── fx.js           # Döviz API katmanı: birincil + yedek API, zaman aşımı (window.TunaFx)
│   └── script.js       # Takip, teklif, şube/kurye, form doğrulama, dil/tema, üyelik
├── images/
│   ├── hero-logistics.jpg
│   ├── world-dots.svg
│   ├── flag-tr.png, flag-gb.png, flag-jp.png
│   └── *-preview.png   # README'deki ekran görüntüleri
└── README.md
```

> HTML dosyalarında betik sırası önemlidir: `i18n.js` → `fx.js` → `script.js` (üçü de `defer`).

---

## Kullanılan Teknolojiler ve Özellikler

- **HTML5:** Sayfaların tamamında semantik etiketler (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<aside>`, `<footer>`) ve erişilebilirlik için `aria-label`, `aria-live`, `role="dialog"`, `role="alert"` öznitelikleri kullanıldı.
- **CSS3:** Harici `css/style.css` dosyasında CSS değişkenleri (`:root`), **Flexbox** ve **CSS Grid** ile duyarlı tasarım kuruldu. Renk paleti kömür grisi zemin ve koyu kırmızı vurgudan oluşur; açık ve koyu tema aynı değişkenlerle yönetilir. `1280px`, `1150px`, `1024px` ve `768px` kırılımlarıyla masaüstü, tablet ve mobil ekranlarda yatay taşma olmadan çalışır.
- **JavaScript (Vanilla JS):**
  - **Kargo takip simülasyonu:** Dizi ve nesnelerle tutulan örnek gönderiler (`TNA20261120482`, `TNA20261118776`) sorgulanır; sonuç modal pencerede durum rozeti ve zaman çizelgesi olarak gösterilir. Takip kutusunun altında deneme numaraları yazılıdır.
  - **Döviz kuru (`fetch` API):** Teklif hesaplamada `open.er-api.com` birincil, `frankfurter.app` yedek API olarak kullanılır; TRY, EUR, USD, GBP ve JPY arasında çeviri yapılır. Kur sayfa açılınca bir kez çekilir, sonrasında yalnızca kullanıcı "Döviz Kurunu Güncelle" düğmesine bastığında yenilenir ve yanında son güncelleme saati gösterilir. Bağlantı hatasında kullanıcıya durum mesajı verilir.
  - **Fiyat teklifi:** Hizmet türü ve ağırlığa göre tahmini tutar hesaplanır, her talebe `TKF-YYYYMMDD-XXXX` biçiminde bir teklif numarası verilir. Talep, EmailJS yapılandırıldığında hem firmaya hem müşteriye e-posta olarak gönderilir (aşağıya bakınız).
  - **Şube bul:** Dizide tutulan şubeler arama kutusuna yazdıkça `input` olayıyla filtrelenir (Türkçe karakterlere duyarsız). Adresler Google Haritalar'a, telefonlar `tel:` bağlantısına gider.
  - **Kurye çağır:** Ad, telefon, adres ve tarih alanları doğrulanır, geçmiş tarih engellenir; başarılı talepte `KRY-...` talep numarası gösterilir.
  - **İletişim bağlantıları:** Adresler Google Haritalar'a, telefonlar `tel:`, e-postalar `mailto:` bağlantısına, WhatsApp düğmesi `wa.me` adresine yönlendirir.
  - **Form doğrulama:** İletişim, fiyat teklifi, kurye, giriş ve kayıt formlarında boş alan, geçersiz e-posta, telefon biçimi, adres uzunluğu, tarih, ağırlık ve şifre eşleşme kontrolleri yapılır.
  - **`localStorage` ve tercih kalıcılığı:** Seçilen tema (açık/koyu), dil (`TR` / `EN` / `JA`), para birimi ve demo kullanıcı oturumu tarayıcıda saklanır; sayfa yenilendiğinde veya sayfalar arasında geçildiğinde korunur.

---

## Ekran Görüntüleri

| Masaüstü Görünümü (Ana Sayfa) | Mobil Görünümü (Ana Sayfa) |
| :---: | :---: |
| ![Masaüstü Ekran Görüntüsü](images/desktop-preview.png) | ![Mobil Ekran Görüntüsü](images/mobile-preview.png) |

| Kargo Takip Sonucu | Şube Bul ve Kurye Çağır |
| :---: | :---: |
| ![Kargo takip detayları](images/tracking-preview.png) | ![Şube bul ve kurye çağır](images/branches-preview.png) |

| Fiyat Teklifi ve Teklif Numarası | İletişim ve WhatsApp |
| :---: | :---: |
| ![Fiyat teklifi sonucu](images/quote-preview.png) | ![İletişim sayfası](images/contact-preview.png) |

> Teklif ekran görüntüsündeki "e-posta gönderimi yapılandırılmadı" notu, EmailJS bilgileri girilmeden çalışan demo modunu gösterir.

---

## Ne Yapmak İstedim, Hangi Zorluklarla Karşılaştım, Nasıl Çözdüm?

1. **Sayfalar arası geçişte tema ve dil sıfırlanması:** Çok sayfalı statik bir sitede kullanıcı koyu temayı veya İngilizce/Japonca dilini seçip başka bir sayfaya geçtiğinde sayfanın ilk milisaniyede açık temada yanıp sönmesi (FOUC) sorunuyla karşılaştım. Bunu çözmek için `<head>` bölümüne sayfa boyanmadan önce `localStorage` ve `window.name` üzerinden tercihi okuyan küçük bir ön yükleme kodu ekledim; ayrıca sekmeler arası uyum için `storage` ve `pageshow` olaylarını dinledim.
2. **Döviz API'sinin yanıt vermemesi ve gereksiz istekler:** Teklif hesaplama tek bir dış API'ye bağlı kalsaydı ağ kesintisinde çalışmazdı. Bu nedenle `AbortController` ile 4 saniyelik zaman aşımı tanımladım; birincil API yanıt vermezse otomatik olarak yedek API'ye (`frankfurter.app`) geçilir, ikisi de başarısız olursa kullanıcı uyarılır ve temel EUR fiyatı gösterilir. Döviz kurları günde birkaç kez güncellendiği için kuru saniyede bir yenilemenin anlamı yoktu ve ücretsiz API'lerde istek sınırına takılma riski vardı; bu yüzden kur yalnızca kullanıcı isteyince çekiliyor ve son güncelleme saati gösteriliyor.
3. **Tablet ve ara ekranlarda menü sıkışması:** Masaüstü üst menüsünde sayfa bağlantılarıyla birlikte dil, tema ve hesap butonları da yer aldığı için `769px–1150px` aralığındaki ekranlarda sığma sorunu oluşabiliyordu. `1280px` için daraltılmış masaüstü düzeni, `1150px` altındaysa mobil çekmece menüsüne geçiş ekleyerek tüm ekran boyutlarında düzgün görünüm sağladım.
4. **Dar ekranda yatay taşma:** Takip çubuğundaki başlık ve açıklama metinleri `white-space: nowrap` yüzünden 375 px genişlikte kutudan taşıyordu. Tarayıcı geliştirici araçlarıyla taşan elemanı bulup dar ekranlarda satır kaydırmayı açtım ve bilgi kutusuna `max-width: 100%` verdim; sorunu `overflow-x: hidden` ile gizlemek yerine kaynağında çözdüm.
5. **Büyüyen tek JavaScript dosyası:** Çok dilli sözlük ve döviz kodu eklendikçe `script.js` iki bin satırı aştı. Sözlüğü `i18n.js`, ağ isteği ve yanıt ayrıştırma işini `fx.js` dosyasına ayırdım; böylece DOM'a dokunmayan kod ayrı, test edilebilir ve bakımı kolay hale geldi.

---

## Kurulum ve Çalıştırma

Projeyi yerel ortamda çalıştırmak için herhangi bir derleme aracına gerek yoktur:

1. Depoyu klonlayın veya ZIP olarak indirin.
2. Klasörü VS Code ile açıp **Live Server** eklentisiyle `index.html` dosyasını başlatın.
3. Demo kargo takibi için `TNA20261120482` veya `TNA20261118776` numaralarını deneyebilirsiniz.

---

## Teklif E-postası Kurulumu (EmailJS)

Fiyat teklifi talebinin e-postaya ulaşması için [EmailJS](https://www.emailjs.com/) kullanılır (ücretsiz plan yeterlidir, sunucu gerekmez).

1. EmailJS'te bir **Email Service** bağlayın (örn. Gmail) ve **Service ID** değerini alın.
2. İki şablon oluşturun:
   - **Firma şablonu:** "Kime" alanına kendi e-postanızı yazın. Konu örneği: `Yeni teklif talebi {{quote_no}}`.
   - **Müşteri şablonu:** "Kime" alanına `{{customer_email}}` yazın. Konu örneği: `Teklif numaranız {{quote_no}}`.
   - İki şablonda da kullanılabilen değişkenler: `quote_no`, `customer_name`, `customer_email`, `origin`, `destination`, `service`, `weight`, `price`, `price_eur`, `lang`.
3. `js/script.js` içindeki `EMAIL_CONFIG` nesnesine `publicKey`, `serviceId`, `ownerTemplateId` ve `customerTemplateId` değerlerini yazın.

`EMAIL_CONFIG` boşken site **demo modunda** çalışır: teklif numarası ve fiyat gösterilir, ancak e-posta gönderilmediği kullanıcıya açıkça söylenir. Gönderim başarısız olursa kullanıcıya hata mesajı gösterilir; "talep iletildi" mesajı yalnızca iki e-posta da gittiğinde yazılır. EmailJS'in Public Key değeri tarayıcı için tasarlanmıştır, gizli anahtar değildir; yine de EmailJS panelinden izinli alan adlarını kısıtlamak önerilir.

Kurye talebi ve şube listesi şu an yalnızca tarayıcıda çalışan demo akışlarıdır; talep bir sunucuya gönderilmez.

---

## Kullanılan Kaynaklar ve Etik Bildirimi

- **Yazı Tipleri:** Google Fonts ([Inter](https://fonts.google.com/specimen/Inter) ve [DM Sans](https://fonts.google.com/specimen/DM+Sans))
- **Döviz Verileri:** [ExchangeRate-API (open.er-api.com)](https://open.er-api.com/) ve [Frankfurter API](https://www.frankfurter.app/)
- **E-posta:** [EmailJS](https://www.emailjs.com/) REST API
- **Görseller:** Ana sayfa depo fotoğrafı [Unsplash](https://unsplash.com/) üzerinden, dil bayrağı ikonları [FlagCDN](https://flagcdn.com/) üzerinden temin edilerek `images/` klasörüne yerel olarak kaydedilmiştir. Ekran görüntüleri sitenin kendisinden alınmıştır.
