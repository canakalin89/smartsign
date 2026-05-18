import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, UserCheck } from 'lucide-react';
import { useContainerScale } from '@/hooks/useContainerScale.jsx';
import { usePageVisibility } from '@/hooks/usePageVisibility.jsx';

export default function DutyStaffWidget({ dutyStaff }) {
  const { ref, px, width, height } = useContainerScale();
  const isPageVisible = usePageVisibility();
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const todayDate = `${year}-${month}-${day}`;
  const [currentAreaIdx, setCurrentAreaIdx] = useState(0);

  const dutyAreas = useMemo(() => {
    const duties = dutyStaff?.filter(s => s.date === todayDate) || [];
    const grouped = {};
    duties.forEach(d => {
      if (!grouped[d.area]) grouped[d.area] = [];
      grouped[d.area].push(d);
    });
    return Object.entries(grouped).map(([area, teachers]) => ({ area, teachers }));
  }, [dutyStaff, todayDate]);

  useEffect(() => {
    if (!isPageVisible || dutyAreas.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentAreaIdx(prev => (prev + 1) % dutyAreas.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [dutyAreas.length, isPageVisible]);

  if (dutyAreas.length === 0) {
    return (
      <div ref={ref} className="w-full h-full flex flex-col items-center justify-center text-center" style={{ padding: px(12) }}>
        <UserCheck style={{ width: px(34), height: px(34), color: '#94a3b8', marginBottom: px(8) }} aria-hidden="true" />
        <p className="font-black text-slate-800 leading-tight" style={{ fontSize: px(18) }}>Nöbet Yok</p>
        <p className="uppercase tracking-widest text-slate-400" style={{ fontSize: px(9), marginTop: px(4) }}>
          {now.toLocaleDateString('tr-TR')}
        </p>
      </div>
    );
  }

  const current = dutyAreas[currentAreaIdx];
  const teacherCount = Math.max(1, current.teachers.length);
  const compact = width > 0 && (width < 230 || height < 150);
  const areaFont = Math.max(12, Math.min(28, Math.round(width / 12)));
  const teacherFont = Math.max(
    compact ? 13 : 16,
    Math.min(34, Math.round(Math.min(width / 10, height / (teacherCount + 4))))
  );

  return (
    <div ref={ref} className="w-full h-full flex flex-col overflow-hidden" style={{ padding: px(compact ? 8 : 12), gap: px(compact ? 6 : 10) }}>
      <div className="flex items-center justify-between gap-2 flex-shrink-0">
        <p className="font-black uppercase tracking-widest text-slate-500 flex items-center gap-1.5 min-w-0" style={{ fontSize: px(compact ? 8 : 10) }}>
          <UserCheck style={{ width: px(compact ? 10 : 13), height: px(compact ? 10 : 13) }} aria-hidden="true" />
          <span className="leading-tight">Nöbetçi Öğretmen</span>
        </p>
        {!compact && (
          <p className="font-bold text-slate-400 tabular-nums flex-shrink-0" style={{ fontSize: px(9) }}>
            {now.toLocaleDateString('tr-TR')}
          </p>
        )}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={`duty-${currentAreaIdx}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="flex-1 min-h-0 flex flex-col items-center justify-center text-center overflow-hidden"
          style={{ gap: px(compact ? 6 : 10) }}
        >
          <div
            className="inline-flex items-center justify-center rounded-md border border-blue-100 bg-blue-50 text-blue-700 max-w-full"
            style={{ padding: `${px(4)} ${px(8)}`, gap: px(4) }}
          >
            <MapPin style={{ width: px(compact ? 10 : 13), height: px(compact ? 10 : 13) }} aria-hidden="true" />
            <span className="font-black leading-tight break-words" style={{ fontSize: areaFont }}>
              {current.area}
            </span>
          </div>

          <div className="flex flex-col items-center justify-center max-w-full" style={{ gap: px(3) }}>
            {current.teachers.map((teacher, i) => (
              <p
                key={i}
                className="font-black text-slate-800 leading-tight break-words"
                style={{ fontSize: teacherFont }}
              >
                {teacher.teacher_name}
              </p>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>

      {dutyAreas.length > 1 && (
        <div className="flex gap-1 justify-center flex-shrink-0" style={{ gap: px(4) }}>
          {dutyAreas.map((_, i) => (
            <motion.div
              key={i}
              className="rounded-full border border-slate-400"
              animate={{
                backgroundColor: i === currentAreaIdx ? '#1e293b' : 'transparent'
              }}
              style={{ width: px(6), height: px(6) }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
