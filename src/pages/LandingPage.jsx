import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Monitor, Megaphone, CalendarDays, Image, Clock, Sparkles,
  ChevronRight, CheckCircle2, LayoutGrid, Newspaper, Cake,
  GraduationCap, Settings, Zap, Eye, Smartphone, Tablet, Download
} from 'lucide-react';

const FEATURES = [
  {
    icon: Newspaper,
    title: 'Duyuru Yönetimi',
    desc: 'Acil, önemli ve normal duyuruları öncelik sırasına göre panoda anında yayınlayın. 140 karakter ile kısa, net ve okunabilir mesajlar.',
    color: 'from-amber-500/20 to-orange-500/20',
    iconColor: 'text-amber-400',
  },
  {
    icon: Image,
    title: 'Slayt Gösterisi',
    desc: 'Okul etkinliklerinden, başarılarından ve duyurularından fotoğraf ve videoları otomatik slayt olarak gösterin. YouTube videolarını da entegre edin.',
    color: 'from-blue-500/20 to-cyan-500/20',
    iconColor: 'text-blue-400',
  },
  {
    icon: Cake,
    title: 'Doğum Günleri',
    desc: 'Öğrenci ve personelin doğum günlerini otomatik takip edin. Günün doğum günü sahiplerini özel kartlarla kutlayın.',
    color: 'from-pink-500/20 to-rose-500/20',
    iconColor: 'text-pink-400',
  },
  {
    icon: Clock,
    title: 'Ders Saati & Geri Sayım',
    desc: 'Canlı ders programı, sınavlara geri sayım ve ders saati takibi ile öğrenciler ve öğretmenler zamanı verimli kullansın.',
    color: 'from-emerald-500/20 to-teal-500/20',
    iconColor: 'text-emerald-400',
  },
  {
    icon: LayoutGrid,
    title: 'Esnek Pano Düzeni',
    desc: 'Sürükle-bırak arayüzü ile widget\'ları istediğiniz gibi yerleştirin. Farklı şablonlar arasından seçim yapın veya kendi düzeninizi kaydedin.',
    color: 'from-violet-500/20 to-purple-500/20',
    iconColor: 'text-violet-400',
  },
  {
    icon: Zap,
    title: 'Hızlı Kurulum',
    desc: 'Birkaç dakikada kurun, hemen kullanmaya başlayın. Veriler yerel olarak saklanır, internet bağlantısı gerekmez.',
    color: 'from-yellow-500/20 to-amber-500/20',
    iconColor: 'text-yellow-400',
  },
];

const STEPS = [
  { num: '01', title: 'Kurulum', desc: 'Uygulamayı açın, okul bilgilerinizi girin.' },
  { num: '02', title: 'İçerik Ekleme', desc: 'Duyuruları, slaytları ve diğer verileri yönetim panelinden ekleyin.' },
  { num: '03', title: 'Panoyu Açın', desc: 'Dijital panoyu akıllı tahtaya veya TV\'ye yansıtın. Hepsi bu kadar!' },
];

