# PikselPano

Okullar icin gelistirilmis, tarayici uzerinden calisan dijital pano uygulamasi.

PikselPano; duyurulari, slaytlari, ders saatlerini, nobetci ogretmenleri, dogum gunlerini, hava durumunu, belirli gun ve haftalari, YouTube iceriklerini ve geri sayimlari tek ekranda gostermek icin tasarlanmistir. Hedefi, okul koridorlarindaki LCD TV, akilli tahta veya bilgisayar ekranlarini sade ve okunur bir bilgi panosuna donusturmektir.

<p align="center">
  <img src="public/branding/02_PikselPano_Sloganli_Logo.png" alt="PikselPano — Okullar için ücretsiz dijital pano" width="560" />
</p>

## 10 Kasım anma ekranı

Her yıl 10 Kasım boyunca `/display`, Atatürk görseli, “Saygı, özlem ve minnetle
anıyoruz.” mesajı ve ∞ işaretiyle siyah-beyaz tam ekran anma görünümü gösterir.
Diğer widgetlar, videolar, üst bilgi ve kayan yazı bu sırada çalıştırılmaz.
11 Kasım’da kayıtlı pano düzeni değiştirilmeden normal gösterime dönülür.
Tarih, pano bilgisayarının yerel saatine göre belirlenir; saat ve tarih doğru olmalıdır.
Görsel farklı ekran oranlarında kırpılmaz. Ayarlar ve tam ekran için sağ tık menüsü kullanılabilir.
Bu davranış güncel kaynakta bulunur; daha önce indirilmiş okul ağı kurucularına
web güncellemesiyle aktarılmaz, yeni kurulum paketi gerekir.

## Okul Ağı Sürümü (ayrı deneme sürümü)

Mevcut web sürümü kurulumsuz ve tarayıcıda yerel kayıtla çalışmaya devam eder.
Yeni okul ağı sürümü, pano bilgisayarına kurulan HTTPS sunucusuyla aynı ağdaki
başka bilgisayarlardan şifreli düzenleme sağlar. İçerik, medya ve widget düzeni
SQLite'ta kalıcı saklanır; kullanıcı oturumu açıldığında pano kiosk tam ekran başlar.
Ana sayfadaki `/okul-agi` seçeneği Windows/Linux paketlerini ve kurulum bilgisini sunar.

Kurulum, ağ izinleri, veri konumları ve sınırlar: [Okul ağı kılavuzu](lan/KILAVUZ.md).
Adım adım görselli anlatım: [PDF kurulum kılavuzu](public/downloads/pikselpano-okul-agi-kilavuz.pdf).
PDF, Windows ve Linux paketlerinin içinde `KILAVUZ.pdf` olarak da bulunur.
Tam ekran başlangıç, işletim sistemindeki oturum açma koşuluna bağlıdır; gerçek
okul cihazında yeniden başlatma ve bir günlük çalışma testi yapılmalıdır.

Geliştirici paketleme (Node 24+, Python/Pillow, NSIS, dpkg-deb, rpmbuild ve `npm ci` gerekir):

```sh
npm test
npm run lan:package
npm run build
```

`lan:package`, resmi Node 24.22.1 çalışma zamanlarını SHA-256 ile doğrular;
Windows x64 EXE, Pardus/Ubuntu amd64 DEB, Fedora x86_64 RPM ve taşınabilir ZIP/TAR dosyalarını `public/downloads` içine yazar.
Paket sürümü `lan/package.json` içindedir. İzole GitHub Actions `lan-installers.yml`
iş akışı kurucuları üretir; Windows ve Linux kurulum/kaldırmasında veri korumasını test eder.
Windows kurucusu kullanıcı hesabına kurulur ve Yüklü uygulamalar listesine eklenir.
Linux paketi yönetici onayıyla kurulur; uygulama menüsünden ilk açılış yalnızca o
kullanıcının otomatik başlangıcını kaydeder. Kaldırma kullanıcı verilerini silmez.
Windows paketini yerelde üretmek için `npm run lan:package -- --windows-only`
kullanılabilir; `PIKSELPANO_MAKENSIS` ve `PIKSELPANO_BUILD_PYTHON` araç yollarını belirtir.
Windows kurucusu henüz dijital imzalı değildir; okul güvenlik politikasını aşmayın.
Kurulan bilgisayarda ayrıca Node/Python gerekmez. Paketler bulut analiz veya PWA
web güncellemesi çalıştırmaz. Her okulun güvenlik duvarı/oturum açma ayarını otomatik
değiştirmek ve internetten yönetim eklemek bu sürümün kapsamı dışındadır.

