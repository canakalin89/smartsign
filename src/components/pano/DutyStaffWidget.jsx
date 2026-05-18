import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useContainerScale } from '@/hooks/useContainerScale.jsx';
import { usePageVisibility } from '@/hooks/usePageVisibility.jsx';

export default function DutyStaffWidget({ dutyStaff }) {
  const { ref, px } = useContainerScale();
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
     <div ref={ref} className="w-full h-full flex flex-col items-center justify-center">
       <p className="font-black text-slate-800 leading-none" style={{ fontSize: px(14) }}>{now.toLocaleDateString('tr-TR')}</p>
       <p className="uppercase tracking-widest text-slate-300 mt-4" style={{ fontSize: px(9) }}>Nöbet Yok</p>
     </div>
   );
  }

  const current = dutyAreas[currentAreaIdx];

  return (
    <div ref={ref} className="w-full h-full flex flex-col items-center justify-center gap-1" style={{ padding: px(8) }}>
      {/* Tarih */}
      <div className="flex flex-col items-center mb-1">
        <p className="font-black text-slate-800 leading-none" style={{ fontSize: px(14) }}>{now.toLocaleDateString('tr-TR')}</p>
      </div>

      {/* Nöbet yeri ve öğretmen */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`duty-${currentAreaIdx}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col items-center"
        >
          <p className="uppercase tracking-tight text-slate-500 leading-none mt-1" style={{ fontSize: px(7) }}>Nöbet Yeri</p>
          <p className="font-black text-slate-800 leading-tight" style={{ fontSize: px(14) }}>
            {current.area}
          </p>
          <div className="flex flex-col items-center">
            {current.teachers.map((teacher, i) => (
              <p
                key={i}
                className="font-bold text-slate-700 leading-tight"
                style={{ fontSize: px(11) }}
              >
                {teacher.teacher_name}
              </p>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Noktalar */}
      {dutyAreas.length > 1 && (
        <div className="flex gap-1 justify-center mt-1" style={{ gap: px(4) }}>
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
