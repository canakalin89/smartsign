# Widget ölçüm regresyonu

## 10 Kasım anma görünümü

`node --test tests/memorial-day.test.mjs tests/memorial-display.test.mjs` yerel
tarih sınırlarını, farklı saat dilimlerini, uykudan dönüşü, zamanlayıcı temizliğini
ve anma gününde normal pano bileşeninin hiç oluşturulmamasını kontrol eder.
`/tests/memorial-preview.html` gerçek `/display` bileşenini yalnızca o sekmede
10 Kasım 09.05 tarihini kullanarak gösterir. Sistem saatini veya okul kayıtlarını
değiştirmez; önizleme sekmesini kapatmak normal tarihe dönüş için yeterlidir.
16:9 ve 4:3 oranlarında görselin/mesajın kırpılmadığını ve sağ tık menüsündeki
ayarlar/tam ekran erişimini kontrol edin. Bu HTML üretim girişine dahil değildir.

## Widget boyutlandırma

`npm run dev -- --host 127.0.0.1 --port 5179 --strictPort` ile geliştirme
sunucusunu başlatın. `/tests/widget-resize.html` sayfasında **Testleri çalıştır**
düğmesini kullanın. Sonuç `PASS: 13/13 senaryo` olmalıdır.

Test 10 gerçek widget bileşenini ve ortak ölçüm hook'unu kullanır; gerçek okul
verisini okumaz, localStorage'a yazmaz. Haberler için yerel örnek RSS yanıtı
kullanılır; dış API gerekmez. Her ölçüde 30 kare bekledikten sonra
24 kare boyunca yazı/simge boyutları ve padding değerlerinin sabitliğini denetler.
Ölçüm probu padding ve border dahil dış kutuyla aynı ölçüyü raporlamalıdır.
Boş/dolu içerik, yatay/dikey düzen, küçülme/büyüme ve kesirli boyutlar kapsanır.
Ders saati simgesinin küçük kutuda küçülmesi ve eski ölçüye dönünce tekrar
büyümesi de ayrıca doğrulanır; ölçek uyumu dondurulmamalıdır.
Sekmeyi test boyunca görünür bırakın. Bu dosyalar üretim girişine dahil değildir.

## Atatürk Köşesi

`/tests/ataturk-layout.html` sayfasında **Testleri çalıştır** düğmesiyle 12 ölçüde
5 içerik (kısa söz, iki uzun söz ve iki bayram mesajı) sınanır: toplam 60 senaryo.
Beklenen sonuç `PASS: 60/60 senaryo`dur. Aynı kartlar üzerindeki metin/görsel
geçişleri, taşma, sıfır yükseklik, fotoğraf-metin çakışması, baş/yüz kadrajı ve
24 kare boyunca metin boyutlarının sabitliği denetlenir. Üretimdeki kart bileşeni
doğrudan kullanılır; tarih ve okul verisi değiştirilmez. Sayfanın sonunda gerçek
günün widget'ı da gösterilir. İçerik düğmeleri elle görsel inceleme içindir.

## Düzeni koruyarak widget ekleme

`node --test tests/widget-placement.test.mjs`: boşluk bulma, dolu/parçalı alan,
yerine koyma, iki yönde bölme, küçük alanı reddetme, çakışma/sınır denetimi,
aynı widget'ı tekrar eklememe, kayıt hatasında geri dönüş ve mevcut yerleşim
motorunun geçerli sonuçları değiştirmemesi kontrol edilir.

`/tests/widget-placement.html` gerçek ekleme panelini, yerleşim önizlemesini,
grid'i ve kayıt/geri alma hook'unu bellek depolamasıyla çalıştırır. Okul verisini
ve localStorage'ı değiştirmez. Dolu panoda **Örnek Modül** veya **Örnek Video**
ekleyin: önizleme/iptal sırasında yazım sayısı değişmemeli. Onaydan sonra yalnızca
seçilen kutu değişmeli; geri alma eski geometriyi ve şablonu aynen getirmeli.
Sağ yarısı boş panoda ekleme doğrudan boşluğa gitmeli. Küçük kutularda bölme
kapalı olmalı. Depolama hatası açıkken başarısız kayıt düzeni değiştirmemeli.

## Duyuru okunurluğu

