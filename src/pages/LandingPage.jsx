import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Cake,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock,
  CloudSun,
  Flag,
  Images,
  LayoutGrid,
  Mail,
  Megaphone,
  Monitor,
  Newspaper,
  ScrollText,
  Settings,
  ShieldCheck,
  Timer,
  UserCheck,
  WifiOff,
  Youtube,
} from 'lucide-react';

const FEATURES = [
  {
    icon: Megaphone,
    title: 'İçerikleri Yönetin',
    desc: 'Duyuruları yazın, fotoğraf ve videoları ekleyin; nöbetçi öğretmen ve doğum günü listelerini Excel’den aktarın.',
  },
  {
    icon: LayoutGrid,
    title: 'Pano Düzenini Özelleştirin',
    desc: 'Bölümleri taşıyın, boyutlandırın veya hazır düzenlerden birini seçin. Ekranınıza uygun, uzaktan okunabilen bir pano oluşturun.',
  },
  {
    icon: Clock,
    title: 'Günlük Bilgileri Gösterin',
    desc: 'Ders ve teneffüs sayaçları, tarih, saat, hava durumu ve güncel içerikler pano açık kaldığı sürece yenilenir.',
  },
];

const WIDGET_CHIPS = [
  { icon: Megaphone, label: 'Duyurular' },
  { icon: Images, label: 'Slayt Alanı' },
  { icon: Clock, label: 'Ders ve Teneffüs' },
  { icon: UserCheck, label: 'Nöbetçi Öğretmen' },
  { icon: Cake, label: 'Doğum Günleri' },
  { icon: Timer, label: 'Geri Sayım' },
  { icon: Newspaper, label: 'Haberler' },
  { icon: Youtube, label: 'YouTube' },
  { icon: CalendarDays, label: 'Belirli Günler ve Haftalar' },
  { icon: CloudSun, label: 'Hava Durumu' },
  { icon: ScrollText, label: 'Kayan Yazı' },
  { icon: Flag, label: 'Atatürk Köşesi' },
];

const WHY_ITEMS = [
  {
    icon: Monitor,
    title: 'Web Sürümü Kurulum Gerektirmez',
    desc: 'Web sürümünü TV’ye bağlı bilgisayarda veya akıllı tahtada Chromium tabanlı bir tarayıcıyla açmanız yeterlidir.',
  },
  {
    icon: WifiOff,
    title: 'Çevrimdışı Çalışabilir',
    desc: 'Bağlantı kesildiğinde kayıtlı pano içerikleri ekranda kalır. Çevrimiçi kaynaklar internet geri geldiğinde yenilenir.',
  },
  {
    icon: ShieldCheck,
    title: 'Veriler Cihazınızda Saklanır',
    desc: 'Web sürümünde veriler tarayıcıda, okul ağı sürümünde pano bilgisayarında tutulur. Pano içeriği bulut sunucusuna gönderilmez.',
  },
];

const CHECKS = [
  'Ücretsizdir',
  'Web sürümü kurulum ve üyelik gerektirmez',
  'Veriler cihazınızda saklanır',
  'Yedeklenebilir ve taşınabilir',
];

