import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useContainerScale } from '@/hooks/useContainerScale.jsx';
import { useFitText } from '@/hooks/useFitText.jsx';
import { usePageVisibility } from '@/hooks/usePageVisibility.jsx';
import { isCompactLayoutMode } from '@/lib/widgetLayout';

const QUOTES = [
  'Hayatta en hakiki mürşit ilimdir.',
  'Benim için dünyada en büyük mevki, öğretmenliktir.',
  'Yurtta sulh, cihanda sulh.',
  'Egemenlik kayıtsız şartsız milletindir.',
  'Bilgi en büyük silahımızdır.',
  'Muallimler! Yeni nesil sizin eseriniz olacaktır.',
  'Ey Türk gençliği! Birinci vazifen, Türk istiklalini, Türk Cumhuriyetini ilelebet muhafaza ve müdafaa etmektir.',
  'Söz konusu vatansa gerisi teferruattır.',
  'Milletleri kurtaranlar yalnız ve ancak öğretmenlerdir.',
  'Cumhuriyet, fikir hürriyetini, ilmi ve fenni hürmetle, medeniyeti esas alır.',
  'Bir milletin medeniyetini ölçmek istiyorsan, kadınlarına nasıl muamele edildiğine bak.',
  'Hayatı kolaylaştırmak, insanlık için en değerli bir uğraştır.',
  'Zafer, zafer benimdir diyebilenindir.',
  'Çalışkanlık, insanın kendisine ve milletine karşı bir borcudur.',
  'Türk milletinin karakteri yüksektir. Türk milleti çalışkandır.',
  'Dünyada her şey için, medeniyet için, hayat için, başarı için en hakiki mürşit ilimdir.',
  'Eğitimdir ki bir milleti ya hür, bağımsız, şanlı, yüksek bir topluluk halinde yaşatır; ya da esaret ve sefalete terk eder.',
  'Yüksek bir humanizm, yüksek bir ahlak anlayışı bizi bekliyor.',
  "Yeni Türkiye'nin temeli, kültür ve ilimdir.",
  'Milletimizin istikbali, gençlerimizin düşünce ve karakterindedir.',
];

const NATIONAL_DAYS = [
  {
    date: '04-23',
    eveDate: '04-22',
    title: '23 Nisan Ulusal Egemenlik ve Çocuk Bayramı',
    eveMessage: '23 Nisan Ulusal Egemenlik ve Çocuk Bayramımız kutlu olsun.',
    message: '23 Nisan Ulusal Egemenlik ve Çocuk Bayramımız kutlu olsun.',
  },
  {
    date: '05-19',
    eveDate: '05-18',
    title: "19 Mayıs Atatürk'ü Anma, Gençlik ve Spor Bayramı",
    eveMessage: "19 Mayıs Atatürk'ü Anma, Gençlik ve Spor Bayramımız kutlu olsun.",
    message: "19 Mayıs Atatürk'ü Anma, Gençlik ve Spor Bayramımız kutlu olsun.",
  },
  {
    date: '08-30',
    eveDate: '08-29',
    title: '30 Ağustos Zafer Bayramı',
    eveMessage: '30 Ağustos Zafer Bayramımız kutlu olsun.',
    message: '30 Ağustos Zafer Bayramımız kutlu olsun.',
  },
  {
    date: '10-29',
    eveDate: '10-28',
    title: '29 Ekim Cumhuriyet Bayramı',
    eveMessage: '29 Ekim Cumhuriyet Bayramımız kutlu olsun.',
    message: '29 Ekim Cumhuriyet Bayramımız kutlu olsun.',
  },
];

