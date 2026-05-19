import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cake } from 'lucide-react';
import { useContainerScale } from '@/hooks/useContainerScale.jsx';
import { usePageVisibility } from '@/hooks/usePageVisibility.jsx';

export default function BirthdayWidget({ birthdays, settings }) {
  const { ref, px, width, height } = useContainerScale();
  const isPageVisible = usePageVisibility();
  const [currentIdx, setCurrentIdx] = useState(0);
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const today = `${month}-${day}`;

  const todayBirthdays = birthdays?.filter(b => {
    if (!b.birth_date) return false;
    const parts = b.birth_date.split('-');
    return `${parts[1]}-${parts[2]}` === today;
  }) || [];

  useEffect(() => {
    if (!isPageVisible || todayBirthdays.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIdx(prev => (prev + 1) % todayBirthdays.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [todayBirthdays.length, isPageVisible]);

  if (todayBirthdays.length === 0) {
    return (
      <div ref={ref} className="w-full h-full relative overflow-hidden">
        {settings?.logo_url && (
          <div
            className="absolute inset-0 bg-center bg-no-repeat pointer-events-none"
            style={{
              backgroundImage: `url(${settings.logo_url})`,
              backgroundSize: '60%',
              opacity: 0.18,
            }}
          />
        )}
        <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ padding: px(16) }}>
          <Cake style={{ width: px(52), height: px(52), color: '#f59e0b', marginBottom: px(8) }} aria-hidden="true" />
          <p className="font-medium text-slate-400 text-center" style={{ fontSize: px(14) }}>
            Bugün doğan öğrenci yok
          </p>
        </div>
      </div>
    );
  }

  const current = todayBirthdays[currentIdx];
  const safeWidth = width || 240;
  const safeHeight = height || 180;
  const isCompact = safeWidth < 210 || safeHeight < 145;
  const badgeSize = Math.max(42, Math.min(86, Math.round(Math.min(safeWidth * 0.22, safeHeight * 0.32))));
  const iconSize = Math.max(24, Math.round(badgeSize * 0.54));
  const nameFont = Math.max(18, Math.min(42, Math.round(Math.min(safeWidth * 0.105, safeHeight * 0.22))));
  const titleFont = Math.max(9, Math.min(14, Math.round(Math.min(safeWidth * 0.035, safeHeight * 0.08))));
  const messageFont = Math.max(11, Math.min(18, Math.round(Math.min(safeWidth * 0.045, safeHeight * 0.11))));

  return (
    <div ref={ref} className="w-full h-full flex flex-col overflow-hidden relative">
      {settings?.logo_url && (
        <div
          className="absolute inset-0 bg-center bg-no-repeat pointer-events-none z-0"
          style={{
            backgroundImage: `url(${settings.logo_url})`,
            backgroundSize: '55%',
            opacity: 0.18,
          }}
        />
      )}

      <div className="flex-shrink-0 flex justify-center relative z-10" style={{ padding: `${px(8)} ${px(12)} ${px(2)}` }}>
        <p className="font-black uppercase text-amber-700 flex items-center gap-1.5 text-center" style={{ fontSize: titleFont, lineHeight: 1.05 }}>
          <Cake style={{ width: titleFont + 3, height: titleFont + 3 }} aria-hidden="true" />
          Doğum Günü
        </p>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col justify-center relative z-10" style={{ padding: `${px(4)} ${px(12)} ${px(8)}` }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id || currentIdx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col items-center"
            style={{ gap: isCompact ? px(5) : px(8) }}
          >
            <div
              className="bg-amber-100 flex items-center justify-center rounded-xl shadow-sm border border-amber-200"
              style={{ width: badgeSize, height: badgeSize }}
            >
              <Cake style={{ width: iconSize, height: iconSize, color: '#d97706' }} aria-hidden="true" />
            </div>

            <div className="text-center">
              <p
                className="font-black text-slate-900 leading-none"
                style={{ fontSize: nameFont, overflowWrap: 'anywhere' }}
              >
                {current.name}
              </p>
              {!isCompact && (
                <p className="mt-2 font-black text-amber-700" style={{ fontSize: messageFont, lineHeight: 1.05 }}>
                  İyi ki doğdun!
                </p>
              )}
            </div>
          </motion.div>
        </AnimatePresence>

        {todayBirthdays.length > 1 && (
          <div className="flex gap-1 justify-center mt-3" style={{ gap: px(4) }}>
            {todayBirthdays.map((_, i) => (
              <motion.div
                key={i}
                className="rounded-full border border-slate-400"
                animate={{ backgroundColor: i === currentIdx ? '#1e293b' : 'transparent' }}
                style={{ width: px(6), height: px(6) }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
