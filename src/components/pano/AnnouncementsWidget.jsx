import React, { useState, useEffect, useMemo, useCallback, useLayoutEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Megaphone } from 'lucide-react';
import { useContainerScale } from '@/hooks/useContainerScale.jsx';
import { usePageVisibility } from '@/hooks/usePageVisibility.jsx';
import { ANNOUNCEMENT_DISPLAY_MS, getAnnouncementFrame, getAnnouncementDuration } from '@/lib/announcementLayout';

function sortAnnouncements(list) {
  return [...list].sort((a, b) => {
    const da = a.created_date ? new Date(a.created_date).getTime() : 0;
    const db = b.created_date ? new Date(b.created_date).getTime() : 0;
    return db - da;
  });
}

// Sabit okuma alanını izler. Her yeni duyuru kendi ref'iyle ölçülür.
function FittedAnnouncement({ content, messageKey, visible, repeat, onReady }) {
  const viewportRef = useRef(null);
  const textRef = useRef(null);
  const [fit, setFit] = useState({ font: 14, distance: 0, measured: false });

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const text = textRef.current;
    if (!viewport || !text) return undefined;
    let frame;
    let disposed = false;
    const measure = () => {
      if (disposed || !viewport.clientWidth || !viewport.clientHeight) return;
      const min = viewport.clientWidth < 150 || viewport.clientHeight < 85 ? 10 : 14;
      let low = min;
      let high = Math.max(min, Math.min(112, Math.floor(Math.min(viewport.clientWidth * 0.4, viewport.clientHeight / 1.16))));
      // Normal sözcükleri sırf yazıyı büyütmek için harflerinden bölme.
      // URL/çok uzun kesintisiz dizilerde güvenli satır kırılması açık kalır.
      const context = document.createElement('canvas').getContext('2d');
      if (context) {
        context.font = '750 100px ' + getComputedStyle(text).fontFamily;
        const words = content.split(/\s+/u).filter(word => word.length <= 24 && !/[:/@_]/u.test(word));
        const longest = Math.max(0, ...words.map(word => context.measureText(word).width));
        if (longest) high = Math.max(min, Math.min(high, Math.floor(viewport.clientWidth * 99 / longest)));
      }
      let font = min;
      // İkili arama: az sayıda ölçümle sığan en büyük yazıyı bul.
      while (low <= high) {
        const candidate = Math.floor((low + high) / 2);
        text.style.fontSize = candidate + 'px';
        if (text.scrollHeight <= viewport.clientHeight && text.scrollWidth <= viewport.clientWidth) {
          font = candidate;
          low = candidate + 1;
        } else high = candidate - 1;
      }
      text.style.fontSize = font + 'px';
      const distance = Math.max(0, Math.ceil(text.scrollHeight - viewport.clientHeight));
      setFit(prev => prev.font === font && prev.distance === distance && prev.measured
        ? prev : { font, distance, measured: true });
    };
    const schedule = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(measure); };
    measure();
    const observer = new ResizeObserver(schedule);
    observer.observe(viewport);
    document.fonts?.ready.then(() => { if (!disposed) schedule(); });
    document.fonts?.addEventListener('loadingdone', schedule);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.fonts?.removeEventListener('loadingdone', schedule);
    };
  }, [content]);

  const duration = getAnnouncementDuration(fit.distance);
  useLayoutEffect(() => {
    // Boyut değişiminde kaydırmayı yeni okuma alanının başından başlat.
    textRef.current?.getAnimations().forEach(animation => { animation.currentTime = 0; });
  }, [fit.font, fit.distance]);
  useEffect(() => {
    if (fit.measured) onReady?.(messageKey, duration);
  }, [duration, fit.measured, messageKey, onReady]);

  return (
    <div ref={viewportRef} data-announcement-viewport className="w-full h-full min-h-0 min-w-0 overflow-hidden flex"
      style={{ alignItems: fit.distance ? 'flex-start' : 'center' }}>
      <p ref={textRef} data-announcement-text data-scroll-distance={fit.distance} data-display-ms={duration}
        className={fit.distance ? 'pano-announcement-scroll' : undefined}
        style={{
          width: '100%', flexShrink: 0, margin: 0, fontSize: fit.font, lineHeight: 1.16,
          fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif', fontWeight: 750,
          color: '#172536', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', textAlign: 'center',
          visibility: fit.measured ? 'visible' : 'hidden',
          '--scroll-distance': '-' + fit.distance + 'px', animationDuration: (duration - 500) / 1000 + 's',
          animationIterationCount: repeat ? 'infinite' : 1,
          animationPlayState: visible ? 'running' : 'paused',
        }}>{content}</p>
    </div>
  );
}

