import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useContainerScale } from '@/hooks/useContainerScale.jsx';
import { useFitText } from '@/hooks/useFitText.jsx';
import { usePageVisibility } from '@/hooks/usePageVisibility.jsx';
import { isCompactLayoutMode } from '@/lib/widgetLayout';

const PRIORITY_ORDER = { urgent: 0, important: 1, high: 1, normal: 2 };

const PRIORITY_STYLES = {
  urgent:    { accent: '#dc2626', label: 'ACİL',    pulse: true  },
  important: { accent: '#ea580c', label: 'ÖNEMLİ',  pulse: false },
  high:      { accent: '#ea580c', label: 'ÖNEMLİ',  pulse: false },
  normal:    { accent: '#475569', label: null,      pulse: false },
};

const DISPLAY_MS = 10000;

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

function clampNumber(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export default function AnnouncementsWidget({ announcements, gridSize, layoutMode }) {
  const { ref, px, width, height } = useContainerScale();
  const isPageVisible = usePageVisibility();
  const [currentIndex, setCurrentIndex] = useState(0);

  const sorted = useMemo(() => {
    const active = (announcements || []).filter(a => a.is_active !== false);
    return sortAnnouncements(active);
  }, [announcements]);

  const current = sorted[currentIndex] || null;
  const priority = current?.priority || 'normal';
  const style = PRIORITY_STYLES[priority] || PRIORITY_STYLES.normal;
  const hasBadge = !!style.label;
  const showDots = sorted.length > 1;
  const isCompactMode = isCompactLayoutMode(layoutMode);
  const isCompactWide = layoutMode === 'compactWide';
  const isShort = height > 0 && height < 190;
  const showBadgeLabel = hasBadge && !isCompactWide && !isShort;
  const showCompactBadge = hasBadge && (isCompactWide || isShort);
  const maxReadableFont = clampNumber(
    Math.round(Math.min(width > 0 ? width / 12 : 22, height > 0 ? height / (isCompactWide || isShort ? 3.2 : 3.8) : 22)),
    isCompactWide ? 13 : 18,
    isCompactWide ? 22 : 32
  );
  const textFit = useFitText({
    watch: `${current?.id || currentIndex}|${current?.content || ''}|${layoutMode}|${width}|${height}|${gridSize?.w || 0}x${gridSize?.h || 0}`,
    max: maxReadableFont,
    min: isCompactWide ? 10 : isCompactMode ? 12 : 14,
    lineHeight: isCompactWide || isShort ? 1.08 : 1.12,
  });

  useEffect(() => {
    if (!isPageVisible || sorted.length <= 1) return;
    if (!current) return;
    const t = setTimeout(() => {
      setCurrentIndex(prev => (prev + 1) % sorted.length);
    }, DISPLAY_MS);
    return () => clearTimeout(t);
  }, [currentIndex, sorted.length, current, isPageVisible]);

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

      {/* Öncelik rozeti */}
      {showBadgeLabel && (
        <div
          className="absolute top-0 right-0 z-20 flex items-center gap-1"
          style={{ padding: px(8) }}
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

      {showCompactBadge && (
        <div
          className={`absolute top-2 right-2 z-20 rounded-full ${style.pulse ? 'pano-urgent-pulse' : ''}`}
          style={{ width: px(8), height: px(8), background: style.accent }}
        />
      )}

      {/* İçerik — kısa pano metni, uzaktan okunabilir */}
      <div className="flex-1 relative overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={current?.id || currentIndex}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="absolute inset-0 flex items-center justify-center pano-scrollbar-hide"
            style={{
              padding: isCompactWide || isShort ? `${px(8)} ${px(12)}` : `${px(16)} ${px(22)}`,
              paddingLeft: priority !== 'normal' ? (isCompactWide || isShort ? px(14) : px(28)) : (isCompactWide || isShort ? px(12) : px(22)),
              paddingBottom: showDots && !isCompactWide ? px(18) : (isCompactWide || isShort ? px(8) : px(16)),
              overflow: 'hidden',
            }}
          >
            <p
              ref={textFit.ref}
              style={{
                fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
                color: '#0f172a',
                fontSize: `${textFit.fontSize}px`,
                lineHeight: textFit.lineHeight,
                fontWeight: 800,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                width: '100%',
                maxHeight: '100%',
                overflow: 'hidden',
                textAlign: 'center',
              }}
            >
              {current?.content}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Alt nokta göstergesi */}
      {showDots && !isCompactWide && (
        <div
          className="absolute bottom-2 left-0 right-0 z-20 flex items-center justify-center pointer-events-none"
          style={{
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
