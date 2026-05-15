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
];

export default function AtaturkWidget() {
  const { ref, px } = useContainerScale();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setIndex(prev => (prev + 1) % QUOTES.length), 7000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div ref={ref} className="w-full h-full relative overflow-hidden">
      <img
        src="https://media.base44.com/images/public/69d27d69ac5a873de1e6493c/59aaf5a19_Atatrk.jpg"
        alt="Atatürk"
        className="absolute inset-0 w-full h-full object-cover object-top"
        style={{ filter: 'brightness(0.55) contrast(1.1)' }}
      />
      <div
        className="absolute inset-0"
        style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.1) 55%, transparent 100%)' }}
      />
      <div className="absolute inset-x-0 bottom-0 z-10" style={{ padding: px(16) }}>
        <p className="font-bold uppercase tracking-widest text-white/60" style={{ fontSize: px(10), marginBottom: px(6) }}>
          Mustafa Kemal Atatürk
        </p>
        <AnimatePresence mode="wait">
          <motion.p
            key={index}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.5 }}
            className="font-semibold leading-snug italic text-white"
            style={{ fontSize: px(15) }}
          >
            "{QUOTES[index]}"
          </motion.p>
        </AnimatePresence>
        <div className="flex gap-1 mt-2">
          {QUOTES.map((_, i) => (
            <div
              key={i}
              className="h-0.5 flex-1 rounded-full transition-all duration-500"
              style={{ background: i === index ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.25)' }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}