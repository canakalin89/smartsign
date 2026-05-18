import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Timer, Flag } from 'lucide-react';
import { useContainerScale } from '@/hooks/useContainerScale.jsx';
import { usePageVisibility } from '@/hooks/usePageVisibility.jsx';
import { isCompactLayoutMode } from '@/lib/widgetLayout';

function calcRemaining(targetDate) {
  const diff = new Date(targetDate).getTime() - new Date().getTime();
  if (diff <= 0) return null;
  return {
    days:    Math.floor(diff / 86400000),
    hours:   Math.floor((diff / 3600000) % 24),
    minutes: Math.floor((diff / 60000) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

function TimeBlock({ value, label, px, compact = false }) {
  return (
    <div className="flex flex-col items-center flex-1 min-w-0">
      <div
        className="bg-white/70 border border-slate-200 w-full flex items-center justify-center rounded-lg shadow-sm"
        style={{ padding: `${px(compact ? 4 : 10)} 0`, minHeight: px(compact ? 30 : 54) }}
      >
        <span className="font-mono font-black tabular-nums text-slate-800 leading-none" style={{ fontSize: px(compact ? 20 : 32) }}>
          {String(value).padStart(2, '0')}
        </span>
      </div>
      <span className="text-slate-500 uppercase tracking-widest font-bold" style={{ fontSize: px(compact ? 6 : 8), marginTop: px(compact ? 2 : 4) }}>
        {label}
      </span>
    </div>
  );
}

export default function CountdownWidget({ settings, layoutMode }) {
  const { ref, px } = useContainerScale();
  const isPageVisible = usePageVisibility();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [remaining, setRemaining] = useState(null);

  const exams = useMemo(() => {
    const list = [];
    if (settings?.exams?.length) list.push(...settings.exams.filter(e => e.name && e.date));
    if (!list.length && settings?.exam_name && settings?.exam_date)
      list.push({ name: settings.exam_name, date: settings.exam_date });
    return list.filter(e => new Date(e.date) > new Date());
  }, [settings]);

  useEffect(() => {
    if (!isPageVisible || exams.length <= 1) return;
    const t = setInterval(() => setCurrentIndex(prev => (prev + 1) % exams.length), 17000);
    return () => clearInterval(t);
  }, [exams.length, isPageVisible]);

  useEffect(() => {
    const target = exams[currentIndex];
    if (!target) { setRemaining(null); return; }
    setRemaining(calcRemaining(target.date));
    if (!isPageVisible) return;
    const t = setInterval(() => {
      setRemaining(calcRemaining(target.date));
    }, 1000);
    return () => clearInterval(t);
  }, [currentIndex, exams, isPageVisible]);

  if (exams.length === 0) return <div ref={ref} className="w-full h-full" />;

  const current = exams[currentIndex];
  const isCompactMode = isCompactLayoutMode(layoutMode);
  const isCompactWide = layoutMode === 'compactWide';

  return (
    <div ref={ref} className="w-full h-full flex flex-col overflow-hidden" style={{ padding: px(isCompactWide ? 7 : 12) }}>
      <div className="flex items-center justify-between flex-shrink-0" style={{ marginBottom: px(isCompactWide ? 4 : 8) }}>
        <AnimatePresence mode="wait">
          <motion.div key={currentIndex} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="min-w-0">
            <p className="font-black text-slate-800 leading-tight truncate" style={{ fontSize: px(isCompactMode ? 12 : 16) }}>{current?.name}</p>
            <p className="font-semibold uppercase tracking-widest text-orange-400 flex items-center gap-1" style={{ fontSize: px(7) }}>
              <Timer style={{ width: px(9), height: px(9) }} aria-hidden="true" />
              Geri Sayım
            </p>
          </motion.div>
        </AnimatePresence>
        {exams.length > 1 && !isCompactWide && (
          <div className="flex gap-1 flex-shrink-0 ml-2">
            {exams.map((_, i) => (
              <div key={i} className={`rounded-full transition-all duration-500 ${i === currentIndex ? 'bg-orange-400' : 'bg-slate-200'}`}
                style={{ width: px(6), height: px(6) }} />
            ))}
          </div>
        )}
      </div>

      <div className="flex-1 flex items-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full flex items-end"
            style={{ gap: px(isCompactWide ? 3 : 6) }}
          >
            {remaining ? (
              <>
                <TimeBlock value={remaining.days}    label="Gün"  px={px} compact={isCompactWide} />
                {!isCompactWide && <span className="text-slate-300 font-black flex-shrink-0" style={{ fontSize: px(22), paddingBottom: px(18) }}>:</span>}
                <TimeBlock value={remaining.hours}   label="Saat" px={px} compact={isCompactWide} />
                {!isCompactWide && <span className="text-slate-300 font-black flex-shrink-0" style={{ fontSize: px(22), paddingBottom: px(18) }}>:</span>}
                <TimeBlock value={remaining.minutes} label="Dak"  px={px} compact={isCompactWide} />
                {!isCompactWide && <span className="text-slate-300 font-black flex-shrink-0" style={{ fontSize: px(22), paddingBottom: px(18) }}>:</span>}
                <TimeBlock value={remaining.seconds} label="Sn"   px={px} compact={isCompactWide} />
              </>
            ) : (
              <p className="text-center font-black text-slate-800 w-full inline-flex items-center justify-center gap-2" style={{ fontSize: px(20) }}>
                <Flag style={{ width: px(22), height: px(22) }} aria-hidden="true" />
                Sınav Başladı
              </p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