22 Ekim 2026 güvenlik güncellemesi: Okul ağı 1.0.1 paketleri Node 24.22.1 içerir.
Eski okul ağı kurulumlarında önce yedek alın, uygulamayı kapatın ve güncel kurucuyu
çalıştırın. Web sitesini yenilemek kurulu Node çalışma zamanını güncellemez.
Excel kütüphanesinin düzeltilmiş 0.20.3 sürümü, üreticinin resmî dağıtımından
`vendor/xlsx-0.20.3.tgz` içine alınmıştır; kilit dosyası paket bütünlüğünü doğrular.

## Logo Paketi

Projede kullanılan logo varyantları [`public/branding`](public/branding/) klasöründe bulunur:

- [Kare ana logo](public/branding/01_PikselPano_Ana_Logo.png)
- [Yatay sloganlı logo](public/branding/02_PikselPano_Sloganli_Logo.png)
- [İkon](public/branding/03_PikselPano_Ikon.png)
- [Tek renk logo](public/branding/04_PikselPano_Tek_Renk_Logo.png)

## Neler Yapar?

- Okul adi, logo, egitim ogretim yili, tarih, saat, hava durumu ve kayan yazi gosterir.
- Duyuru, gorsel, video ve YouTube slaytlari yayinlar.
- Ders saati ve teneffuse kalan sureyi buyuk ve uzaktan okunur bicimde gosterir.
- Nobetci ogretmen listesini ve gorev yerlerini panoya tasir.
- Dogum gunu olan ogrencileri sade bir kutlama widgeti ile gosterir.
- Belirli gunler ve haftalar icin okul panosuna uygun bilgi kartlari sunar.
- Milli bayramlarda Ataturk kosesini o gune uygun gorsel ve mesajla zenginlestirir.
- Geri sayim widgeti ile sinav, etkinlik veya ozel tarihleri takip eder.
- Widgetlari surukle-birak ve yeniden boyutlandirma ile ekrana yerlestirir.
- Hazir yerlesim sablonlari ve yedekleme/geri yukleme destegi sunar.

## Kimler Icin?

PikselPano; okul yoneticileri, ogretmenler ve okulda dijital pano kullanmak isteyen ekipler icindir. Amac, teknik bilgisi olmayan bir kullanicinin da gunluk duyuru ve pano akisini rahatca yonetebilmesidir.

## Ekranlar

- `/` - Tanitim ve giris sayfasi
- `/display` - Tam ekran pano gorunumu
- `/settings` - Genel okul ayarlari
- `/settings/slides` - Slayt ve medya yonetimi
- `/settings/announcements` - Duyuru yonetimi
- `/settings/duty` - Nobetci ogretmen yonetimi
- `/settings/birthdays` - Dogum gunu listesi
- `/settings/lesson-times` - Ders saati ayarlari
- `/settings/youtube` - YouTube listesi
- `/settings/custom-modules` - Ozel modul alanlari
- `/settings/backup` - Yedekleme ve geri yukleme
- `/settings/health` - Pano sagligi ve YouTube kaynak kontrolu
- `/settings/about` - PikselPano hakkinda bilgiler ve surum notlari

## Düzeni koruyarak widget ekleme

Düzenleme modunda **Widget Ekle** düğmesi, uygun boşluğu arar ve diğer kutuları
yerinden oynatmadan yeni widget'ı ekler. Uygun boşluk yoksa bir kutu seçilerek
**Yerine koy**, **Yan yana paylaş** veya **Alt alta paylaş** seçenekleri kullanılır.
Yerleşim önizlemesi onaylanmadan kaydedilmez; **Vazgeç** ve Escape düzeni korur.
Bölme, iki parçanın da en az 4 sütun × 4 satır olmasını gerektirir.
Yerine koyma eski widget'ın içeriğini silmez, yalnızca panodaki kutuyu değiştirir.
**Son değişikliği geri al**, son widget ekleme veya şablon uygulamasından önceki
konumları, ölçüleri ve şablonu geri getirir. Bu tek adımlı kayıt oturum boyunca
tutulur; sonraki taşıma, boyutlandırma veya kaldırma geri alma kaydını kapatır.

Hazır şablonlar kullanım amacına göre yeniden düzenlenmiştir: Günlük Akış,
Duyuru Odaklı, Tören ve Anma, Üç Sütun, Sade Koridor ve Görsel Vitrin.
Üç Sütun düzeni, görsel, video ve YouTube içerikli slaytları geniş orta sütunda gösterir.
Şablon seçicide her düzenin minyatür yerleşim önizlemesi bulunur; kartı seçmek
yalnızca önizlemeyi değiştirir, **Bu Düzeni Uygula** ile onaylandıktan sonra
yerleşim kaydedilir. Uygulama sonrasında önceki düzen geri alınabilir.

## Duyuru okunurluğu

