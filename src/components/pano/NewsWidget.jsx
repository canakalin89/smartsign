import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Newspaper } from 'lucide-react';
import { useContainerScale } from '@/hooks/useContainerScale.jsx';
import { usePageVisibility } from '@/hooks/usePageVisibility.jsx';
import { fetchTrtEducationNews } from '@/lib/trtNewsFeed';
import { isCompactLayoutMode } from '@/lib/widgetLayout';

const TITLE_STEPS = [40, 36, 32, 28, 26, 24, 22, 20, 18, 16];

export default function NewsWidget({ gridSize, layoutMode }) {
  const { ref, px } = useContainerScale();
  const isPageVisible = usePageVisibility();
  const measureRef = useRef(null);
  const [items, setItems] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [error, setError] = useState('');
  const [titleFontSize, setTitleFontSize] = useState(28);
  const [containerH, setContainerH] = useState(0);
  const [containerW, setContainerW] = useState(0);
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

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      setContainerH(el.clientHeight);
      setContainerW(el.clientWidth);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const current = items[currentIndex % Math.max(items.length, 1)];
  const title = current?.title || '';
  const summary = current?.summary || '';
  const hasImage = !!(current?.image && imageOk);
  const isCompactMode = isCompactLayoutMode(layoutMode);
  const isCompactWide = layoutMode === 'compactWide';

  useEffect(() => {
    setImageOk(true);
  }, [current?.id]);

  const showSummary = !!summary && containerH > (isCompactWide ? 54 : 80);
  const showDots = !isCompactWide && containerH > 100 && items.length > 1;

  useLayoutEffect(() => {
    if (!title || containerH <= 0 || containerW <= 0) {
      setTitleFontSize(px(24));
      return;
    }
    const measure = measureRef.current;
    if (!measure) return;

    const padH = isCompactWide ? Math.round(containerW * 0.04) : Math.round(containerW * 0.05);
    const availableW = Math.max(60, containerW - padH * 2);
    // Başlığın alacağı maksimum dikey alan: alttaki özet için dinamik rezerve.
    const descRatio = showSummary ? (isCompactWide ? 0.2 : 0.28) : 0.12;
    const reservedDesc = Math.round(containerH * descRatio);
    const availableH = Math.max(isCompactWide ? 28 : 48, containerH - reservedDesc - Math.round(containerH * (isCompactWide ? 0.1 : 0.18)));

    measure.style.width = `${availableW}px`;
    measure.style.fontFamily = 'Georgia, "Times New Roman", serif';
    measure.style.lineHeight = isCompactWide ? '1.08' : '1.15';
    measure.style.fontWeight = '900';
    measure.style.wordBreak = 'break-word';
    measure.textContent = title;

    let chosen = TITLE_STEPS[TITLE_STEPS.length - 1];
    for (const f of TITLE_STEPS) {
      measure.style.fontSize = `${px(f)}px`;
      if (measure.scrollHeight <= availableH) {
        chosen = f;
        break;
      }
      chosen = f;
    }
    setTitleFontSize(px(chosen));
  }, [title, summary, containerH, containerW, px, isCompactWide, showSummary, gridSize?.w, gridSize?.h]);

  if (!items.length && !error) {
    return (
      <div
        ref={ref}
        className="w-full h-full flex items-center justify-center bg-slate-900"
      >
        <p className="text-slate-400 uppercase tracking-widest" style={{ fontSize: px(11) }}>
          Haberler yükleniyor…
        </p>
      </div>
    );
  }

  if (error && !items.length) {
    return (
      <div
        ref={ref}
        className="w-full h-full flex flex-col items-center justify-center bg-slate-900"
        style={{ padding: px(16) }}
      >
        <p className="text-slate-400 text-center" style={{ fontSize: px(12) }}>{error}</p>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className="w-full h-full relative overflow-hidden"
      style={{ background: '#0f172a' }}
    >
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

      <AnimatePresence mode="wait">
        {hasImage && (
          <motion.div
            key={`bg-${current?.id || currentIndex}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, scale: 1.02 }}
            exit={{ opacity: 0 }}
            transition={{ opacity: { duration: 0.6 }, scale: { duration: 10, ease: 'linear' } }}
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
                background: 'linear-gradient(180deg, rgba(15,23,42,0.45) 0%, rgba(15,23,42,0.65) 45%, rgba(15,23,42,0.92) 100%)',
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {!hasImage && (
        <div
          className="absolute top-0 bottom-0 left-0"
          style={{ width: px(4), background: '#dc2626' }}
          aria-hidden="true"
        />
      )}

      <div
        className="absolute z-10 font-bold uppercase rounded-full inline-flex items-center"
        style={{
          top: px(isCompactWide ? 7 : 12),
          left: px(isCompactWide ? 7 : 12),
          background: '#dc2626',
          color: '#ffffff',
          fontSize: px(isCompactWide ? 7 : 9),
          letterSpacing: '0.18em',
          padding: `${px(isCompactWide ? 2 : 3)} ${px(isCompactWide ? 6 : 9)}`,
          gap: px(4),
        }}
      >
        <Newspaper style={{ width: px(isCompactWide ? 8 : 10), height: px(isCompactWide ? 8 : 10) }} aria-hidden="true" />
        Haber
      </div>

      <div
        className="absolute inset-0 flex flex-col justify-end z-10 pano-scrollbar-hide"
        style={{ padding: isCompactWide ? `${px(8)} ${px(10)}` : `${px(18)} ${px(20)}` }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={current?.id || currentIndex}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.45 }}
          >
            <p
              className="font-black text-white"
              style={{
                fontFamily: 'Georgia, "Times New Roman", serif',
                fontSize: `${titleFontSize}px`,
                lineHeight: isCompactWide ? 1.08 : 1.15,
                wordBreak: 'break-word',
                textShadow: hasImage ? '0 2px 12px rgba(0,0,0,0.7)' : 'none',
              }}
            >
              {title}
            </p>

            {showSummary && (
              <p
                className="text-slate-200/95 mt-2"
                style={{
                  fontSize: px(isCompactMode ? 10 : 13),
                  lineHeight: isCompactWide ? 1.18 : 1.4,
                  textShadow: hasImage ? '0 1px 8px rgba(0,0,0,0.7)' : 'none',
                }}
              >
                {summary}
              </p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {showDots && (
        <div
          className="absolute z-10 flex items-center overflow-x-auto max-w-full"
          style={{ bottom: px(10), right: px(12), gap: px(5) }}
        >
          {items.map((_, i) => (
            <span
              key={i}
              className="rounded-full transition-all flex-shrink-0"
              style={{
                width: px(5),
                height: px(5),
                background: i === currentIndex ? '#ffffff' : 'rgba(255,255,255,0.35)',
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
