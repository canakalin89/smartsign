// Yeni yayınları listenin en üstüne ekleyin. Tarih alanı YYYY-MM-DD biçiminde olmalıdır.
export const CHANGELOG = [
  {
    id: '2026-10-09-excel-template-headers',
    date: '2026-10-09',
    dateLabel: '9 Ekim 2026',
    title: 'Excel örneklerinde Türkçe başlıklar',
    summary: 'Doğum günü ve nöbet örneklerindeki bozuk Türkçe sütun başlıklarını düzelttim.',
    items: [
      'İndirilen örnek dosyaların başlıklarını içe aktarma ekranlarıyla uyumlu hale getirdim.',
      'Daha önce indirilen dosyaların bozuk başlıklarını da tanıyarak tekrar doldurma ihtiyacını kaldırdım.',
    ],
  },
  {
    id: '2026-09-13-current-news-window',
    date: '2026-09-13',
    dateLabel: '13 Eylül 2026',
    title: 'Haberlerde güncellik sınırı',
    summary: 'Haber widgetını yalnızca son yedi gündeki eğitim haberlerini gösterecek şekilde düzenledim.',
    items: [
      'Yedi günden eski RSS haberlerinin panoda yeniden gösterilmesini engelledim.',
      'Tarihi bulunmayan veya geçersiz olan haberleri akıştan çıkardım.',
      'En fazla 12 güncel haber ve 10 dakikalık otomatik yenileme düzenini korudum.',
    ],
  },
  {
    id: '2026-09-13-new-favicon',
    date: '2026-09-13',
    dateLabel: '13 Eylül 2026',
    title: 'Tarayıcı simgesinde yeni logo',
    summary: 'Tarayıcı sekmesindeki eski simgeyi güncel PikselPano logosuyla değiştirdim.',
    items: [
      'Eski alternatif favicon bağlantısını kaldırdım.',
      'Tarayıcı önbelleğine takılmaması için yeni logoyu ayrı bir favicon dosyasıyla yayınladım.',
      'PWA bildirimindeki küçük simgeyi de güncel faviconla eşitledim.',
    ],
  },
  {
    id: '2026-09-13-ataturk-light-artwork',
    date: '2026-09-13',
    dateLabel: '13 Eylül 2026',
    title: 'Atatürk Köşesinde açık renk görünüm',
    summary: 'Atatürk Köşesini okul ekranlarında daha aydınlık ve belirgin görünecek şekilde yeniledim.',
    items: [
      'Yatay ve dikey widgetlar için açık renk arka planlı iki yeni Atatürk görseli hazırladım.',
      'Koyu takım elbisenin ekranda arka plandan daha net ayrılmasını sağladım.',
      'Sözleri, başlığı ve geçiş göstergelerini açık zeminde okunacak koyu tonlara uyarladım.',
    ],
  },
  {
    id: '2026-09-08-fast-pwa-update',
    date: '2026-09-08',
    dateLabel: '8 Eylül 2026',
    title: 'Yeni sürüme hızlı geçiş',
    summary: 'Yeni sürüm bildirimini bekletmeden uygulanacak şekilde sadeleştirdim.',
    items: [
      'Gece 04.00 için planlanan otomatik güncellemeyi kaldırdım.',
      'Yeni sürüm algılandığında bildirimin 17 saniye görünmesini ve ardından uygulamanın otomatik yenilenmesini sağladım.',
      'Güncelleme başarısız olursa hata bilgisini ve manuel yeniden deneme seçeneğini korudum.',
    ],
  },
  {
    id: '2026-09-08-ataturk-responsive-artwork',
    date: '2026-09-08',
    dateLabel: '8 Eylül 2026',
    title: 'Atatürk Köşesi görsel düzeni',
    summary: 'Atatürk Köşesini widgetın yönüne uyum sağlayan yeni görsellerle yeniledim.',
    items: [
      'Yatay ve dikey widgetlar için birbirini tamamlayan iki ayrı Atatürk görseli hazırladım.',
      'Söz alanını görseldeki doğal boşluğa yerleştirerek Atatürk görselinin küçülmesini önledim.',
      'Farklı widget ölçülerinde görsel seçimini ve metin okunabilirliğini otomatik hale getirdim.',
    ],
  },
  {
    id: '2026-09-07-safe-list-imports',
    date: '2026-09-07',
    dateLabel: '7 Eylül 2026',
    title: 'Liste içe aktarmada kayıt güvenliği',
    summary: 'Excel listelerini mevcut okul kayıtlarını koruyacak şekilde daha güvenli hale getirdim.',
    items: [
      'Farklı sınıflara ait doğum günü listelerinin art arda eklenmesini sağladım; önceki öğrenciler artık silinmiyor.',
      'Nöbet listelerinde aynı tarihe ait mevcut öğretmen ve alanları koruyarak yeni kayıtların eklenmesini sağladım.',
      'Doğum günü ve nöbet yüklemelerinde gerçek mükerrer kayıtların yeniden eklenmesini engelledim.',
      'Uygulamadaki destek adresini destek@pikselpano.com olarak güncelledim.',
    ],
  },
  {
    id: '2026-09-04-three-column-template',
    date: '2026-09-04',
    dateLabel: '4 Eylül 2026',
    title: 'Üç sütunlu medya düzeni',
    summary: 'Hazır pano düzenlerine medya ağırlıklı yeni bir seçenek ekledim.',
    items: [
      'Sınav Dönemi şablonunu Üç Sütun düzeniyle değiştirdim.',
      'Görsel, video ve YouTube içerikli slaytları geniş orta sütuna yerleştirdim.',
      'Duyuru, nöbet, doğum günü, ders saati, Atatürk ve belirli günler alanlarını iki yan sütunda dengeledim.',
    ],
  },
  {
    id: '2026-08-30-management-and-content',
    date: '2026-08-30',
    dateLabel: '30 Ağustos 2026',
    title: 'Yönetim ve içerik akışı',
    summary: 'Pano yönetimini günlük okul kullanımında daha anlaşılır ve güvenli hale getirdim.',
    items: [
      'Her güne ayrı ders programı ve isteğe bağlı hafta sonu programı desteği ekledim.',
      'Kayan yazıları aynı anda değil, sırayla gösterecek şekilde yeniledim.',
      'Canlı pano önizlemesini sadeleştirdim ve tam ekran kontrolü ekledim.',
      'Pano Sağlığı ekranına bağlantı, depolama, yedek ve YouTube kaynak kontrolleri ekledim.',
      'PikselPano logo paketini uygulamaya, tarayıcı simgelerine ve proje sayfasına yerleştirdim.',
    ],
  },
  {
    id: '2026-08-29-display-stability',
    date: '2026-08-29',
    dateLabel: '29 Ağustos 2026',
    title: 'Pano görünümü ve widget kararlılığı',
    summary: 'Uzun süre açık kalan ekranlarda daha kararlı ve okunaklı bir pano deneyimi hazırladım.',
    items: [
      'Widget taşıma ve boyutlandırma sırasında oluşan titremeyi giderdim.',
      'Yeni widget eklerken mevcut düzeni koruyan yerleştirme seçenekleri ekledim.',
      'Duyuru, Atatürk, doğum günü, geri sayım, ders saati, haber ve nöbetçi öğretmen widgetlarını farklı ölçülere uyarladım.',
      'Header, hava animasyonları ve kayan footer alanını farklı ekran çözünürlükleri için düzenledim.',
      'Hazır şablonları yeniledim; yedekleme ve geri yükleme akışını güçlendirdim.',
    ],
  },
];

export const LATEST_RELEASE = CHANGELOG[0];