function getTodayKey() {
  const now = new Date();
  return `${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function getNationalDayForKey(today) {
  const day = NATIONAL_DAYS.find(item => item.date === today || item.eveDate === today);
  return day ? { ...day, isEve: day.eveDate === today } : null;
}

export default function AtaturkWidget({ gridSize, layoutMode: gridLayoutMode }) {
  const { ref, px, width, height, isWide, isTall, isCompact } = useContainerScale();
  const isPageVisible = usePageVisibility();
  const [index, setIndex] = useState(0);
  const [imgError, setImgError] = useState(false);
  const [useFallbackImage, setUseFallbackImage] = useState(false);
  const [todayKey, setTodayKey] = useState(getTodayKey);
  const nationalDay = getNationalDayForKey(todayKey);
  const imageSrc = nationalDay ? '/atabayrak.jpg' : '/ataturk.jpg';
  const visibleImageSrc = imgError ? null : (useFallbackImage ? '/ataturk.jpg' : imageSrc);
  const label = nationalDay ? '' : 'Atatürk Köşesi';
  const message = nationalDay
    ? (nationalDay.isEve ? nationalDay.eveMessage : nationalDay.message)
    : QUOTES[index];

  useEffect(() => {
    if (!isPageVisible || nationalDay) return;
    const timer = setInterval(() => setIndex(prev => (prev + 1) % QUOTES.length), 7000);
    return () => clearInterval(timer);
  }, [nationalDay, isPageVisible]);

  useEffect(() => {
    if (!isPageVisible) return;
    setTodayKey(getTodayKey());
    const timer = setInterval(() => setTodayKey(getTodayKey()), 60 * 1000);
    return () => clearInterval(timer);
  }, [isPageVisible]);

  useEffect(() => {
    setImgError(false);
    setUseFallbackImage(false);
  }, [imageSrc]);

  /* Küçük kutularda okunabilirliği korumak için minimum boyut sınırı */
  const fallbackMode = isWide && width > 360 ? 'wide' : isTall && height > 260 ? 'tall' : 'normal';
  const layoutMode = gridLayoutMode || fallbackMode;
  const isCompactMode = isCompact || isCompactLayoutMode(layoutMode);
  const isCompactWide = layoutMode === 'compactWide';
  const labelSize = Math.max(isCompactWide ? 7 : 9, Math.min(16, parseInt(px(isCompactWide ? 8 : 10), 10)));
  const maxQuoteSize = Math.max(
    isCompactMode ? 12 : 15,
    Math.min(layoutMode === 'wide' ? 30 : layoutMode === 'tall' ? 26 : 24, parseInt(px(nationalDay ? 18 : 16), 10))
  );
  const quoteFit = useFitText({
    watch: `${message}|${layoutMode}|${width}|${height}|${gridSize?.w || 0}x${gridSize?.h || 0}`,
    max: maxQuoteSize,
    min: isCompactWide ? 8 : isCompactMode ? 9 : 11,
    lineHeight: isCompactWide ? 1.08 : layoutMode === 'wide' ? 1.2 : 1.16,
  });
  const contentStyle = isCompactWide
    ? {
        inset: 0,
        padding: px(8),
        justifyContent: 'center',
      }
    : layoutMode === 'wide'
    ? {
        top: px(14),
        right: px(14),
        bottom: px(14),
        left: '42%',
        padding: px(14),
        justifyContent: 'center',
      }
    : {
        left: 0,
        right: 0,
        bottom: 0,
        padding: px(16),
        maxHeight: layoutMode === 'tall' ? '72%' : '58%',
        justifyContent: 'flex-end',
      };

  return (
    <div ref={ref} className="w-full h-full relative overflow-hidden">
      {/* Arka plan: resim veya yedek degrade */}
      {visibleImageSrc ? (
        <img
          src={visibleImageSrc}
          alt={nationalDay ? nationalDay.title : 'Atatürk'}
          className="absolute inset-0 w-full h-full object-cover object-center"
          style={{ filter: 'brightness(0.55) contrast(1.1)' }}
          onError={() => {
            if (nationalDay && !useFallbackImage) {
              setUseFallbackImage(true);
              return;
            }
            setImgError(true);
          }}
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
      <div
        className="absolute z-10 flex flex-col overflow-hidden"
        style={contentStyle}
      >
        {label && (
          <p
            className="font-bold uppercase tracking-widest text-white/60"
            style={{ fontSize: `${labelSize}px`, marginBottom: px(6) }}
          >
            {label}
          </p>
        )}

        <AnimatePresence mode="wait">
          <motion.p
            ref={quoteFit.ref}
            key={nationalDay ? label : index}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.5 }}
            className="font-semibold leading-snug italic text-white pano-scrollbar-hide"
            style={{
              fontSize: `${quoteFit.fontSize}px`,
              lineHeight: quoteFit.lineHeight,
              flex: '1 1 auto',
              minHeight: 0,
              overflowY: 'auto',
              wordBreak: 'break-word',
            }}
          >
            &ldquo;{message}&rdquo;
          </motion.p>
        </AnimatePresence>

        {!nationalDay && (
          <div className="flex gap-1 mt-2 flex-shrink-0">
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
        )}
      </div>
    </div>
  );
}
