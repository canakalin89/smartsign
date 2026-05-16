import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useContainerScale } from '@/hooks/useContainerScale.jsx';

const QUOTES = [
  "Hayatta en hakiki mürşit ilimdir.",
  "Benim için dünyada en büyük mevki, öğretmenliktir.",
  "Yurtta sulh, cihanda sulh.",
  "Egemenlik kayıtsız şartsız milletindir.",
  "Bilgi en büyük silahımızdır.",
  "Muallimler! Yeni nesil sizin eseriniz olacaktır.",
  "Ey Türk gençliği! Birinci vazifen, Türk istiklalini, Türk Cumhuriyetini ilelebet muhafaza ve müdafaa etmektir.",
  "Söz konusu vatansa gerisi teferruattır.",
  "Milletleri kurtaranlar yalnız ve ancak öğretmenlerdir.",
  "Cumhuriyet, fikir hürriyetini, ilmi ve fenni hürmetle, medeniyeti esas alır.",
  "Bir milletin medeniyetini ölçmek istiyorsan, kadınlarına nasıl muamele edildiğine bak.",
  "Hayatı kolaylaştırmak, insanlık için en değerli bir uğraştır.",
  "Zafer, zafer benimdir diyebilenindir.",
  "Çalışkanlık, insanın kendisine ve milletine karşı bir borcudur.",
  "Türk milletinin karakteri yüksektir. Türk milleti çalışkandır.",
  "Dünyada her şey için, medeniyet için, hayat için, başarı için en hakiki mürşit ilimdir.",
  "Eğitimdir ki bir milleti ya hür, bağımsız, şanlı, yüksek bir topluluk halinde yaşatır; ya da esaret ve sefalete terk eder.",
  "Yüksek bir humanizm, yüksek bir ahlak anlayışı bizi bekliyor.",
  "Yeni Türkiye'nin temeli, kültür ve ilimdir.",
  "Milletimizin istikbali, gençlerimizin düşünce ve karakterindedir.",
];

export default function AtaturkWidget() {
  const { ref, px } = useContainerScale();
  const [index, setIndex] = useState(0);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setIndex(prev => (prev + 1) % QUOTES.length), 7000);
    return () => clearInterval(timer);
  }, []);

  /* Küçük kutularda okunabilirliği korumak için minimum boyut sınırı */
  const labelSize = Math.max(9, parseInt(px(10)));
  const quoteSize = Math.max(11, parseInt(px(15)));

  return (
    <div ref={ref} className="w-full h-full relative overflow-hidden">
      {/* Arka plan: resim veya yedek degrade */}
      {!imgError ? (
        <img
          src="/ataturk.jpg"
          alt="Atatürk"
          className="absolute inset-0 w-full h-full object-cover object-center"
          style={{ filter: 'brightness(0.55) contrast(1.1)' }}
          onError={() => setImgError(true)}
        />
      ) : (
        <div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(135deg, #1e3a5f 0%, #0f2027 50%, #203a43 100%)',
          }}
        />
      )}

      {/* Alt taraftan karartma */}
      <div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(to top, rgba(0,0,0,0.78) 0%, rgba(0,0,0,0.15) 55%, transparent 100%)',
        }}
      />

      {/* İçerik: etiket + alıntı + çizgi göstergesi */}
      <div className="absolute inset-x-0 bottom-0 z-10" style={{ padding: px(16) }}>
        <p
          className="font-bold uppercase tracking-widest text-white/60"
          style={{ fontSize: `${labelSize}px`, marginBottom: px(6) }}
        >
          Mustafa Kemal Atatürk
        </p>

        <AnimatePresence mode="wait">
          <motion.p
            key={index}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.5 }}
            className="font-semibold leading-snug italic text-white pano-scrollbar-hide"
            style={{
              fontSize: `${quoteSize}px`,
              maxHeight: '45%',
              overflowY: 'auto',
              wordBreak: 'break-word',
            }}
          >
            &ldquo;{QUOTES[index]}&rdquo;
          </motion.p>
        </AnimatePresence>

        <div className="flex gap-1 mt-2">
          {QUOTES.map((_, i) => (
            <div
              key={i}
              className="h-0.5 flex-1 rounded-full transition-all duration-500"
              style={{
                background: i === index ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.25)',
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
