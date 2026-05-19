import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Newspaper } from 'lucide-react';
import { useContainerScale } from '@/hooks/useContainerScale.jsx';
import { usePageVisibility } from '@/hooks/usePageVisibility.jsx';
import { fetchTrtEducationNews } from '@/lib/trtNewsFeed';

function clampNumber(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export default function NewsWidget({ layoutMode }) {
  const { ref, width, height } = useContainerScale();
  const isPageVisible = usePageVisibility();
  const [items, setItems] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [error, setError] = useState('');
  const [imageOk, setImageOk] = useState(true);

  useEffect(() => {
    if (!isPageVisible) return;
    let cancelled = false;
    const load = async () => {
      try {
        const news = await fetchTrtEducationNews();
        if (!cancelled) {
          setItems(news);
          setError('');
        }
      } catch (err) {
        if (!cancelled) setError(err?.message || 'Haberler alınamadı');
      }
    };
    load();
    const timer = setInterval(load, 10 * 60 * 1000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [isPageVisible]);

  useEffect(() => {
    if (!isPageVisible || items.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % items.length);
    }, 10000);
    return () => clearInterval(timer);
  }, [items.length, isPageVisible]);

  const current = items[currentIndex % Math.max(items.length, 1)];
  const title = current?.title || '';
  const summary = current?.summary || '';
  const hasImage = !!(current?.image && imageOk);
  const safeWidth = width || 280;
  const safeHeight = height || 180;
  const isCompactWide = layoutMode === 'compactWide' || safeHeight < 140;
  const isSmall = safeWidth < 300 || safeHeight < 175;
  const paddingX = clampNumber(Math.round(safeWidth / 18), 12, 24);
  const paddingY = clampNumber(Math.round(safeHeight / 12), 10, 22);
  const badgeFont = clampNumber(Math.round(safeWidth / 58), 7, 10);
  const titleFont = clampNumber(
    Math.round(Math.min(safeWidth / (isCompactWide ? 13 : 11), safeHeight / (isSmall ? 4.1 : 3.7))),
    isSmall ? 16 : 20,
    isCompactWide ? 28 : 38
  );
  const summaryFont = clampNumber(Math.round(Math.min(safeWidth / 32, safeHeight / 14)), 10, 14);
  const showSummary = !!summary && !isCompactWide && safeHeight >= 210;
  const showDots = !isCompactWide && safeHeight > 120 && items.length > 1;

  useEffect(() => {
    setImageOk(true);
  }, [current?.id]);

  if (!items.length && !error) {
    return (
      <div ref={ref} className="w-full h-full flex items-center justify-center bg-slate-900">
        <p className="text-slate-400 uppercase tracking-widest" style={{ fontSize: 11 }}>
          Haberler yükleniyor...
        </p>
      </div>
    );
  }

  if (error && !items.length) {
    return (
      <div ref={ref} className="w-full h-full flex flex-col items-center justify-center bg-slate-900" style={{ padding: 16 }}>
        <p className="text-slate-400 text-center" style={{ fontSize: 12 }}>{error}</p>
      </div>
    );
  }

  return (
    <div ref={ref} className="w-full h-full relative overflow-hidden" style={{ background: '#0f172a' }}>
      <AnimatePresence mode="wait">
        {hasImage && (
          <motion.div
            key={`bg-${current?.id || currentIndex}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, scale: 1.02 }}
            exit={{ opacity: 0 }}
            transition={{ opacity: { duration: 0.5 }, scale: { duration: 10, ease: 'linear' } }}
            className="absolute inset-0"
          >
            <img
              src={current.image}
              alt=""
              className="w-full h-full object-cover"
              onError={() => setImageOk(false)}
              loading="eager"
            />
            <div
              className="absolute inset-0"
              style={{
                background: 'linear-gradient(180deg, rgba(15,23,42,0.5) 0%, rgba(15,23,42,0.72) 48%, rgba(15,23,42,0.94) 100%)',
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {!hasImage && (
        <div className="absolute top-0 bottom-0 left-0" style={{ width: 4, background: '#dc2626' }} aria-hidden="true" />
      )}

      <div
        className="absolute z-10 font-black uppercase rounded-full inline-flex items-center"
        style={{
          top: paddingY * 0.65,
          left: paddingX,
          background: '#dc2626',
          color: '#ffffff',
          fontSize: badgeFont,
          letterSpacing: '0.16em',
          padding: `${Math.max(3, Math.round(badgeFont * 0.35))}px ${Math.max(8, badgeFont)}px`,
          gap: 4,
        }}
      >
        <Newspaper style={{ width: badgeFont + 3, height: badgeFont + 3 }} aria-hidden="true" />
        Haber
      </div>

      <div
        className="absolute inset-0 flex flex-col justify-end z-10"
        style={{
          padding: `${paddingY}px ${paddingX}px`,
          paddingBottom: showDots ? paddingY + 14 : paddingY,
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={current?.id || currentIndex}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.4 }}
          >
            <p
              className="font-black text-white"
              style={{
                fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
                fontSize: titleFont,
                lineHeight: isCompactWide ? 1.04 : 1.1,
                wordBreak: 'break-word',
                textShadow: hasImage ? '0 2px 12px rgba(0,0,0,0.72)' : 'none',
              }}
            >
              {title}
            </p>

            {showSummary && (
              <p
                className="text-slate-200/95"
                style={{
                  fontSize: summaryFont,
                  lineHeight: 1.28,
                  marginTop: 8,
                  textShadow: hasImage ? '0 1px 8px rgba(0,0,0,0.72)' : 'none',
                }}
              >
                {summary}
              </p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {showDots && (
        <div className="absolute z-20 flex items-center overflow-hidden max-w-full" style={{ bottom: 9, right: 12, gap: 5 }}>
          {items.map((_, i) => (
            <span
              key={i}
              className="rounded-full transition-all flex-shrink-0"
              style={{
                width: 5,
                height: 5,
                background: i === currentIndex ? '#ffffff' : 'rgba(255,255,255,0.35)',
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
