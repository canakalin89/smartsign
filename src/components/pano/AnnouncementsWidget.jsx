import React, { useState, useEffect, useMemo, useLayoutEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useContainerScale } from '@/hooks/useContainerScale.jsx';

const PRIORITY_ORDER = { urgent: 0, important: 1, normal: 2 };

const PRIORITY_STYLES = {
  urgent:    { accent: '#dc2626', label: 'ACİL',    pulse: true  },
  important: { accent: '#ea580c', label: 'ÖNEMLİ',  pulse: false },
  normal:    { accent: '#475569', label: null,      pulse: false },
};

function sortAnnouncements(list) {
  return [...list].sort((a, b) => {
    const pa = PRIORITY_ORDER[a.priority] ?? PRIORITY_ORDER.normal;
    const pb = PRIORITY_ORDER[b.priority] ?? PRIORITY_ORDER.normal;
    if (pa !== pb) return pa - pb;
    const da = a.created_date ? new Date(a.created_date).getTime() : 0;
    const db = b.created_date ? new Date(b.created_date).getTime() : 0;
    return db - da;
  });
}

// Bir duyuru için gösterim süresi (ms)
function computeTotalMs(text, overflowPx) {
  const len = (text || '').length;
  if (overflowPx > 0) {
    // ~32 px/sn yumuşak kaydırma + başta 1.5sn + sonda 2sn dwell
    const scrollMs = Math.max(4000, Math.round((overflowPx / 32) * 1000));
    return scrollMs + 3500;
  }
  if (len <= 80) return 7000;
  if (len <= 200) return 11000;
  return 14000;
}

// İçeriği container yüksekliğine sığdırmak için font boyutunu seç
// (auto-fit: önce ideal font, gerekirse minimuma kadar küçült, sonra kaydır)
const FONT_STEPS = [28, 26, 24, 22, 20, 18, 17, 16, 15, 14, 13];

