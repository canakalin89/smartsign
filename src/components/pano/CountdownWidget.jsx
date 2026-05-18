import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Timer, Flag } from 'lucide-react';
import { useContainerScale } from '@/hooks/useContainerScale.jsx';
import { usePageVisibility } from '@/hooks/usePageVisibility.jsx';

function calcRemaining(targetDate) {
  const diff = new Date(targetDate).getTime() - new Date().getTime();
  if (diff <= 0) return null;
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff / 3600000) % 24),
    minutes: Math.floor((diff / 60000) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

function clampNumber(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function TimeBlock({ value, label, fontSize, labelSize, blockHeight, emphasis = false }) {
  return (
    <div className="flex flex-col items-center flex-1 min-w-0">
      <div
        className={`${emphasis ? 'bg-orange-500 border-orange-500 text-white' : 'bg-white/75 border-orange-100 text-slate-800'} border w-full flex items-center justify-center rounded-md shadow-sm`}
        style={{ minHeight: blockHeight }}
      >
        <span className="font-mono font-black tabular-nums leading-none" style={{ fontSize }}>
          {String(value).padStart(2, '0')}
        </span>
      </div>
      <span className="text-orange-500 uppercase tracking-widest font-black leading-none" style={{ fontSize: labelSize, marginTop: 5 }}>
        {label}
      </span>
    </div>
  );
}

export default function CountdownWidget({ settings, layoutMode }) {
  const { ref, width, height } = useContainerScale();
  const isPageVisible = usePageVisibility();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [remaining, setRemaining] = useState(null);

  const exams = useMemo(() => {
    const list = [];
    if (settings?.exams?.length) list.push(...settings.exams.filter(e => e.name && e.date));
    if (!list.length && settings?.exam_name && settings?.exam_date) {
      list.push({ name: settings.exam_name, date: settings.exam_date });
    }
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
  const finishedMessage = current?.finished_message?.trim() || 'Başladı';
  const safeWidth = width || 260;
  const safeHeight = height || 180;
  const ratio = safeWidth / Math.max(1, safeHeight);
  const compactWide = layoutMode === 'compactWide' || safeHeight < 135;
  const useStackedTimer = compactWide || ratio < 1.35 || safeWidth < 360;
  const padding = clampNumber(Math.round(Math.min(safeWidth, safeHeight) / 16), 8, 18);
  const headerFont = clampNumber(Math.round(safeWidth / 24), 10, 18);
  const labelFont = clampNumber(Math.round(safeWidth / 52), 7, 11);
  const blockHeight = clampNumber(Math.round((safeHeight - padding * 2 - headerFont - 34) * 0.58), 34, 86);
  const blockNumberFont = clampNumber(Math.round(Math.min(safeWidth / 13, blockHeight * 0.62)), 22, 48);
  const stackedDayHeight = clampNumber(Math.round((safeHeight - padding * 2 - headerFont - 46) * 0.45), 42, 92);
  const stackedUnitHeight = clampNumber(Math.round((safeHeight - padding * 2 - headerFont - stackedDayHeight - 48) * 0.7), 30, 58);
  const stackedDayFont = clampNumber(Math.round(Math.min(safeWidth / 5, stackedDayHeight * 0.62)), 32, 78);
  const stackedUnitFont = clampNumber(Math.round(Math.min(safeWidth / 10, stackedUnitHeight * 0.62)), 20, 42);

  return (
    <div ref={ref} className="w-full h-full flex flex-col overflow-hidden" style={{ padding, gap: clampNumber(Math.round(safeHeight / 28), 6, 12) }}>
      <div className="flex items-start justify-between gap-2 flex-shrink-0">
        <AnimatePresence mode="wait">
          <motion.div key={currentIndex} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="min-w-0">
            <p className="font-black text-slate-800 leading-tight break-words" style={{ fontSize: headerFont }}>
              {current?.name}
            </p>
            <p className="font-black uppercase tracking-widest text-orange-400 flex items-center gap-1 leading-none" style={{ fontSize: labelFont, marginTop: 5 }}>
              <Timer style={{ width: labelFont + 3, height: labelFont + 3 }} aria-hidden="true" />
              Geri Sayım
            </p>
          </motion.div>
        </AnimatePresence>
        {exams.length > 1 && !compactWide && (
          <div className="flex gap-1 flex-shrink-0" style={{ paddingTop: 3 }}>
            {exams.map((_, i) => (
              <div
                key={i}
                className={`rounded-full transition-all duration-500 ${i === currentIndex ? 'bg-orange-400' : 'bg-slate-200'}`}
                style={{ width: 6, height: 6 }}
              />
            ))}
          </div>
        )}
      </div>

      <div className="flex-1 min-h-0 flex items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full"
          >
            {remaining ? (
              useStackedTimer ? (
                <div className="w-full text-center" style={{ display: 'grid', gap: 8 }}>
                  <TimeBlock value={remaining.days} label="Gün" fontSize={stackedDayFont} labelSize={labelFont} blockHeight={stackedDayHeight} emphasis />
                  <div className="grid grid-cols-3" style={{ gap: 6 }}>
                    <TimeBlock value={remaining.hours} label="Saat" fontSize={stackedUnitFont} labelSize={labelFont} blockHeight={stackedUnitHeight} />
                    <TimeBlock value={remaining.minutes} label="Dakika" fontSize={stackedUnitFont} labelSize={labelFont} blockHeight={stackedUnitHeight} />
                    <TimeBlock value={remaining.seconds} label="Saniye" fontSize={stackedUnitFont} labelSize={labelFont} blockHeight={stackedUnitHeight} />
                  </div>
                </div>
              ) : (
                <div className="w-full flex items-end" style={{ gap: 6 }}>
                  <TimeBlock value={remaining.days} label="Gün" fontSize={blockNumberFont} labelSize={labelFont} blockHeight={blockHeight} />
                  <TimeBlock value={remaining.hours} label="Saat" fontSize={blockNumberFont} labelSize={labelFont} blockHeight={blockHeight} />
                  <TimeBlock value={remaining.minutes} label="Dak" fontSize={blockNumberFont} labelSize={labelFont} blockHeight={blockHeight} />
                  <TimeBlock value={remaining.seconds} label="Sn" fontSize={blockNumberFont} labelSize={labelFont} blockHeight={blockHeight} />
                </div>
              )
            ) : (
              <p className="text-center font-black text-slate-800 w-full inline-flex items-center justify-center gap-2" style={{ fontSize: headerFont + 4 }}>
                <Flag style={{ width: headerFont + 8, height: headerFont + 8 }} aria-hidden="true" />
                {finishedMessage}
              </p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
