import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, UserCheck } from 'lucide-react';
import { useContainerScale } from '@/hooks/useContainerScale.jsx';
import { usePageVisibility } from '@/hooks/usePageVisibility.jsx';

function clampNumber(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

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
  const safeWidth = width || 240;
  const safeHeight = height || 180;
  const widgetPadding = clampNumber(Math.round(safeWidth / 24), 8, 14);
  const widgetGap = clampNumber(Math.round(safeHeight / 28), 6, 12);
  const headerFont = clampNumber(Math.round(safeWidth / 34), 8, 10);
  const headerHeight = clampNumber(Math.round(safeHeight / 12), 18, 26);
  const areaFont = clampNumber(Math.round(Math.min(safeWidth / 15, safeHeight / 10)), 12, 22);
  const teacherFont = Math.max(
    18,
    Math.min(40, Math.round(Math.min(safeWidth / 8.5, (safeHeight - headerHeight - widgetGap * 3) / (teacherCount + 2.2))))
  );

  return (
    <div ref={ref} className="w-full h-full flex flex-col overflow-hidden" style={{ padding: widgetPadding, gap: widgetGap }}>
      <div className="flex items-center justify-center flex-shrink-0 overflow-hidden" style={{ height: headerHeight }}>
        <p
          className="font-black uppercase tracking-widest text-slate-500 flex items-center justify-center gap-1.5 min-w-0"
          style={{ fontSize: headerFont, lineHeight: 1, whiteSpace: 'nowrap' }}
        >
          <UserCheck style={{ width: headerFont + 3, height: headerFont + 3 }} aria-hidden="true" />
          <span>Nöbetçi Öğretmen</span>
        </p>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={`duty-${currentAreaIdx}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="flex-1 min-h-0 flex flex-col items-center justify-center text-center overflow-hidden"
          style={{ gap: widgetGap }}
        >
          <div
            className="inline-flex items-center justify-center rounded-md border-2 border-blue-200 bg-blue-600 text-white max-w-full order-2 shadow-sm"
            style={{ padding: `${Math.max(5, Math.round(widgetPadding / 2))}px ${Math.max(10, widgetPadding + 2)}px`, gap: Math.max(5, Math.round(widgetGap / 2)) }}
          >
            <MapPin style={{ width: clampNumber(areaFont + 1, 13, 20), height: clampNumber(areaFont + 1, 13, 20) }} aria-hidden="true" />
            <span className="font-black leading-tight break-words" style={{ fontSize: areaFont }}>
              {current.area}
            </span>
          </div>

          <div className="flex flex-col items-center justify-center max-w-full order-1" style={{ gap: 4 }}>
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
        <div className="flex gap-1 justify-center flex-shrink-0" style={{ gap: 4 }}>
          {dutyAreas.map((_, i) => (
            <motion.div
              key={i}
              className="rounded-full border border-slate-400"
              animate={{
                backgroundColor: i === currentAreaIdx ? '#1e293b' : 'transparent'
              }}
              style={{ width: 6, height: 6 }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