const CHECKS = [
  'Ücretsiz ve açık kaynak',
  'İnternet gerektirmez',
  'Tüm veriler yerel cihazda kalır',
  'Kolay yedekleme ve geri yükleme',
  'Responsive pano tasarımı',
  'Otomatik güncellemeler',
];

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-950 text-white relative overflow-hidden">
      {/* Arka plan */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-indigo-600/20 blur-[120px]"
        />
        <motion.div
          animate={{ scale: [1, 1.3, 1], rotate: [0, -15, 15, 0] }}
          transition={{ duration: 25, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-violet-600/15 blur-[100px]"
        />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-blue-500/5 blur-[150px]" />
      </div>
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />

      {/* Navbar */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-5 max-w-6xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Monitor className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight">PikselPano</span>
        </div>
        <button
          onClick={() => navigate('/display')}
          className="text-sm font-medium text-slate-300 hover:text-white transition-colors"
        >
          Uygulamaya Git →
        </button>
      </nav>

      {/* Hero */}
      <section className="relative z-10 px-6 pt-16 pb-20 max-w-6xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-sm text-indigo-300 mb-6">
                <Sparkles className="w-4 h-4" />
                <span>Okullar için dijital pano sistemi</span>
              </div>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] mb-6"
            >
              Okulunuzun{' '}
              <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                dijital vitrini
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-lg text-slate-400 mb-8 leading-relaxed"
            >
              PikselPano, okullar için tasarlanmış modern dijital pano uygulamasıdır. 
              Duyurular, etkinlik slaytları, doğum günleri, ders programı ve daha fazlasını 
              tek bir ekranda öğrencilere, öğretmenlere ve ziyaretçilere sunun.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-wrap gap-4"
            >
              <button
                onClick={() => navigate('/display')}
                className="group inline-flex items-center gap-3 px-8 py-4 bg-white text-slate-950 rounded-2xl font-bold text-lg hover:bg-indigo-50 transition-all duration-300 shadow-2xl shadow-white/10 hover:scale-[1.02] active:scale-[0.98]"
              >
                <Monitor className="w-5 h-5" />
                Uygulamaya Git
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={() => document.getElementById('ozellikler').scrollIntoView({ behavior: 'smooth' })}
                className="inline-flex items-center gap-2 px-6 py-4 rounded-2xl font-medium text-lg text-white border border-white/10 hover:bg-white/5 transition-all"
              >
                <Eye className="w-5 h-5" />
                Neler Var?
              </button>
            </motion.div>
          </div>

          {/* Mockup */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="relative"
          >
            <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm overflow-hidden shadow-2xl shadow-black/40">
              <div className="flex items-center gap-2 px-4 py-3 border-b border-white/10 bg-white/5">
                <div className="w-3 h-3 rounded-full bg-red-500/80" />
                <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                <div className="w-3 h-3 rounded-full bg-green-500/80" />
                <span className="ml-2 text-xs text-slate-500 font-mono">pikselpano - Dijital Pano</span>
              </div>
              <div className="p-5 grid grid-cols-3 gap-3">
                <div className="col-span-2 rounded-xl bg-slate-900/80 border border-white/5 p-5 h-44 flex items-center justify-center">
                  <div className="text-center">
                    <Image className="w-10 h-10 text-indigo-400 mx-auto mb-3" />
                    <p className="text-sm text-slate-400">Okul Etkinlikleri Slaytı</p>
                  </div>
                </div>
                <div className="rounded-xl bg-slate-900/80 border border-white/5 p-4 h-44 flex flex-col justify-between">
                  <Megaphone className="w-7 h-7 text-amber-400" />
                  <div>
                    <p className="text-sm font-medium text-slate-200">Duyuru</p>
                    <p className="text-xs text-slate-500 mt-1">Yarın saat 10'da toplantı var.</p>
                  </div>
                </div>
                <div className="rounded-xl bg-slate-900/80 border border-white/5 p-4 h-36 flex flex-col justify-between">
                  <CalendarDays className="w-7 h-7 text-pink-400" />
                  <div>
                    <p className="text-sm font-medium text-slate-200">Doğum Günü</p>
                    <p className="text-xs text-slate-500 mt-1">Ahmet Yılmaz</p>
                  </div>
                </div>
                <div className="rounded-xl bg-slate-900/80 border border-white/5 p-4 h-36 flex flex-col justify-between">
                  <Clock className="w-7 h-7 text-cyan-400" />
                  <div>
                    <p className="text-sm font-medium text-slate-200">Ders Saati</p>
                    <p className="text-xs text-slate-500 mt-1">Matematik - 10:30</p>
                  </div>
                </div>
                <div className="rounded-xl bg-slate-900/80 border border-white/5 p-4 h-36 flex flex-col justify-between">
                  <Newspaper className="w-7 h-7 text-violet-400" />
                  <div>
                    <p className="text-sm font-medium text-slate-200">Haberler</p>
                    <p className="text-xs text-slate-500 mt-1">eYÖKDİL sonuçları açıklandı</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Kim İçin */}
      <section className="relative z-10 px-6 py-16 max-w-6xl mx-auto border-t border-white/5">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-10"
        >
          <h2 className="text-2xl font-bold mb-3">Kimler Kullanıyor?</h2>
          <p className="text-slate-400">Okul yönetimi, öğretmenler ve öğrenciler için</p>
        </motion.div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            { icon: GraduationCap, title: 'Okul Yönetimi', desc: 'Duyuruları ve etkinlikleri merkezi olarak yönetin, tüm okula anında duyurun.' },
            { icon: Settings, title: 'Öğretmenler', desc: 'Nöbetçi öğretmen listeleri, ders programları ve duyurulara kolayca ulaşın.' },
            { icon: Eye, title: 'Öğrenciler & Ziyaretçiler', desc: 'Günlük duyurular, doğum günleri ve etkinlikleri panodan takip edin.' },
          ].map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="text-center p-6"
            >
              <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-4">
                <item.icon className="w-7 h-7 text-indigo-400" />
              </div>
              <h3 className="font-bold text-lg mb-2">{item.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Özellikler */}
      <section id="ozellikler" className="relative z-10 px-6 py-20 max-w-6xl mx-auto border-t border-white/5">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl font-bold mb-4">PikselPano Neler Sunar?</h2>
          <p className="text-slate-400 max-w-xl mx-auto">
            Modern bir okul panosunda olması gereken her şey, kolay yönetim ve şık görünümle bir arada.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="group p-6 rounded-2xl bg-white/[0.03] border border-white/5 hover:bg-white/[0.06] hover:border-white/10 transition-all duration-300"
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <f.icon className={`w-6 h-6 ${f.iconColor}`} />
              </div>
              <h3 className="font-bold text-lg mb-2">{f.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Nasıl Çalışır */}
      <section className="relative z-10 px-6 py-20 max-w-6xl mx-auto border-t border-white/5">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl font-bold mb-4">Nasıl Çalışır?</h2>
          <p className="text-slate-400">Üç basit adımda dijital panonuzu hazır edin</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {STEPS.map((step, i) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.15 }}
              className="relative text-center"
            >
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-violet-500/20 border border-indigo-500/20 flex items-center justify-center mx-auto mb-5">
                <span className="text-2xl font-black text-indigo-400">{step.num}</span>
              </div>
              <h3 className="font-bold text-xl mb-3">{step.title}</h3>
              <p className="text-slate-400 leading-relaxed">{step.desc}</p>
              {i < STEPS.length - 1 && (
                <div className="hidden md:block absolute top-8 left-[60%] w-[80%] h-[1px] bg-gradient-to-r from-indigo-500/30 to-transparent" />
              )}
            </motion.div>
          ))}
        </div>
      </section>

      {/* Nasıl Kurulur */}
      <section className="relative z-10 px-6 py-20 max-w-6xl mx-auto border-t border-white/5">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl font-bold mb-4">Nasıl Kurulur?</h2>
          <p className="text-slate-400">PikselPano'i cihazınıza uygulama gibi yükleyin, internet tarayıcısı açmanıza gerek kalmasın.</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0 }}
            className="p-6 rounded-2xl bg-white/[0.03] border border-white/5"
          >
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center mb-4">
              <Smartphone className="w-6 h-6 text-blue-400" />
            </div>
            <h3 className="font-bold text-lg mb-3">iPhone / iPad</h3>
            <ol className="text-sm text-slate-400 space-y-2 list-decimal list-inside leading-relaxed">
              <li>Önce yukarıdaki <strong>"Uygulamaya Git"</strong> butonuna basın</li>
              <li>Safari'nin alt kısmındaki <strong>kare içinde ok (Paylaş)</strong> butonuna dokunun</li>
              <li>Açılan menüde aşağı kaydırıp <strong>"Ana Ekrana Ekle"</strong> seçeneğine basın</li>
              <li>Sağ üstteki <strong>"Ekle"</strong> butonuna dokunun, hazır!</li>
            </ol>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="p-6 rounded-2xl bg-white/[0.03] border border-white/5"
          >
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 flex items-center justify-center mb-4">
              <Tablet className="w-6 h-6 text-emerald-400" />
            </div>
            <h3 className="font-bold text-lg mb-3">Android Telefon / Tablet</h3>
            <ol className="text-sm text-slate-400 space-y-2 list-decimal list-inside leading-relaxed">
              <li>Önce yukarıdaki <strong>"Uygulamaya Git"</strong> butonuna basın</li>
              <li>Ekranın altında <strong>"Ana ekrana ekle"</strong> yazısı çıkarsa ona dokunun</li>
              <li>Çıkmazsa Chrome'un sağ üstündeki <strong>üç nokta (⋮)</strong> menüsüne basın</li>
              <li>Menüden <strong>"Ana ekrana ekle"</strong> seçeneğine dokunun, hazır!</li>
            </ol>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="p-6 rounded-2xl bg-white/[0.03] border border-white/5"
          >
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500/20 to-purple-500/20 flex items-center justify-center mb-4">
              <Monitor className="w-6 h-6 text-violet-400" />
            </div>
            <h3 className="font-bold text-lg mb-3">Windows / Mac Bilgisayar</h3>
            <ol className="text-sm text-slate-400 space-y-2 list-decimal list-inside leading-relaxed">
              <li>Önce yukarıdaki <strong>"Uygulamaya Git"</strong> butonuna basın</li>
              <li>Adres çubuğunun sağ tarafındaki <strong>bilgisayar ekranı ikonuna</strong> tıklayın</li>
              <li>Yoksa sağ üstteki <strong>üç nokta (⋮)</strong> menüsüne basın</li>
              <li>Menüden <strong>"Uygulamayı yükle..."</strong> veya <strong>"Kısayol oluştur"</strong> seçin</li>
            </ol>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-10 p-6 rounded-2xl bg-indigo-500/5 border border-indigo-500/10 text-center"
        >
          <p className="text-sm text-slate-300">
            <Download className="w-4 h-4 inline-block mr-2 text-indigo-400" />
            Kurulum sonrası PikselPano telefonunuzun veya bilgisayarınızın uygulama listesinde görünür. İnternet bağlantısı olmadan da çalışır.
          </p>
        </motion.div>
      </section>

      {/* Avantajlar */}
      <section className="relative z-10 px-6 py-20 max-w-6xl mx-auto border-t border-white/5">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl font-bold mb-6">Neden PikselPano?</h2>
            <p className="text-slate-400 mb-8 leading-relaxed">
              Kağıt panoları, manuel güncellemeleri ve karmaşık sistemleri unutun. 
              PikselPano ile tüm okul iletişimini tek bir ekranda toplayın.
            </p>
            <div className="space-y-4">
              {CHECKS.map((check, i) => (
                <motion.div
                  key={check}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.08 }}
                  className="flex items-center gap-3"
                >
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                  <span className="text-slate-300">{check}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="p-8 rounded-3xl bg-gradient-to-br from-indigo-500/10 via-violet-500/10 to-fuchsia-500/10 border border-white/5"
          >
            <div className="text-center">
              <Monitor className="w-16 h-16 text-indigo-400 mx-auto mb-6" />
              <h3 className="text-2xl font-bold mb-3">Şimdi Deneyin</h3>
              <p className="text-slate-400 mb-8">
                Uygulamayı hemen açın, okul bilgilerinizi girin ve panonuzu oluşturmaya başlayın.
              </p>
              <button
                onClick={() => navigate('/display')}
                className="group inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-indigo-500 to-violet-600 rounded-2xl font-bold text-lg hover:from-indigo-400 hover:to-violet-500 transition-all duration-300 shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:scale-[1.02] active:scale-[0.98]"
              >
                <Monitor className="w-5 h-5" />
                Uygulamaya Git
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 px-6 py-10 border-t border-white/5 text-center">
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
            <Monitor className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold">PikselPano</span>
        </div>
        <p className="text-sm text-slate-500">
          Dijital Pano Sistemi — Okullar için modern iletişim çözümü
        </p>
      </footer>
    </div>
  );
}