export function AnnouncementCard({ content, messageKey = content, position = 1, total = 1, visible = true, onReady }) {
  const { ref, width, height } = useContainerScale();
  const frame = getAnnouncementFrame(width, height, total);
  return (
    <div ref={ref} data-announcement-card className="w-full h-full min-h-0 flex flex-col overflow-hidden"
      style={{ background: '#fffdf9', borderLeft: '3px solid #d97706' }}>
      {frame.header && (
        <div data-announcement-header className="flex items-center justify-between flex-shrink-0"
          style={{ gap: 8, padding: '7px ' + frame.paddingX + 'px', background: '#fff4df', color: '#92400e', borderBottom: '1px solid #f5e5c9' }}>
          <span className="flex items-center gap-2 font-bold" style={{ fontSize: 12, letterSpacing: '0.08em' }}>
            <Megaphone size={16} aria-hidden="true" />DUYURULAR
          </span>
          {total > 1 && <span style={{ fontSize: 11, fontWeight: 600, whiteSpace: 'nowrap' }}>{position} / {total}</span>}
        </div>
      )}
      <div className="flex-1 min-h-0 min-w-0" style={{ padding: frame.paddingY + 'px ' + frame.paddingX + 'px' }}>
        <div className="relative w-full h-full">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={messageKey} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
              <FittedAnnouncement content={content} messageKey={messageKey} visible={visible} repeat={total <= 1} onReady={onReady} />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      {frame.footer && (
        <div data-announcement-footer className="flex-shrink-0 flex items-center justify-center" aria-hidden="true"
          style={{ height: 16, paddingBottom: 6, gap: 5, color: '#92400e' }}>
          {total <= 7 ? Array.from({ length: total }, (_, i) => (
            <span key={i} style={{ width: i === position - 1 ? 16 : 5, height: 5, borderRadius: 4,
              background: i === position - 1 ? '#b45309' : '#e5d4bc' }} />
          )) : <span style={{ fontSize: 10 }}>{position} / {total}</span>}
        </div>
      )}
    </div>
  );
}

export default function AnnouncementsWidget({ announcements }) {
  const isPageVisible = usePageVisibility();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [reading, setReading] = useState(null);
  const sorted = useMemo(() => sortAnnouncements((announcements || []).filter(a => a.is_active !== false)), [announcements]);
  const current = sorted[currentIndex] || sorted[0];
  const position = sorted[currentIndex] ? currentIndex + 1 : 1;
  const messageKey = current ? (current.id || position) + ':' + (current.content || '') : 'empty';
  const onReady = useCallback((key, duration) => {
    setReading(prev => prev?.key === key && prev.duration === duration ? prev : { key, duration });
  }, []);
  const duration = reading?.key === messageKey ? reading.duration : null;

  useEffect(() => {
    if (!isPageVisible || sorted.length <= 1 || !duration) return undefined;
    // Kayan uzun metnin son satırı okunmadan geçiş yapma.
    const timer = setTimeout(() => setCurrentIndex(prev => (prev + 1) % sorted.length), Math.max(ANNOUNCEMENT_DISPLAY_MS, duration));
    return () => clearTimeout(timer);
  }, [messageKey, sorted.length, duration, isPageVisible]);

  useEffect(() => {
    if (currentIndex >= sorted.length) setCurrentIndex(0);
  }, [sorted.length, currentIndex]);

  return <AnnouncementCard content={current?.content || 'Aktif duyuru yok'} messageKey={messageKey}
    position={position} total={sorted.length} visible={isPageVisible} onReady={onReady} />;
}
