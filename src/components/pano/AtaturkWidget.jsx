import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useContainerScale } from '@/hooks/useContainerScale.jsx';
import { useFitText } from '@/hooks/useFitText.jsx';
import { usePageVisibility } from '@/hooks/usePageVisibility.jsx';
import { ATATURK_PHOTO_SHARE, getAtaturkLayout } from '@/lib/ataturkLayout.js';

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
      imageSrc="/ataturk-dikey-acik.webp"
      horizontalImageSrc="/ataturk-yatay-acik.webp"
      imageAlt={nationalDay ? nationalDay.title : 'Atatürk'}
      isNationalDay={Boolean(nationalDay)}
      index={index}
      quoteCount={QUOTES.length}
    />
  );
}

function FittedMessage({ message, max, min, watch, isNationalDay }) {
  const fit = useFitText({ watch: message + '|' + watch, max, min, lineHeight: 1.12 });
  return (
    <div className="w-full h-full flex items-center min-h-0">
      <p
        ref={fit.ref}
        data-ataturk-message
        className="w-full"
        style={{
          color: isNationalDay ? '#45131a' : '#17202a',
          fontSize: fit.fontSize,
          fontWeight: 800,
          lineHeight: fit.lineHeight,
          maxHeight: '100%',
          margin: 0,
          overflowWrap: 'normal',
          textAlign: 'center',
          fontStyle: 'normal',
        }}
      >
        {isNationalDay ? message : '“' + message + '”'}
      </p>
    </div>
  );
}

// Tarih/söz döngüsünden bağımsız görünüm; aynı kart kısa/uzun metinlerle test edilir.
export function AtaturkCard({
  message,
  label = 'Atatürk Köşesi',
  imageSrc = '/ataturk-dikey-acik.webp',
  horizontalImageSrc = '/ataturk-yatay-acik.webp',
  imageAlt = 'Atatürk',
  isNationalDay = false,
  index = 0,
  quoteCount = QUOTES.length,
}) {
  const { ref, width, height } = useContainerScale();
  const [imgError, setImgError] = useState(false);
  const [useFallbackImage, setUseFallbackImage] = useState(false);

  const layout = getAtaturkLayout({ width, height, label, isNationalDay });
  const { horizontal } = layout;
  const selectedImageSrc = horizontal ? horizontalImageSrc : imageSrc;
  const visibleImageSrc = imgError ? null : (useFallbackImage ? '/ataturk.jpg' : selectedImageSrc);

  useEffect(() => {
    setImgError(false);
    setUseFallbackImage(false);
  }, [selectedImageSrc]);

  const accent = isNationalDay ? '#9f1239' : '#8a5d24';
  const panelBackground = isNationalDay ? '#fff7f2' : '#fffdf8';
  const bandPadY = Math.round(layout.labelSize * 0.45);

  return (
    <div
      ref={ref}
      data-ataturk-layout={horizontal ? 'horizontal' : 'stacked'}
      className="w-full h-full relative overflow-hidden flex"
      style={{
        background: panelBackground,
        flexDirection: horizontal ? 'row' : 'column',
      }}
    >
      <div
        data-ataturk-photo
        className="relative overflow-hidden flex-shrink-0"
        style={{
          width: horizontal ? Math.round(ATATURK_PHOTO_SHARE.horizontal * 100) + '%' : '100%',
          height: horizontal ? '100%' : Math.round(ATATURK_PHOTO_SHARE.stacked * 100) + '%',
        }}
      >
        {visibleImageSrc ? (
        <img
          src={visibleImageSrc}
          alt={imageAlt}
          data-ataturk-portrait
          data-ataturk-image-kind={horizontal ? 'landscape' : 'portrait'}
          className="absolute inset-0 w-full h-full object-cover"
          style={{
            objectPosition: horizontal ? '0% 12%' : '50% 0%',
          }}
          onError={() => {
            if (selectedImageSrc !== '/ataturk.jpg' && !useFallbackImage) {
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
            background: 'linear-gradient(135deg, #ffffff 0%, #f4eee3 55%, #e8dfd0 100%)',
          }}
        />
        )}
      </div>

      {/* Görselle yazı alanı arasındaki ayırıcı çizgi */}
      <div
        aria-hidden="true"
        className="flex-shrink-0"
        style={{
          width: horizontal ? layout.divider : '100%',
          height: horizontal ? '100%' : layout.divider,
          background: accent,
        }}
      />

      {/* Yazı alanı: opak düz zemin; etiket bandı + söz + ince ilerleme çizgisi */}
      <div
        data-ataturk-content
        className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden"
        style={{ background: panelBackground }}
      >
        {layout.showLabel && (
          <p
            data-ataturk-label
            className="font-extrabold uppercase flex-shrink-0 text-center"
            style={{
              fontSize: layout.labelSize,
              lineHeight: 1.2,
              letterSpacing: '0.1em',
              margin: 0,
              padding: bandPadY + 'px ' + layout.padX + 'px',
              color: '#ffffff',
              background: accent,
            }}
          >
            {label}
          </p>
        )}

        <div
          className="relative flex-1 min-h-0"
          style={{ margin: layout.padY + 'px ' + layout.padX + 'px' }}
        >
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
                max={layout.maxQuoteSize}
                min={layout.minQuoteSize}
                watch={width + '|' + height}
                isNationalDay={isNationalDay}
              />
            </motion.div>
          </AnimatePresence>
        </div>

        {layout.showProgress && (
          <div
            className="flex gap-1 flex-shrink-0"
            aria-hidden="true"
            style={{ padding: '0 ' + layout.padX + 'px ' + Math.max(4, layout.padY) + 'px' }}
          >
            {Array.from({ length: quoteCount }, (_, i) => (
              <div
                key={i}
                className="flex-1 rounded-full"
                style={{
                  height: 2,
                  background: i === index ? 'rgba(23,32,42,0.82)' : 'rgba(23,32,42,0.18)',
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
