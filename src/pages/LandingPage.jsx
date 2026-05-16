import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Monitor, Megaphone, CalendarDays, Image, Clock, Sparkles, ChevronRight } from 'lucide-react';

const FEATURES = [
  { icon: Megaphone, title: 'Duyurular', desc: 'Anlık duyuru ve acil bildirimler' },
  { icon: Image, title: 'Slayt Gösterisi', desc: 'Fotoğraf ve video sunumları' },
  { icon: CalendarDays, title: 'Doğum Günleri', desc: 'Öğrenci ve personel kutlamaları' },
  { icon: Clock, title: 'Ders Saati', desc: 'Canlı ders programı ve geri sayım' },
];

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-950 text-white relative overflow-hidden">
      {/* Arka plan blob'ları */}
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

      {/* Izgara deseni */}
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
          <span className="text-xl font-bold tracking-tight">SmartSign</span>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 px-6 pt-16 pb-24 max-w-6xl mx-auto">
        <div className="text-center max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-sm text-indigo-300 mb-8">
              <Sparkles className="w-4 h-4" />
              <span>Akıllı Dijital Pano Sistemi</span>
            </div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.1] mb-6"
          >
            Okulunuzu{' '}
            <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
              dijitalleştirin
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg text-slate-400 mb-10 max-w-xl mx-auto leading-relaxed"
          >
            Duyurular, slayt gösterileri, doğum günleri, ders saati ve daha fazlası tek ekranda.
            Modern, şık ve kullanımı kolay.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <button
              onClick={() => navigate('/display')}
              className="group inline-flex items-center gap-3 px-8 py-4 bg-white text-slate-950 rounded-2xl font-bold text-lg hover:bg-indigo-50 transition-all duration-300 shadow-2xl shadow-white/10 hover:shadow-white/20 hover:scale-[1.02] active:scale-[0.98]"
            >
              <Monitor className="w-5 h-5" />
              Uygulamaya Git
              <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </motion.div>
        </div>
      </section>

      {/* Önizleme / Mockup */}
      <motion.section
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.5 }}
        className="relative z-10 px-6 pb-24 max-w-5xl mx-auto"
      >
        <div className="relative rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm overflow-hidden shadow-2xl shadow-black/40">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-white/10 bg-white/5">
            <div className="w-3 h-3 rounded-full bg-red-500/80" />
            <div className="w-3 h-3 rounded-full bg-amber-500/80" />
            <div className="w-3 h-3 rounded-full bg-green-500/80" />
            <span className="ml-2 text-xs text-slate-500 font-mono">smartsign - Dijital Pano</span>
          </div>
          <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2 rounded-xl bg-slate-900/80 border border-white/5 p-6 h-48 flex items-center justify-center">
              <div className="text-center">
                <Image className="w-10 h-10 text-indigo-400 mx-auto mb-3" />
                <p className="text-sm text-slate-400">Slayt Gösterisi</p>
              </div>
            </div>
            <div className="rounded-xl bg-slate-900/80 border border-white/5 p-5 h-48 flex flex-col justify-between">
              <Megaphone className="w-8 h-8 text-amber-400" />
              <div>
                <p className="text-sm font-medium text-slate-200">Duyuru</p>
                <p className="text-xs text-slate-500 mt-1">Yarın saat 10'da toplantı var.</p>
              </div>
            </div>
            <div className="rounded-xl bg-slate-900/80 border border-white/5 p-5 h-40 flex flex-col justify-between">
              <CalendarDays className="w-8 h-8 text-pink-400" />
              <div>
                <p className="text-sm font-medium text-slate-200">Doğum Günü</p>
                <p className="text-xs text-slate-500 mt-1">Ahmet Yılmaz</p>
              </div>
            </div>
            <div className="rounded-xl bg-slate-900/80 border border-white/5 p-5 h-40 flex flex-col justify-between">
              <Clock className="w-8 h-8 text-cyan-400" />
              <div>
                <p className="text-sm font-medium text-slate-200">Ders Saati</p>
                <p className="text-xs text-slate-500 mt-1">Matematik - 10:30</p>
              </div>
            </div>
            <div className="rounded-xl bg-slate-900/80 border border-white/5 p-5 h-40 flex flex-col justify-between">
              <Sparkles className="w-8 h-8 text-violet-400" />
              <div>
                <p className="text-sm font-medium text-slate-200">Hava Durumu</p>
                <p className="text-xs text-slate-500 mt-1">İstanbul 24°C</p>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Özellikler */}
      <section className="relative z-10 px-6 py-24 max-w-6xl mx-auto border-t border-white/5">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl font-bold mb-4">Neler Sunuyor?</h2>
          <p className="text-slate-400">Akıllı panonuzun tüm özellikleri</p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="group p-6 rounded-2xl bg-white/[0.03] border border-white/5 hover:bg-white/[0.06] hover:border-white/10 transition-all duration-300"
            >
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500/20 to-violet-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <f.icon className="w-6 h-6 text-indigo-400" />
              </div>
              <h3 className="font-bold text-lg mb-2">{f.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer CTA */}
      <section className="relative z-10 px-6 py-20 max-w-6xl mx-auto border-t border-white/5">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <h2 className="text-3xl font-bold mb-4">Hemen Başlayın</h2>
          <p className="text-slate-400 mb-8">Dijital panonuzu bir tıkla açın.</p>
          <button
            onClick={() => navigate('/display')}
            className="group inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-indigo-500 to-violet-600 rounded-2xl font-bold text-lg hover:from-indigo-400 hover:to-violet-500 transition-all duration-300 shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:scale-[1.02] active:scale-[0.98]"
          >
            <Monitor className="w-5 h-5" />
            Uygulamaya Git
            <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 px-6 py-8 border-t border-white/5 text-center">
        <p className="text-sm text-slate-500">
          SmartSign — Dijital Pano Sistemi
        </p>
      </footer>
    </div>
  );
}
