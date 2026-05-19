import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Cake,
  CheckCircle2,
  ChevronRight,
  Clock,
  DatabaseBackup,
  Download,
  Eye,
  Images,
  LayoutGrid,
  Mail,
  Megaphone,
  Monitor,
  Settings,
  ShieldCheck,
  Smartphone,
  UserCheck,
} from 'lucide-react';

const FEATURE_GROUPS = [
  {
    icon: Monitor,
    title: 'Pano ekranı',
    desc: 'Ders saati, duyurular, slaytlar, hava durumu ve özel günler tek ekranda dengeli görünür.',
  },
  {
    icon: Settings,
    title: 'İçerik yönetimi',
    desc: 'Okul bilgileri, slaytlar, YouTube içerikleri, duyurular ve yedekleme aynı panelden yönetilir.',
  },
  {
    icon: LayoutGrid,
    title: 'Esnek yerleşim',
    desc: 'Widgetlar sürüklenir, boyutlandırılır ve hazır şablonlarla farklı ekranlara uyarlanır.',
  },
];

const WIDGETS = [
  { icon: Megaphone, label: 'Duyurular' },
  { icon: Images, label: 'Slayt Alanı' },
  { icon: Clock, label: 'Ders Saati' },
  { icon: UserCheck, label: 'Nöbetçi Öğretmen' },
  { icon: Cake, label: 'Doğum Günleri' },
  { icon: DatabaseBackup, label: 'Yedekleme' },
];

const INSTALL_ITEMS = [
  {
    icon: Smartphone,
    title: 'Telefon ve tablet',
    desc: 'Safari veya Chrome üzerinden ana ekrana eklenerek uygulama gibi açılır.',
  },
  {
    icon: Monitor,
    title: 'Bilgisayar ve TV',
    desc: 'Tarayıcıda tam ekran açılır; okul ekranı, akıllı tahta veya mini PC ile kullanılabilir.',
  },
  {
    icon: Download,
    title: 'Yerel kullanım',
    desc: 'Temel veriler cihazda saklanır; yedek alınıp başka ekrana taşınabilir.',
  },
];

const CHECKS = [
  'Okul ekranına uygun okunur düzen',
  'Veriler cihazda saklanır',
  'Yedekleme ve geri yükleme desteği',
  'Excel ile hızlı aktarım',
];

const TRUST_ITEMS = [
  {
    icon: ShieldCheck,
    title: 'Okul verileri kontrolünüzde',
    desc: 'Pano içerikleri ve ayarlar yerel cihazda tutulur. Yedek alıp geri yükleyebilir, örnek Excel şablonlarını boş ve güvenli şekilde kullanabilirsiniz.',
  },
  {
    icon: Eye,
    title: 'Uzaktan okunur ekran',
    desc: 'Widgetlar okul koridoru, akıllı tahta ve TV ekranları için büyük, sade ve okunabilir olacak şekilde düzenlenir.',
  },
  {
    icon: Settings,
    title: 'Öğretmen dostu yönetim',
    desc: 'Duyuru, nöbet, slayt, doğum günü ve ders saatleri karmaşık ayarlarla uğraşmadan yönetilebilir.',
  },
];

