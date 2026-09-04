// Yeni yayınları listenin en üstüne ekleyin. Tarih alanı YYYY-MM-DD biçiminde olmalıdır.
export const CHANGELOG = [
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
