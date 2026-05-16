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

// İçerik uzunluğuna göre toplam süre (ms) ve kaydırma süresi
function computeTiming(text, overflowPx) {
  const len = (text || '').length;
  if (overflowPx > 0) {
    // ~30 px/sn yumuşak kaydırma + 4 sn dwell
    const scrollMs = Math.max(4000, Math.round(overflowPx / 30 * 1000));
    return { scrollMs, totalMs: scrollMs + 4000 };
  }
  if (len <= 80) return { scrollMs: 0, totalMs: 7000 };
  if (len <= 200) return { scrollMs: 0, totalMs: 11000 };
  return { scrollMs: 0, totalMs: 14000 };
}

export default function AnnouncementsWidget({ announcements }) {
  const { ref, px } = useContainerScale();
  const contentScrollRef = useRef(null);
  const contentInnerRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [overflowPx, setOverflowPx] = useState(0);

  const sorted = useMemo(() => {
    const active = (announcements || []).filter(a => a.is_active !== false);
    return sortAnnouncements(active);
  }, [announcements]);

  const current = sorted[currentIndex] || null;
  const priority = current?.priority || 'normal';
  const style = PRIORITY_STYLES[priority] || PRIORITY_STYLES.normal;
  const hasBadge = !!style.label;

  // Overflow ölçümü — içerik değişince yeniden ölç
  useLayoutEffect(() => {
    setOverflowPx(0);
    if (!contentScrollRef.current || !contentInnerRef.current) return;
    // Layout'un oturmasını bekle
    const id = requestAnimationFrame(() => {
      const scroll = contentScrollRef.current;
      const inner = contentInnerRef.current;
      if (!scroll || !inner) return;
      const diff = inner.scrollHeight - scroll.clientHeight;
      setOverflowPx(diff > 6 ? diff : 0);
    });
    return () => cancelAnimationFrame(id);
  }, [currentIndex, current?.content, sorted.length]);

  const { scrollMs, totalMs } = useMemo(
    () => computeTiming(current?.content, overflowPx),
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

  const showCounter = sorted.length > 1;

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
          className={`absolute top-0 bottom-0 left-0 ${style.pulse ? 'pano-urgent-pulse' : ''}`}
          style={{ width: px(5), background: style.accent }}
          aria-hidden="true"
        />
      )}

      {/* İçerik */}
      <div className="flex-1 relative overflow-hidden">
        {/* Öncelik rozeti — sağ üst köşede minimal */}
        {hasBadge && (
          <div
            className={`absolute top-0 right-0 z-10 font-bold uppercase ${style.pulse ? 'pano-urgent-pulse' : ''}`}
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
            style={{ padding: `${px(20)} ${px(22)}`, paddingLeft: priority !== 'normal' ? px(28) : px(22) }}
          >
            <div
              ref={contentScrollRef}
              className="flex-1 overflow-hidden"
              style={{ position: 'relative' }}
            >
              <div
                ref={contentInnerRef}
                className={overflowPx > 0 ? 'pano-announcement-scroll' : ''}
                style={{
                  // CSS değişkenleri keyframe için
                  ['--scroll-distance']: `-${overflowPx}px`,
                  animationDuration: overflowPx > 0 ? `${scrollMs}ms` : undefined,
                  fontFamily: 'Georgia, "Times New Roman", serif',
                  color: '#0f172a',
                  fontSize: px(22),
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
