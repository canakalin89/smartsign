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
  const areaFont = clampNumber(Math.round(safeWidth / 12), 12, 28);
  const teacherFont = Math.max(
    14,
    Math.min(34, Math.round(Math.min(safeWidth / 10, (safeHeight - headerHeight - widgetGap * 3) / (teacherCount + 3))))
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
            className="inline-flex items-center justify-center rounded-md border border-blue-100 bg-blue-50 text-blue-700 max-w-full"
            style={{ padding: `${Math.max(4, Math.round(widgetPadding / 2))}px ${Math.max(8, widgetPadding)}px`, gap: Math.max(4, Math.round(widgetGap / 2)) }}
          >
            <MapPin style={{ width: clampNumber(areaFont, 12, 16), height: clampNumber(areaFont, 12, 16) }} aria-hidden="true" />
            <span className="font-black leading-tight break-words" style={{ fontSize: areaFont }}>
              {current.area}
            </span>
          </div>

          <div className="flex flex-col items-center justify-center max-w-full" style={{ gap: 3 }}>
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