const TECH_ITEMS = [
  'React ile geliştirilen modern web arayüzü',
  'Vite ile hızlı çalışan uygulama yapısı',
  'Tailwind CSS ile sade ve okunur tasarım',
  'JavaScript ve TypeScript araçlarıyla bakım yapılabilir kod',
  'PWA desteğiyle uygulama gibi kurulabilir kullanım',
  'Excel aktarımı için XLSX desteği',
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
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-[#0d1626]">
            <Monitor className="h-5 w-5" />
          </span>
          <span className="text-xl font-black">PikselPano</span>
        </button>
        <button
          onClick={() => navigate('/display')}
          className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-white/10"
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
              <div className="mb-5 inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/8 px-3 py-1.5 text-sm font-bold text-slate-200">
                <ShieldCheck className="h-4 w-4 text-emerald-300" />
                Okullar ve öğretmenler için güvenilir pano sistemi
              </div>
              <h1 className="text-5xl font-black leading-none text-white sm:text-6xl lg:text-7xl">
                PikselPano
              </h1>
              <p className="mt-5 text-2xl font-black leading-tight text-slate-100 sm:text-3xl">
                Okul ekranınızı güvenle, okunur ve düzenli tutar.
              </p>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-300">
                PikselPano; duyurular, slaytlar, ders saatleri, nöbetçi öğretmenler,
                doğum günleri ve belirli günleri öğretmenlerin kolayca yönetebileceği
                sade bir okul panosunda toplar.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  onClick={() => navigate('/display')}
                  className="inline-flex items-center gap-3 rounded-lg bg-white px-6 py-4 text-lg font-black text-[#0d1626] transition-colors hover:bg-sky-50"
                >
                  <Monitor className="h-5 w-5" />
                  Uygulamaya Git
                  <ChevronRight className="h-5 w-5" />
                </button>
                <button
                  onClick={() => navigate('/settings')}
                  className="inline-flex items-center gap-3 rounded-lg border border-white/15 px-6 py-4 text-lg font-black text-white transition-colors hover:bg-white/10"
                >
                  <Settings className="h-5 w-5" />
                  Ayarları Yönet
                </button>
              </div>
              <div className="mt-8 grid max-w-xl grid-cols-1 gap-3 sm:grid-cols-2">
                {CHECKS.map(check => (
                  <div key={check} className="flex items-center gap-2 text-sm font-bold text-slate-300">
                    <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-emerald-300" />
                    <span>{check}</span>
                  </div>
                ))}
              </div>
              <p className="mt-6 max-w-xl text-sm leading-relaxed text-slate-400">
                Reklam, karmaşık üyelik akışı veya okul dışı bir yayın paneli hissi vermez;
                okul içinde günlük kullanım için sade tutulmuştur.
              </p>
            </motion.div>
          </div>

          <div className="relative min-h-[520px]">
            <div className="absolute right-0 top-0 w-full overflow-hidden rounded-lg border border-white/15 bg-white shadow-2xl shadow-black/40 lg:w-[95%]">
              <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2">
                <span className="text-xs font-black uppercase text-slate-600">Pano Ekranı</span>
                <span className="text-xs font-bold text-slate-400">/display</span>
              </div>
              <img
                src="/landing-pano-showcase.svg"
                alt="PikselPano okul panosu ekranı örneği"
                className="block aspect-[16/9] w-full object-cover object-top"
              />
            </div>

            <div className="absolute left-0 top-[300px] w-[64%] overflow-hidden rounded-lg border border-white/15 bg-white shadow-2xl shadow-black/45">
              <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2">
                <span className="text-xs font-black uppercase text-slate-600">Yönetim</span>
                <span className="text-xs font-bold text-slate-400">Genel Ayarlar</span>
              </div>
              <img
                src="/landing-settings-screen.png"
                alt="PikselPano genel ayarlar ekranı"
                className="block aspect-[16/9] w-full object-cover object-top"
              />
            </div>

            <div className="absolute bottom-0 right-4 w-[56%] overflow-hidden rounded-lg border border-white/15 bg-white shadow-2xl shadow-black/45">
              <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2">
                <span className="text-xs font-black uppercase text-slate-600">Slayt Alanı</span>
                <span className="text-xs font-bold text-slate-400">Medya ve Süre</span>
              </div>
              <img
                src="/landing-slides-screen.png"
                alt="PikselPano slayt ayarları ekranı"
                className="block aspect-[16/9] w-full object-cover object-top"
              />
            </div>
          </div>
        </section>

        <section className="border-y border-emerald-300/10 bg-emerald-300/[0.04] px-5 py-14">
          <div className="mx-auto max-w-6xl">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-[0.75fr_1.25fr] lg:items-start">
              <div>
                <p className="text-sm font-black uppercase tracking-wide text-emerald-300">
                  Okullar neden rahat kullanabilir?
                </p>
                <h2 className="mt-3 text-3xl font-black text-white">
                  Öğretmenlerin ve okul yönetiminin rahatça kullanabileceği kadar sade.
                </h2>
                <p className="mt-4 text-lg leading-relaxed text-slate-300">
                  PikselPano; okulda her gün açılıp kullanılacak bir pano aracı gibi
                  tasarlandı. İçerik ekleme, pano görüntüleme ve yedekleme işleri anlaşılır tutuldu.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {TRUST_ITEMS.map(item => (
                  <div key={item.title} className="rounded-lg border border-white/10 bg-[#111c2f] p-5">
                    <item.icon className="h-7 w-7 text-emerald-300" />
                    <h3 className="mt-4 text-lg font-black text-white">{item.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-300">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="ozellikler" className="border-y border-white/8 bg-white/[0.03] px-5 py-16">
          <div className="mx-auto max-w-6xl">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-black text-white">Pano, yönetim ve okul akışı bir arada.</h2>
              <p className="mt-3 text-lg leading-relaxed text-slate-300">
                PikselPano karmaşık bir yayın sistemi gibi değil, okulda her gün kullanılacak
                pratik bir ekran aracı gibi çalışır.
              </p>
            </div>
            <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
              {FEATURE_GROUPS.map(item => (
                <div key={item.title} className="rounded-lg border border-white/10 bg-[#111c2f] p-6">
                  <item.icon className="h-8 w-8 text-sky-300" />
                  <h3 className="mt-5 text-xl font-black text-white">{item.title}</h3>
                  <p className="mt-3 leading-relaxed text-slate-300">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-16">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
            <div>
              <h2 className="text-3xl font-black text-white">Okul panosunda gereken temel parçalar hazır.</h2>
              <p className="mt-3 text-lg leading-relaxed text-slate-300">
                Her widget kendi alanına göre okunur kalacak şekilde düzenlendi. İhtiyacınız olanları
                ekleyip panoda istediğiniz yere taşıyabilirsiniz.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {WIDGETS.map(item => (
                <div key={item.label} className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
                  <item.icon className="h-6 w-6 text-emerald-300" />
                  <p className="mt-3 font-black text-white">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-y border-white/8 bg-white/[0.03] px-5 py-16">
          <div className="mx-auto max-w-6xl">
            <div className="mb-10 max-w-2xl">
              <h2 className="text-3xl font-black text-white">Üç adımda kullanıma alın.</h2>
              <p className="mt-3 text-lg text-slate-300">
                Okul bilgilerini girin, içerikleri ekleyin ve pano ekranını tam ekranda açın.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {[
                ['01', 'Okul bilgileri', 'Okul adı, logo, kayan yazı ve hava durumu ayarlarını girin.'],
                ['02', 'İçerikleri ekleyin', 'Duyuru, slayt, doğum günü, nöbet ve geri sayım bilgilerini düzenleyin.'],
                ['03', 'Panoyu açın', 'Ekranı TV, akıllı tahta veya bilgisayarda tam ekran kullanın.'],
              ].map(([num, title, desc]) => (
                <div key={num} className="rounded-lg border border-white/10 bg-[#111c2f] p-6">
                  <p className="font-mono text-sm font-black text-sky-300">{num}</p>
                  <h3 className="mt-4 text-xl font-black text-white">{title}</h3>
                  <p className="mt-3 leading-relaxed text-slate-300">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-16">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {INSTALL_ITEMS.map(item => (
              <div key={item.title} className="rounded-lg border border-white/10 bg-white/[0.04] p-6">
                <item.icon className="h-8 w-8 text-indigo-300" />
                <h3 className="mt-5 text-xl font-black text-white">{item.title}</h3>
                <p className="mt-3 leading-relaxed text-slate-300">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-y border-white/8 bg-white/[0.03] px-5 py-16">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
            <div>
              <p className="text-sm font-black uppercase tracking-wide text-sky-300">
                Kullanılan teknolojiler
              </p>
              <h2 className="mt-3 text-3xl font-black text-white">
                Tarayıcıda çalışan modern bir web uygulaması.
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-slate-300">
                PikselPano okul ekranlarında kolay açılabilsin, gerektiğinde yedeklenebilsin
                ve farklı cihazlarda çalışabilsin diye web teknolojileriyle geliştirildi.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {TECH_ITEMS.map(item => (
                <div key={item} className="flex items-start gap-3 rounded-lg border border-white/10 bg-[#111c2f] p-4">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-sky-300" />
                  <p className="font-bold leading-relaxed text-slate-200">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-5 pb-16">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 rounded-lg border border-white/10 bg-white/[0.04] p-8 md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <h2 className="text-3xl font-black text-white">PikselPano’yu açın ve panonuzu düzenleyin.</h2>
              <p className="mt-3 text-slate-300">
                Yönetim panelinden içerikleri hazırlayın, pano ekranını tam ekranda kullanın.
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
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#0d1626]">
                <Monitor className="h-4 w-4" />
              </span>
              <span className="font-black text-white">PikselPano</span>
            </div>
            <p className="mt-3">Dijital pano sistemi - Okullar için ekran iletişimi</p>
          </div>
          <div className="text-left md:text-right">
            <p>
              Geliştiren:{' '}
              <span className="font-black text-white">Can Akalın</span>
            </p>
            <div className="mt-2 flex flex-wrap gap-3 md:justify-end">
              <a className="font-bold text-sky-300 hover:text-sky-200" href="https://instagram.com/can_akalin" target="_blank" rel="noreferrer">
                Instagram: can_akalin
              </a>
              <a className="inline-flex items-center gap-1 font-bold text-sky-300 hover:text-sky-200" href="mailto:canakalin59@gmail.com">
                <Mail className="h-4 w-4" />
                canakalin59@gmail.com
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