`node --test tests/announcement-layout.test.mjs` boşluk sınırlarını, küçük kutu
yerleşimini ve uzun metnin kaydırma bitmeden değiştirilmemesini denetler.
`/tests/announcement-layout.html` sayfasında **Testleri çalıştır** ile 12 ölçü ×
6 içerik/geçiş ve uzun kaydın son satırı sınanır (73 senaryo).
Beklenen: `PASS: 73/73 senaryo`.
Metin eksilmemeli, kısa metne dönüşte font yeniden büyümeli, 20 kare boyunca
sabit kalmalı; uzun kayıtlar minimum okunabilir fontta kesilmeden kaymalıdır.
Sayfanın altındaki gerçek widget ile 10 saniyelik döngü, pasif duyurunun
atlanması, boş/dolu liste ve aynı kimlikte içerik güncelleme elle sınanabilir.
Gerçek okul verisi veya localStorage kullanılmaz.

## Doğum günü, nöbetçi, geri sayım, ders saati ve haber

`node --test tests/widget-content.test.mjs` tarih sınırlarını, biten geri sayımın
gün sonuna kadar kalmasını, ders/teneffüs/gün sonu hesaplarını, bozuk saatleri,
liste küçülmesini ve güvenli nöbet gruplamasını sınar (19 kontrol).

`/tests/widget-readability.html` sayfasında **Testleri çalıştır** ile beş gerçek
widget; 12 ölçüde kısa, uzun ve çok uzun içerikle sınanır. Küçültüp yeniden
büyütme, sabit kutuda font kararlılığı, Türkçe harflerin kesilmemesi, yatay taşma,
uzun metnin son satırı, boş ve küçülen listeler, altı ders durumu, RSS boş/hata
durumu ve geri sayımın yenileme sonrası bitiş mesajı dahil **388 kontrol** yapılır.
Okul verisi, localStorage veya dış haber servisi kullanılmaz.

## Grid hareketi kayıt testi

`layout-gesture.test.mjs`, resize ve sürükleme devam ederken ara grid
bildirimlerinin kalıcı kayda gitmediğini; bırakma sonrasındaki aynı bildirimin
ikinci kez yazılmadığını doğrular. Böylece pano düzeni her kullanıcı hareketinde
yalnızca bir kez kaydedilir.

`grid-sizing.test.mjs`, farklı çözünürlüklerde son grid satırının ayrılan alt
güvenlik payıyla birlikte footer sınırından önce bittiğini doğrular.

## Pano sağlığı ve YouTube

`health-status.test.mjs`, hava/haber başarı zamanı, son yedek zamanı ve depolama
kullanım yüzdesini sınar. `youtube.test.mjs`; video, canlı yayın, kısa bağlantı ve
yalnızca oynatma listesi URL'lerinin tanınmasını, geçersiz adreslerin reddini ve
oynatma hata mesajlarını doğrular. Gerçek oynatılabilirlik kontrolü yönetim
panelindeki **Bağlantıyı Test Et** ve **Tümünü Test Et** düğmeleriyle yapılır.

## PWA güncellemesi ve sunucu URL testi

`pwa-update.test.mjs`, yeni sürümün 04.00 öncesinde aynı geceye; 04.00 ve
sonrasında ertesi geceye planlandığını doğrular. `request-url.test.mjs`, hava
durumu fonksiyonlarının eski `url.parse()` yoluna girmeden WHATWG `URL` ile
Türkçe ve bozuk sorgu değerlerini güvenle okuduğunu sınar.

## Header ve kayan yazı

`node --test tests/marquee.test.mjs`, birden fazla kayan yazı satırının tek ve
kesintisiz akışa dönüştürülmesini, hız ayarının güvenli sınırlarını ve animasyon
süresinin metnin ekranda katettiği mesafeye göre hesaplanmasını doğrular.
Header ile footer, 1920×1080 referans ölçüsünden ekran çözünürlüğüne göre aynı
ölçek sistemiyle büyüyüp küçülür.

## Hazır pano şablonları

`layout-templates.test.mjs`, altı amaca yönelik hazır düzenin 24×20 grid içinde
taşmadan ve widget çakışması olmadan kaldığını; haber widget'ının dış servise
bağlı olduğu için varsayılan şablonlara eklenmediğini doğrular. Şablon geometrisi
değiştiğinde eski kayıtlı panonun yanlışlıkla yeni şablon adıyla etiketlenmediği
da kontrol edilir.