Duyuru yazısı gerçek kullanılabilir alana göre büyür/küçülür. Kısa kutularda
başlık gizlenir; sıra göstergeleri metnin üstünü kapatmaz. Her duyuru geçişinde
yeni metin yeniden ölçülür. Normal gösterim 10 saniyedir; minimum okunabilir
boyutta bile sığmayan uzun kayıtlar yavaşça kayar ve süre son satır okunacak
şekilde uzar. Tek uzun duyuru varsa kaydırma tekrarlanır.

## Veri ve Gizlilik

PikselPano okul icinde kullanilacak sekilde sade tutulmustur.

- Web sürümünde veriler tarayıcının yerel depolama alanında, okul ağı sürümünde pano bilgisayarında tutulur.
- Slayt gorselleri ve yuklenen medyalar yerel veri olarak saklanir.
- Ornek Excel dosyalari bos sablonlardir; gercek ogretmen veya ogrenci verisi icermez.
- Yedek alma ve geri yukleme islemleri kullanicinin kontrolundedir.
- Ozel HTML icerikleri `DOMPurify` ile temizlenerek gosterilir.

## Teknolojiler

- React
- Vite
- Tailwind CSS
- React Grid Layout
- TanStack Query
- Radix UI
- Lucide Icons
- Framer Motion
- XLSX
- Vite PWA

## Kurulum

Node.js ve npm kurulu olmalidir.

```bash
npm install
npm run dev
```

Varsayilan Vite gelistirme adresi:

```text
http://localhost:5173
```

## Boyuta uyumlu bilgi widgetları

Doğum günü, nöbetçi öğretmen, geri sayım, ders saati ve haber widgetları; dar,
yatay, dikey ve büyük kutularda içerik alanını yeniden ölçer. Kısa metinler alanı
dolduracak kadar büyür; uzun metinler okunabilir en küçük boyutta kesilmeden
kaydırılır. Uzun içerik tamamlanmadan sıradaki kayıt gösterilmez. Gizli sekmede
zamanlayıcılar ve kaydırma durur. Biten geri sayımın mesajı etkinlik gününün
sonuna kadar kalır, ertesi gün otomatik çıkar.

## Kesintisiz ekran güncellemeleri

Kurulu PWA yeni sürümü saatlik kontrol eder. Yeni paket bulunduğunda personel
ekranı hemen güncelleyebilir; işlem yapılmazsa bildirim 17 saniye görünür ve pano
otomatik yenilenir. Böylece 7/24 açık ekranlar yeni sürümü beklemeden alır. Vercel
SPA yönlendirmesi sayesinde `/display` ve ayar sayfaları doğrudan açıldığında veya
yenilendiğinde de çalışır.

## Pano sagligi ve YouTube dayanikliligi

`/settings/health` sayfasi; internet, PWA, ekran, yerel depolama, son hava/haber
verisi ve son yedek zamanini tek yerde gosterir. Aktif YouTube widget ve slayt
kaynaklari gercek oynaticiyla topluca test edilebilir. Video, canli yayin ve
yalnizca oynatma listesi iceren YouTube baglantilari desteklenir. Oynatilamayan
bagimsiz video siyah ekran birakmak yerine notr bir bilgi kartina duser ve belirli
araliklarla yeniden denenir; slayt alaninda baska icerik varsa siradakine gecilir.

## Komutlar

```bash
npm run dev
```

Gelistirme sunucusunu baslatir.

```bash
npm run build
```

Uretim derlemesini olusturur.

```bash
npm run preview
```

Uretim derlemesini yerelde onizler.

```bash
npm run lint
```

ESLint kontrolu yapar.

```bash
npm run typecheck
```

JavaScript/TypeScript proje ayarlarina gore tip kontrolu yapar.

## Yayina Alma

Uygulama statik olarak derlenir. Derleme ciktisi `dist/` klasorune olusur.

```bash
npm run build
```

Netlify, Vercel veya statik dosya yayinlayabilen benzer servislerde `dist/` klasoru yayinlanabilir.

## Ornek Excel Sablonlari

Uygulamada iki bos Excel sablonu bulunur:

- `public/ornek-ogrenci-dogum-gunleri.xlsx`
- `public/ornek-ogretmen-nobet.xlsx`

Bu dosyalar sadece sutun basliklari icerir. Kendi okul verilerinizi bu sablonlara gore hazirlayabilirsiniz.

## Gelistirici

Can Akalin

Ingilizce Ogretmeni ve EdTech Gelistirici

- Instagram: `can_akalin`
- E-posta: `destek@pikselpano.com`

## Not

PikselPano, okullarin gunluk duyuru ve bilgilendirme ihtiyaclari icin pratik bir dijital pano aracidir. Amac; kalabalik, karmasik ve teknik bir yayin sistemi yerine ogretmenlerin rahat kullanabilecegi anlasilir bir pano deneyimi sunmaktir.