export default function AnnouncementsWidget({ announcements }) {
  const { ref, px, width: containerW, height: containerH } = useContainerScale();
  const measureRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [fontSize, setFontSize] = useState(22);
  const [overflowPx, setOverflowPx] = useState(0);

  const sorted = useMemo(() => {
    const active = (announcements || []).filter(a => a.is_active !== false);
    return sortAnnouncements(active);
  }, [announcements]);

  const current = sorted[currentIndex] || null;
  const priority = current?.priority || 'normal';
  const style = PRIORITY_STYLES[priority] || PRIORITY_STYLES.normal;
  const hasBadge = !!style.label;
  const showCounter = sorted.length > 1;

  // Otomatik font boyutu seçimi — gizli measure div ile dene
  useLayoutEffect(() => {
    if (!current?.content || containerH <= 0 || containerW <= 0) {
      setFontSize(Math.max(11, parseInt(px(22))));
      setOverflowPx(0);
      return;
    }
    const measure = measureRef.current;
    if (!measure) return;

    // Padding hesabı: üst/alt + sol/sağ
    const padV = Math.round(containerH * 0.06) + (showCounter ? Math.round(containerH * 0.08) : 0);
    const padH = priority !== 'normal' ? 28 : 22;
    const titleEstimatedH = current?.title ? parseInt(px(22)) + parseInt(px(8)) : 0;
    const availableH = Math.max(40, containerH - padV * 2 - 8 - titleEstimatedH);
    const availableW = Math.max(60, containerW - padH * 2);

    measure.style.width = `${availableW}px`;
    measure.style.fontFamily = 'Georgia, "Times New Roman", serif';
    measure.style.lineHeight = '1.45';
    measure.style.fontWeight = '500';
    measure.style.whiteSpace = 'pre-wrap';
    measure.style.wordBreak = 'break-word';
    measure.textContent = current.content;

    // Mümkün olan en büyük font seç (sığarsa)
    let chosen = FONT_STEPS[FONT_STEPS.length - 1];
    let neededOverflow = 0;
    for (const f of FONT_STEPS) {
      const size = Math.max(11, parseInt(px(f)));
      measure.style.fontSize = `${size}px`;
      if (measure.scrollHeight <= availableH) {
        chosen = f;
        neededOverflow = 0;
        break;
      }
      chosen = f; // şu anki en küçük denenen
      neededOverflow = measure.scrollHeight - availableH;
    }
    const finalSize = Math.max(11, parseInt(px(chosen)));
    setFontSize(`${finalSize}px`);
    setOverflowPx(neededOverflow > 8 ? neededOverflow : 0);
  }, [current?.content, current?.title, current?.id, containerH, containerW, priority, showCounter, px]);

  const totalMs = useMemo(
    () => computeTotalMs(current?.content, overflowPx),
    [current?.content, overflowPx]
  );

  // Zaman dolduğunda sonraki duyuruya geç
  useEffect(() => {
    if (sorted.length <= 1) return;
    if (!current) return;
    const t = setTimeout(() => {
      setCurrentIndex(prev => (prev + 1) % sorted.length);
    }, totalMs);
    return () => clearTimeout(t);
  }, [currentIndex, sorted.length, current, totalMs]);

  // Mevcut index güvenliği (duyurular silinirse)
  useEffect(() => {
    if (currentIndex >= sorted.length && sorted.length > 0) {
      setCurrentIndex(0);
    }
  }, [sorted.length, currentIndex]);

  if (sorted.length === 0) {
    return (
      <div ref={ref} className="w-full h-full flex items-center justify-center bg-stone-50" aria-live="polite">
        <p className="text-stone-400" style={{ fontSize: px(13) }}>Aktif duyuru yok</p>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className="w-full h-full flex flex-col overflow-hidden relative"
      style={{ background: '#fafaf9' }}
      role="status"
      aria-live="polite"
    >
      {/* Sol kenar öncelik şeridi — sadece urgent/important için */}
      {priority !== 'normal' && (
        <div
          className={`absolute top-0 bottom-0 left-0 z-10 ${style.pulse ? 'pano-urgent-pulse' : ''}`}
          style={{ width: px(5), background: style.accent }}
          aria-hidden="true"
        />
      )}

      {/* Gizli ölçüm div'i — font seçimi için */}
      <div
        ref={measureRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          visibility: 'hidden',
          pointerEvents: 'none',
          top: 0,
          left: 0,
          zIndex: -1,
        }}
      />

      {/* İçerik */}
      <div className="flex-1 relative overflow-hidden">
        {/* Öncelik rozeti — sağ üst köşede minimal */}
        {hasBadge && (
          <div
            className={`absolute top-0 right-0 z-20 font-bold uppercase ${style.pulse ? 'pano-urgent-pulse' : ''}`}
            style={{
              background: style.accent,
              color: '#ffffff',
              padding: `${px(3)} ${px(10)}`,
              fontSize: px(10),
              letterSpacing: '0.2em',
              borderBottomLeftRadius: px(6),
            }}
          >
            {style.label}
          </div>
        )}
        <AnimatePresence mode="wait">
          <motion.div
            key={current?.id || currentIndex}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="absolute inset-0 flex"
            style={{
              padding: `${px(20)} ${px(22)}`,
              paddingLeft: priority !== 'normal' ? px(28) : px(22),
            }}
          >
            <div className="flex-1 overflow-hidden" style={{ position: 'relative' }}>
              {/* Başlık */}
              {current?.title && (
                <p
                  className="font-bold"
                  style={{
                    fontFamily: 'Georgia, "Times New Roman", serif',
                    fontSize: Math.max(12, parseInt(px(16))),
                    lineHeight: 1.3,
                    color: '#0f172a',
                    marginBottom: px(6),
                    wordBreak: 'break-word',
                  }}
                >
                  {current.title}
                </p>
              )}
              <div
                key={`scroll-${current?.id || currentIndex}`}
                className={overflowPx > 0 ? 'pano-announcement-scroll' : ''}
                style={{
                  // CSS değişkeni keyframe için
                  ['--scroll-distance']: `-${overflowPx}px`,
                  animationDuration: overflowPx > 0 ? `${Math.max(4000, Math.round((overflowPx / 32) * 1000))}ms` : undefined,
                  animationDelay: overflowPx > 0 ? '1500ms' : undefined,
                  fontFamily: 'Georgia, "Times New Roman", serif',
                  color: '#0f172a',
                  fontSize: `${fontSize}px`,
                  lineHeight: 1.45,
                  fontWeight: 500,
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                }}
              >
                {current?.content}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Alt bilgi şeridi: progress bar + sayaç */}
      {showCounter && (
        <div
          className="flex-shrink-0 flex items-center"
          style={{
            background: '#0f172a0a',
            padding: `${px(6)} ${px(14)}`,
            gap: px(10),
          }}
        >
          {/* Progress bar */}
          <div
            className="flex-1 overflow-hidden rounded-full"
            style={{
              background: '#e2e8f0',
              height: px(4),
            }}
          >
            <div
              key={`progress-${current?.id}-${currentIndex}`}
              className="pano-progress-fill h-full rounded-full"
              style={{
                background: style.accent,
                animationDuration: `${totalMs}ms`,
              }}
            />
          </div>
          <span
            className="font-mono font-bold flex-shrink-0"
            style={{
              fontSize: px(11),
              color: '#475569',
              letterSpacing: '0.05em',
            }}
          >
            {currentIndex + 1}/{sorted.length}
          </span>
        </div>
      )}
    </div>
  );
}
