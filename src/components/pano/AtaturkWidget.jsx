import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useContainerScale } from '@/hooks/useContainerScale.jsx';
import { useFitText } from '@/hooks/useFitText.jsx';
import { usePageVisibility } from '@/hooks/usePageVisibility.jsx';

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

export default function AtaturkWidget() {
  const isPageVisible = usePageVisibility();
  const [index, setIndex] = useState(0);
  const [todayKey, setTodayKey] = useState(getTodayKey);
  const nationalDay = getNationalDayForKey(todayKey);
  const imageSrc = nationalDay ? '/atabayrak.jpg' : '/ataturk.jpg';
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

  return (
    <AtaturkCard
      message={message}
      label={label}
      imageSrc={imageSrc}
      imageAlt={nationalDay ? nationalDay.title : 'Atatürk'}
      isNationalDay={Boolean(nationalDay)}
      index={index}
      quoteCount={QUOTES.length}
    />
  );
}

function FittedMessage({ message, max, min, watch, centered, isNationalDay }) {
  const fit = useFitText({ watch: `${message}|${watch}`, max, min, lineHeight: 1.18 });
  return (
    <div className="w-full h-full flex items-center min-h-0">
      <p
        ref={fit.ref}
        data-ataturk-message
        className="w-full font-semibold text-white"
        style={{
          fontSize: fit.fontSize,
          lineHeight: fit.lineHeight,
          maxHeight: '100%',
          margin: 0,
          overflow: 'hidden',
          overflowWrap: 'anywhere',
          textAlign: centered ? 'center' : 'left',
          fontStyle: isNationalDay ? 'normal' : 'italic',
        }}
      >
        {isNationalDay ? message : `“${message}”`}
      </p>
    </div>
  );
}

// Tarih/söz döngüsünden bağımsız görünüm; aynı kart kısa/uzun metinlerle test edilir.
export function AtaturkCard({
  message,
  label = 'Atatürk Köşesi',
  imageSrc = '/ataturk.jpg',
  imageAlt = 'Atatürk',
  isNationalDay = false,
  index = 0,
  quoteCount = QUOTES.length,
}) {
  const { ref, width, height } = useContainerScale();
  const [imgError, setImgError] = useState(false);
  const [useFallbackImage, setUseFallbackImage] = useState(false);
  const visibleImageSrc = imgError ? null : (useFallbackImage ? '/ataturk.jpg' : imageSrc);

  useEffect(() => {
    setImgError(false);
    setUseFallbackImage(false);
  }, [imageSrc]);

  // Grid hücreleri kare değildir: yerleşimi gerçek piksel oranı belirler.
  const horizontal = width / Math.max(1, height) >= 1.45 || height < 160;
  const photoWidth = horizontal ? Math.round(Math.min(width * 0.34, height * 0.92)) : width;
  const photoHeight = horizontal ? height : Math.round(height * 0.55);
  const contentWidth = horizontal ? width - photoWidth : width;
  const contentHeight = horizontal ? height : height - photoHeight;
  // Portre kutusu her iki kaynak görselde de başı/yüzü koruyan oranda kalır.
  // Geniş/dar çevresini bulanık dekoratif kopya doldurur; yüz esnetilmez.
  const portraitWidth = Math.min(photoWidth, photoHeight * 0.92);
  const portraitHeight = portraitWidth / 0.92;
  const padding = Math.max(4, Math.min(18, Math.round(Math.min(contentWidth * 0.06, contentHeight * 0.1))));
  const gap = Math.max(3, Math.min(8, Math.round(contentHeight * 0.04)));
  const showLabel = label && contentHeight >= 100 && contentWidth >= 140;
  const showProgress = !isNationalDay && contentHeight >= 120 && contentWidth >= 180;
  const labelSize = Math.max(9, Math.min(12, Math.round(contentWidth / 24)));
  const maxQuoteSize = Math.max(14, Math.min(30, Math.round(Math.min(contentWidth / 10, contentHeight / 3.1))));
  const minQuoteSize = contentWidth < 140 || contentHeight < 85 ? 8 : 10;
  const accent = isNationalDay ? '#f8ce9b' : '#c8b28a';

  return (
    <div
      ref={ref}
      data-ataturk-layout={horizontal ? 'horizontal' : 'stacked'}
      className="w-full h-full relative overflow-hidden grid"
      style={{
        gridTemplateColumns: horizontal ? `${photoWidth}px minmax(0, 1fr)` : 'minmax(0, 1fr)',
        gridTemplateRows: horizontal ? 'minmax(0, 1fr)' : `${photoHeight}px minmax(0, 1fr)`,
        background: isNationalDay ? '#240911' : '#0c1520',
      }}
    >
      <div data-ataturk-photo className="relative min-w-0 min-h-0 overflow-hidden">
        {visibleImageSrc && (
          <img
            src={visibleImageSrc}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover"
            style={{ filter: 'blur(12px) brightness(0.45)', transform: 'scale(1.12)' }}
          />
        )}
        {visibleImageSrc ? (
        <img
          src={visibleImageSrc}
          alt={imageAlt}
          data-ataturk-portrait
          className="absolute object-cover"
          style={{
            width: portraitWidth,
            height: portraitHeight,
            maxWidth: 'none',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            objectPosition: '50% 0%',
          }}
          onError={() => {
            if (imageSrc !== '/ataturk.jpg' && !useFallbackImage) {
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
      </div>

      {/* İçerik: etiket + alıntı + çizgi göstergesi */}
      <div
        data-ataturk-content
        className="relative flex flex-col min-w-0 min-h-0 overflow-hidden"
        style={{
          padding,
          gap,
          background: isNationalDay
            ? 'linear-gradient(135deg, #531320, #240911)'
            : 'linear-gradient(135deg, #1b2939, #0c1520)',
          borderLeft: horizontal ? `1px solid ${accent}40` : undefined,
          borderTop: horizontal ? undefined : `1px solid ${accent}40`,
        }}
      >
        {showLabel && (
          <p
            className="font-bold uppercase tracking-widest flex-shrink-0"
            style={{ fontSize: labelSize, lineHeight: 1.2, margin: 0, color: accent, textAlign: horizontal ? 'left' : 'center' }}
          >
            {label}
          </p>
        )}

        <div className="relative flex-1 min-h-0">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={message}
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              {/* Yeni söz kendi ölçümünü yapar; çıkan metnin ref'i kullanılmaz. */}
              <FittedMessage
                message={message}
                max={maxQuoteSize}
                min={minQuoteSize}
                watch={`${width}|${height}`}
                centered={!horizontal}
                isNationalDay={isNationalDay}
              />
            </motion.div>
          </AnimatePresence>
        </div>

        {showProgress && (
          <div className="flex gap-1 flex-shrink-0" aria-hidden="true">
            {Array.from({ length: quoteCount }, (_, i) => (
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