const STEPS = [
  ['01', 'Okul Bilgilerini Tanımlayın', 'Okul adını, logoyu, hava durumu konumunu ve kayan yazıları girin.'],
  ['02', 'İçeriği ve Düzeni Hazırlayın', 'Duyuruları, slaytları, ders saatlerini ve diğer pano bölümlerini düzenleyin.'],
  ['03', 'Panoyu Tam Ekranda Açın', 'TV’ye bağlı bilgisayarda veya akıllı tahtada pano ekranını tam ekran bırakın.'],
];

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#0d1626] text-white">
      <div className="fixed inset-0 pointer-events-none bg-[linear-gradient(180deg,#152238_0%,#0d1626_48%,#0a1020_100%)]" />
      <div
        className="fixed inset-0 pointer-events-none opacity-[0.04]"
        style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.16) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
        }}
      />

      <nav className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-3"
          aria-label="PikselPano ana sayfa"
        >
          <img
            src="/branding/03_PikselPano_Ikon.png"
            alt=""
            aria-hidden="true"
            className="h-10 w-10 rounded-lg bg-white object-contain p-1"
          />
          <span className="text-xl font-black">PikselPano</span>
        </button>
        <button
          onClick={() => navigate('/display')}
          className="inline-flex flex-shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-white/15 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-white/10"
        >
          Uygulamaya Git
          <ChevronRight className="h-4 w-4" />
        </button>
      </nav>

      <main className="relative z-10">
        <section className="mx-auto grid min-h-[calc(100vh-80px)] max-w-6xl grid-cols-1 gap-12 px-5 pb-14 pt-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
            >
              <div className="mb-5 inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/8 px-3 py-1.5 text-sm font-medium text-slate-200">
                <ShieldCheck className="h-4 w-4 text-emerald-300" />
                Ücretsiz · Web sürümü kurulumsuz
              </div>
              <h1 className="text-balance text-5xl font-black leading-none text-white sm:text-6xl lg:text-7xl">
                Okul ekranları için dijital pano
              </h1>
              <p className="mt-5 text-2xl font-bold leading-tight text-slate-100 sm:text-3xl">
                Duyuru, ders saati, nöbetçi öğretmen, slayt ve daha fazlası tek ekranda.
              </p>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-300">
                PikselPano, okul koridorlarındaki TV&rsquo;leri ve akıllı tahtaları
                düzenli ve güncel bir bilgi panosuna dönüştürür. Tarayıcı üzerinden
                çalışır. Web sürümü kurulumsuzdur; okul ağı sürümü başka bilgisayardan düzenleme sağlar.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  onClick={() => navigate('/display')}
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-white px-5 py-3.5 text-base font-black text-[#0d1626] transition-colors hover:bg-sky-50"
                >
                  <Monitor className="h-5 w-5" />
                  Uygulamaya Git
                  <ChevronRight className="h-5 w-5" />
                </button>
                <button
                  onClick={() => navigate('/settings')}
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-white/15 px-5 py-3.5 text-base font-black text-white transition-colors hover:bg-white/10"
                >
                  <Settings className="h-5 w-5" />
                  Ayarları Yönet
                </button>
              </div>
              <div className="mt-8 grid max-w-xl grid-cols-1 gap-3 sm:grid-cols-2">
                {CHECKS.map(check => (
                  <div key={check} className="flex items-center gap-2 text-sm font-medium text-slate-300">
                    <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-emerald-300" />
                    <span>{check}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          <div className="relative min-h-0 lg:min-h-[520px]">
            <div className="relative w-full overflow-hidden rounded-lg border border-white/15 bg-white shadow-2xl shadow-black/40 lg:absolute lg:right-0 lg:top-0 lg:w-[95%]">
              <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2">
                <span className="text-xs font-black uppercase text-slate-600">Pano Görünümü</span>
                <span className="text-xs font-medium text-slate-400">Tam Ekran</span>
              </div>
              <img
                src="/landing-pano-screen.png"
                alt="PikselPano okul panosu ekranı örneği"
                className="block aspect-[16/9] w-full object-cover object-top"
              />
            </div>

            <div className="absolute left-0 top-[300px] hidden w-[64%] overflow-hidden rounded-lg border border-white/15 bg-white shadow-2xl shadow-black/45 lg:block">
              <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2">
                <span className="text-xs font-black uppercase text-slate-600">Yönetim Paneli</span>
                <span className="text-xs font-medium text-slate-400">Genel Ayarlar</span>
              </div>
              <img
                src="/landing-settings-screen.png"
                alt="PikselPano genel ayarlar ekranı"
                className="block aspect-[16/9] w-full object-cover object-top"
              />
            </div>

            <div className="absolute bottom-0 right-4 hidden w-[56%] overflow-hidden rounded-lg border border-white/15 bg-white shadow-2xl shadow-black/45 lg:block">
              <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2">
                <span className="text-xs font-black uppercase text-slate-600">Slayt Yönetimi</span>
                <span className="text-xs font-medium text-slate-400">Görsel ve Video</span>
              </div>
              <img
                src="/landing-slides-screen.png"
                alt="PikselPano slayt ayarları ekranı"
                className="block aspect-[16/9] w-full object-cover object-top"
              />
            </div>
          </div>
        </section>

        <section id="surumler" className="mx-auto max-w-6xl px-5 pb-16">
          <h2 className="text-3xl font-black text-white">Okulunuz için uygun sürümü seçin</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-white/15 bg-[#111c2f] p-6"><h3 className="text-2xl font-bold">Web Sürümü</h3><p className="mt-3 leading-relaxed text-slate-300">Kurulum yapmadan kullanın. İçerikler o tarayıcıda saklanır; başka bilgisayara yedek dosyasıyla taşınır.</p><button onClick={() => navigate('/display')} className="mt-5 rounded-lg bg-white px-5 py-3 font-bold text-[#0d1626]">Web Panosunu Aç</button></div>
            <div className="rounded-lg border border-sky-300/40 bg-[#111c2f] p-6"><p className="mb-2 text-xs font-bold text-sky-300">WINDOWS VE LINUX · DENEME SÜRÜMÜ</p><h3 className="text-2xl font-bold">Okul Ağı Sürümü</h3><p className="mt-3 leading-relaxed text-slate-300">Pano bilgisayarına kurun. Aynı okul ağındaki bilgisayarlardan düzenleyin; kullanıcı oturumu açılınca pano tam ekran başlasın.</p><button onClick={() => navigate('/okul-agi')} className="mt-5 rounded-lg border border-sky-300 px-5 py-3 font-bold text-sky-200">Okul Ağı Sürümünü İncele</button><a href="/downloads/pikselpano-okul-agi-kilavuz.pdf" download className="mt-4 block w-fit text-sm text-sky-200 underline underline-offset-4">Görselli PDF Kılavuzunu İndir</a></div>
          </div>
        </section>

        <section id="ozellikler" className="border-y border-white/8 bg-white/[0.03] px-5 py-16">
          <div className="mx-auto max-w-6xl">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-black text-white">PikselPano Nedir?</h2>
              <p className="mt-3 text-lg leading-relaxed text-slate-300">
                PikselPano, okulda kullanılan TV ve ekranlarda duyuru, görsel ve günlük
                okul bilgilerinin yayınlanmasını sağlayan ücretsiz bir dijital pano uygulamasıdır.
              </p>
            </div>
            <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
              {FEATURES.map(item => (
                <div key={item.title} className="rounded-lg border border-white/10 bg-[#111c2f] p-6">
                  <item.icon className="h-8 w-8 text-sky-300" />
                  <h3 className="mt-5 text-xl font-bold text-white">{item.title}</h3>
                  <p className="mt-3 leading-relaxed text-slate-300">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-16">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-black text-white">PikselPano ile Neler Yapabilirsiniz?</h2>
            <p className="mt-3 text-lg leading-relaxed text-slate-300">
              Okulunuzun ihtiyaç duyduğu bölümleri seçin, boyutlandırın ve panoda istediğiniz yere yerleştirin.
            </p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            {WIDGET_CHIPS.map(item => (
              <span
                key={item.label}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 text-sm font-medium text-slate-200"
              >
                <item.icon className="h-4 w-4 text-emerald-300" />
                {item.label}
              </span>
            ))}
          </div>
        </section>

        <section className="border-y border-white/8 bg-white/[0.03] px-5 py-16">
          <div className="mx-auto max-w-6xl">
            <div className="mb-10 max-w-2xl">
              <h2 className="text-3xl font-black text-white">Nasıl Kullanılır?</h2>
              <p className="mt-3 text-lg leading-relaxed text-slate-300">
                İlk hazırlığın ardından yalnızca değişen içerikleri güncellemeniz yeterlidir.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {STEPS.map(([num, title, desc]) => (
                <div key={num} className="rounded-lg border border-white/10 bg-[#111c2f] p-6">
                  <p className="font-mono text-sm font-black text-sky-300">{num}</p>
                  <h3 className="mt-4 text-xl font-bold text-white">{title}</h3>
                  <p className="mt-3 leading-relaxed text-slate-300">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-16">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-black text-white">Neden PikselPano?</h2>
            <p className="mt-3 text-lg leading-relaxed text-slate-300">
              Ek bir yayın sistemi kurmadan okulunuzdaki mevcut bilgisayar ve ekranları kullanabilirsiniz.
            </p>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
            {WHY_ITEMS.map(item => (
              <div key={item.title} className="rounded-lg border border-white/10 bg-white/[0.04] p-6">
                <item.icon className="h-8 w-8 text-indigo-300" />
                <h3 className="mt-5 text-xl font-bold text-white">{item.title}</h3>
                <p className="mt-3 leading-relaxed text-slate-300">{item.desc}</p>
              </div>
            ))}
          </div>
          <p className="mt-5 text-sm text-slate-400">
            Çevrimdışı kullanımda hava durumu, haber ve YouTube gibi internet gerektiren içerikler yeni veri alamaz.
          </p>
        </section>

        <section className="px-5 pb-16">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 rounded-lg border border-white/10 bg-white/[0.04] p-8 md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <h2 className="text-3xl font-black text-white">PikselPano&rsquo;yu Kullanmaya Başlayın</h2>
              <p className="mt-3 text-slate-300">
                Örnek içerikleri okulunuza göre düzenleyin ve pano ekranını tam ekranda kullanın.
              </p>
            </div>
            <button
              onClick={() => navigate('/display')}
              className="inline-flex items-center justify-center gap-3 rounded-lg bg-white px-6 py-4 text-lg font-black text-[#0d1626] transition-colors hover:bg-sky-50"
            >
              <Monitor className="h-5 w-5" />
              Uygulamaya Git
            </button>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-white/8 px-5 py-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 text-sm text-slate-400 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <img
                src="/branding/03_PikselPano_Ikon.png"
                alt=""
                aria-hidden="true"
                className="h-8 w-8 rounded-lg bg-white object-contain p-1"
              />
              <span className="font-black text-white">PikselPano</span>
            </div>
            <p className="mt-3">Okullar için ücretsiz dijital pano uygulaması</p>
          </div>
          <div className="text-left md:text-right">
            <p>
              <span className="font-bold text-white">Can Akalın</span> tarafından geliştirildi.
            </p>
            <div className="mt-2 flex flex-wrap gap-3 md:justify-end">
              <a className="font-medium text-sky-300 hover:text-sky-200" href="https://instagram.com/can_akalin" target="_blank" rel="noreferrer">
                Instagram: can_akalin
              </a>
              <a className="inline-flex items-center gap-1 font-medium text-sky-300 hover:text-sky-200" href="mailto:destek@pikselpano.com">
                <Mail className="h-4 w-4" />
                destek@pikselpano.com
              </a>
              <button
                onClick={() => navigate('/gizlilik')}
                className="font-medium text-sky-300 hover:text-sky-200"
              >
                Gizlilik
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
