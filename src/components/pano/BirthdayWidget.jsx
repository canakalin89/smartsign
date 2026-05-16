import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useContainerScale } from '@/hooks/useContainerScale.jsx';

const MESSAGES = [
  "Nice mutlu yıllara! 🎉",
  "Doğum günün kutlu olsun! 🎈",
  "Yeni yaşın sağlık, başarı ve mutluluk getirsin! 🌟",
  "Hayallerinin peşinden koş, nice güzel yıllara! 🚀",
  "Bugün senin günün, doya doya yaşa! 🎂",
  "Yeni yaşında öğrenmenin keyfi hiç solmasın! 📚",
  "Senin gibi değerli bir öğrenciye en güzel dileklerimizle! 💫",
  "Yaşın kadar mutluluk, başın kadar başarı dileriz! 🏆",
  "Hayatın her günü bugün kadar güzel olsun! 🌈",
  "İyi ki doğdun, iyi ki aramızdasın! ❤️",
  "Yeni yaşın sana heyecan verici fırsatlar getirsin! ✨",
  "Derslerin hep kolay, notların hep yüksek olsun! 📝",
  "Büyük hayaller kur, onları gerçekleştir! 🎯",
  "Doğum günün kutlu olsun, sağlıkla büyü! 🌱",
  "Geleceğin parlak olsun, adımların hep emin! 🌠",
  "Bugün pasta kesme günü, afiyet olsun! 🍰",
  "Senin günün kutlu olsun, nice yıllara! 🎁",
];

function getMessageForId(id) {
  // id'ye gore deterministik ama daginik mesaj secimi
  let hash = 0;
  const str = String(id);
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  const idx = Math.abs(hash) % MESSAGES.length;
  return MESSAGES[idx];
}

export default function BirthdayWidget({ birthdays, settings }) {
  const { ref, px } = useContainerScale();
  const [currentIdx, setCurrentIdx] = useState(0);
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const today = `${month}-${day}`;

  const todayBirthdays = birthdays?.filter(b => {
    if (!b.birth_date) return false;
    const parts = b.birth_date.split('-');
    return `${parts[1]}-${parts[2]}` === today;
  }) || [];

  useEffect(() => {
    if (todayBirthdays.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIdx(prev => (prev + 1) % todayBirthdays.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [todayBirthdays.length]);

  // Rastgele mesajlar (her ogrenci icin id'ye gore sabit)
  const messages = useMemo(() => {
    const map = {};
    todayBirthdays.forEach(b => {
      map[b.id || b.name] = getMessageForId(b.id || b.name);
    });
    return map;
  }, [todayBirthdays]);

  if (todayBirthdays.length === 0) {
    return (
      <div ref={ref} className="w-full h-full relative overflow-hidden">
        {/* Arka plan logosu */}
        {settings?.logo_url && (
          <div
            className="absolute inset-0 bg-center bg-no-repeat pointer-events-none"
            style={{
              backgroundImage: `url(${settings.logo_url})`,
              backgroundSize: '60%',
              opacity: 0.06,
            }}
          />
        )}
        <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ padding: px(16) }}>
          <div style={{ fontSize: px(48), marginBottom: px(8) }}>🎂</div>
          <p className="font-medium text-slate-400 text-center" style={{ fontSize: px(14) }}>
            Bugün doğan öğrenci yok
          </p>
        </div>
      </div>
    );
  }

  const current = todayBirthdays[currentIdx];
  const message = messages[current.id || current.name] || MESSAGES[0];

  return (
    <div ref={ref} className="w-full h-full flex flex-col overflow-hidden relative">
      {/* Arka plan logosu */}
      {settings?.logo_url && (
        <div
          className="absolute inset-0 bg-center bg-no-repeat pointer-events-none z-0"
          style={{
            backgroundImage: `url(${settings.logo_url})`,
            backgroundSize: '55%',
            opacity: 0.06,
          }}
        />
      )}

      {/* Ust baslik */}
      <div className="flex-shrink-0 flex justify-center relative z-10" style={{ padding: `${px(10)} ${px(16)} ${px(4)}` }}>
        <p className="font-bold uppercase tracking-widest text-amber-600/70" style={{ fontSize: px(10) }}>
          🎂 Doğum Günü Kutlu Olsun!
        </p>
      </div>

      {/* Icerik */}
      <div className="flex-1 overflow-hidden flex flex-col justify-center relative z-10" style={{ padding: `${px(12)} ${px(16)}` }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id || currentIdx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col items-center gap-3"
          >
            {/* Pasta emoji + mesaj */}
            <div className="flex flex-col items-center text-center" style={{ gap: px(6) }}>
              <div style={{ fontSize: px(52), lineHeight: 1 }}>🎂</div>
              <p
                className="italic font-medium text-amber-700/90"
                style={{ fontSize: px(13), lineHeight: 1.3, maxWidth: '90%' }}
              >
                {message}
              </p>
            </div>

            {/* Foto veya avatar */}
            {current.photo_url ? (
              <img
                src={current.photo_url}
                alt={current.name}
                className="object-cover rounded-xl shadow-sm"
                style={{ width: px(64), height: px(64) }}
              />
            ) : (
              <div
                className="bg-amber-100 flex items-center justify-center rounded-xl shadow-sm"
                style={{ width: px(64), height: px(64) }}
              >
                <span style={{ fontSize: px(28) }}>👤</span>
              </div>
            )}

            {/* Isim ve sinif */}
            <div className="text-center">
              <p className="font-bold text-slate-800 leading-tight" style={{ fontSize: px(17) }}>
                {current.name}
              </p>
              {current.class_name && (
                <p className="text-slate-500 leading-tight" style={{ fontSize: px(12), marginTop: px(3) }}>
                  {current.class_name}
                </p>
              )}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Nokta gostergesi */}
        {todayBirthdays.length > 1 && (
          <div className="flex gap-1 justify-center mt-3" style={{ gap: px(4) }}>
            {todayBirthdays.map((_, i) => (
              <motion.div
                key={i}
                className="rounded-full border border-slate-400"
                animate={{ backgroundColor: i === currentIdx ? '#1e293b' : 'transparent' }}
                style={{ width: px(6), height: px(6) }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
