import {
  Newspaper, Image, Cake, Clock, LayoutGrid, Database, GraduationCap, Settings, Eye,
} from 'lucide-react';

export const FEATURES = [
  {
    icon: Newspaper,
    title: 'Duyuru Yönetimi',
    desc: 'Acil, önemli ve normal duyuruları öncelik sırasıyla panoda yayınlayın. Kısa ve okunabilir mesajlar okul ekranına güvenle çıkar.',
    color: 'from-amber-500/20 to-orange-500/20',
    iconColor: 'text-amber-400',
  },
  {
    icon: Image,
    title: 'Slayt Gösterisi',
    desc: 'Okul etkinliklerinden, başarılarından ve duyurularından fotoğraf ve videoları düzenli slaytlar halinde gösterin.',
    color: 'from-blue-500/20 to-cyan-500/20',
    iconColor: 'text-blue-400',
  },
  {
    icon: Cake,
    title: 'Doğum Günleri',
    desc: 'Öğrenci ve personel doğum günlerini takip edin. Günün doğum günü sahiplerini panoda ayrı bir alanda kutlayın.',
    color: 'from-pink-500/20 to-rose-500/20',
    iconColor: 'text-pink-400',
  },
  {
    icon: Clock,
    title: 'Ders Saati ve Geri Sayım',
    desc: 'Ders başlangıç-bitiş saatlerini, etkinlik geri sayımlarını ve zaman bilgisini panoda okunur biçimde sunun.',
    color: 'from-emerald-500/20 to-teal-500/20',
    iconColor: 'text-emerald-400',
  },
  {
    icon: LayoutGrid,
    title: 'Esnek Pano Düzeni',
    desc: 'Sürükle-bırak arayüzüyle widget alanlarını yerleştirin. Hazır düzenlerden seçim yapın veya kendi düzeninizi saklayın.',
    color: 'from-violet-500/20 to-purple-500/20',
    iconColor: 'text-violet-400',
  },
  {
    icon: Database,
    title: 'Yerel Veri',
    desc: 'Ayarlar ve pano içerikleri cihazda saklanır. Yedek alıp geri yükleyerek kurulumu başka ekrana taşıyabilirsiniz.',
    color: 'from-yellow-500/20 to-amber-500/20',
    iconColor: 'text-yellow-400',
  },
];

export const STEPS = [
  { num: '01', title: 'Okul Bilgileri', desc: 'Okul adını, kayan yazıyı, hava durumu konumunu ve temel ayarları girin.' },
  { num: '02', title: 'İçerik Ekleme', desc: 'Duyuruları, slaytları, nöbetleri ve diğer pano içeriklerini yönetim panelinden düzenleyin.' },
  { num: '03', title: 'Pano Ekranı', desc: 'Pano ekranını akıllı tahta, TV veya bilgisayarda tam ekran açın.' },
];

export const CHECKS = [
  'Ücretsiz ve açık kaynak',
  'Temel kullanımda internet gerektirmez',
  'Veriler yerel cihazda kalır',
  'Yedekleme ve geri yükleme desteği',
  'Farklı ekran ölçülerine uyumlu pano',
  'PWA olarak kurulabilir',
];

export const AUDIENCES = [
  { icon: GraduationCap, title: 'Okul Yönetimi', desc: 'Duyuruları ve etkinlikleri merkezi olarak yönetin, tüm okula aynı ekrandan duyurun.' },
  { icon: Settings, title: 'Öğretmenler', desc: 'Nöbetçi öğretmen bilgileri, ders saatleri ve duyurulara hızlıca ulaşın.' },
  { icon: Eye, title: 'Öğrenciler ve Ziyaretçiler', desc: 'Günlük duyurular, doğum günleri, haberler ve etkinlikleri panodan takip edin.' },
];
