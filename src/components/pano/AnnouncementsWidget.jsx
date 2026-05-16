import React, { useState, useEffect, useMemo, useLayoutEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useContainerScale } from '@/hooks/useContainerScale.jsx';

const PRIORITY_ORDER = { urgent: 0, important: 1, normal: 2 };

const PRIORITY_STYLES = {
  urgent:    { accent: '#dc2626', label: 'ACİL',    pulse: true  },
  important: { accent: '#ea580c', label: 'ÖNEMLİ',  pulse: false },
  normal:    { accent: '#475569', label: null,      pulse: false },
};

const FONT_STEPS = [28, 26, 24, 22, 20, 18, 16, 14, 12];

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

function computeDisplayMs(text, needsScroll) {
  const len = (text || '').length;
  if (needsScroll) return 16000; // scroll gerekiyorsa daha uzun süre
  if (len <= 80) return 8000;
  if (len <= 200) return 12000;
  return 14000;
}

export default function AnnouncementsWidget({ announcements }) {
  const { ref, px, width: containerW, height: containerH } = useContainerScale();
  const measureRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [fontSize, setFontSize] = useState(22);
  const [needsScroll, setNeedsScroll] = useState(false);

  const sorted = useMemo(() => {
    const active = (announcements || []).filter(a => a.is_active !== false);
    return sortAnnouncements(active);
  }, [announcements]);

  const current = sorted[currentIndex] || null;
  const priority = current?.priority || 'normal';
  const style = PRIORITY_STYLES[priority] || PRIORITY_STYLES.normal;
  const hasBadge = !!style.label;
  const showDots = sorted.length > 1;

  // Font boyutunu container'a otomatik sığdır
  useLayoutEffect(() => {
    if (!current?.content || containerH <= 0 || containerW <= 0) {
      setFontSize(22);
      setNeedsScroll(false);
      return;
    }
    const measure = measureRef.current;
    if (!measure) return;

    measure.style.width = `${containerW}px`;
    measure.style.height = `${containerH}px`;
    measure.style.padding = `${px(20)} ${px(22)}`;
    measure.style.paddingLeft = priority !== 'normal' ? px(28) : px(22);
    measure.style.boxSizing = 'border-box';
    measure.style.overflow = 'hidden';
    measure.style.fontFamily = 'Georgia, "Times New Roman", serif';
    measure.style.lineHeight = '1.45';
    measure.style.fontWeight = '500';
    measure.style.whiteSpace = 'pre-wrap';
    measure.style.wordBreak = 'break-word';
    measure.textContent = current.content;

    let chosen = FONT_STEPS[FONT_STEPS.length - 1];
    let overflow = 0;
    for (const f of FONT_STEPS) {
      const size = Math.max(11, parseInt(px(f)));
      measure.style.fontSize = `${size}px`;
      if (measure.scrollHeight <= containerH) {
        chosen = f;
        overflow = 0;
        break;
      }
      chosen = f;
      overflow = measure.scrollHeight - containerH;
    }
    const finalSize = Math.max(11, parseInt(px(chosen)));
    setFontSize(finalSize);
    setNeedsScroll(overflow > 0);
  }, [current?.content, current?.id, containerH, containerW, priority, px]);

  const displayMs = useMemo(
    () => computeDisplayMs(current?.content, needsScroll),
    [current?.content, needsScroll]
  );

  // Otomatik geçiş
  useEffect(() => {
    if (sorted.length <= 1) return;
    if (!current) return;
    const t = setTimeout(() => {
      setCurrentIndex(prev => (prev + 1) % sorted.length);
    }, displayMs);
    return () => clearTimeout(t);
  }, [currentIndex, sorted.length, current, displayMs]);

  // Index güvenliği
  useEffect(() => {
    if (currentIndex >= sorted.length && sorted.length > 0) {
      setCurrentIndex(0);
    }
  }, [sorted.length, currentIndex]);

  if (sorted.length === 0) {
    return (
      <div ref={ref} className="w-full h-full flex items-center justify-center bg-stone-50">
        <p className="text-stone-400" style={{ fontSize: px(13) }}>Aktif duyuru yok</p>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className="w-full h-full flex flex-col overflow-hidden relative"
      style={{ background: '#fafaf9' }}
    >
      {/* Sol kenar öncelik şeridi */}
      {priority !== 'normal' && (
        <div
          className={`absolute top-0 bottom-0 left-0 z-10 ${style.pulse ? 'pano-urgent-pulse' : ''}`}
          style={{ width: px(5), background: style.accent }}
        />
      )}

      {/* Gizli ölçüm div'i */}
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

      {/* Öncelik rozeti — sağ üst köşe küçük nokta */}
      {hasBadge && (
        <div
          className="absolute top-0 right-0 z-20 flex items-center gap-1"
          style={{ padding: px(10) }}
        >
          <span
            className={`rounded-full ${style.pulse ? 'pano-urgent-pulse' : ''}`}
            style={{
              width: px(8),
              height: px(8),
              background: style.accent,
              display: 'inline-block',
            }}
          />
          <span
            className="font-bold uppercase"
            style={{
              fontSize: px(10),
              color: style.accent,
              letterSpacing: '0.15em',
            }}
          >
            {style.label}
          </span>
        </div>
      )}

      {/* İçerik */}
      <div className="flex-1 relative overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={current?.id || currentIndex}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="absolute inset-0 flex flex-col"
            style={{
              padding: `${px(20)} ${px(22)}`,
              paddingLeft: priority !== 'normal' ? px(28) : px(22),
            }}
          >
            <div
              className="flex-1 pano-scrollbar-hide"
              style={{
                overflowY: needsScroll ? 'auto' : 'hidden',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <p
                style={{
                  fontFamily: 'Georgia, "Times New Roman", serif',
                  color: '#0f172a',
                  fontSize: `${fontSize}px`,
                  lineHeight: 1.5,
                  fontWeight: 500,
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                  width: '100%',
                }}
              >
                {current?.content}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Alt nokta göstergesi */}
      {showDots && (
        <div
          className="flex-shrink-0 flex items-center justify-center"
          style={{
            padding: `${px(8)} 0`,
            gap: px(6),
          }}
        >
          {sorted.map((_, i) => (
            <span
              key={i}
              className="rounded-full transition-all"
              style={{
                width: px(6),
                height: px(6),
                background: i === currentIndex ? style.accent : '#cbd5e1',
                opacity: i === currentIndex ? 1 : 0.6,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
