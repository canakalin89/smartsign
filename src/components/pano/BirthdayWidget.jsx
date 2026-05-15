import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useContainerScale } from '@/hooks/useContainerScale.jsx';

const roleLabels = { student: 'Öğrenci', teacher: 'Öğretmen', staff: 'Personel' };

export default function BirthdayWidget({ birthdays, dutyStaff }) {
  const { ref, px } = useContainerScale();
  const [currentIdx, setCurrentIdx] = useState(0);
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const todayDate = `${year}-${month}-${day}`;
  
  const today = `${month}-${day}`;
  const todayBirthdays = birthdays?.filter(b => {
    if (!b.birth_date) return false;
    // Parse without timezone shift: "2000-05-15" → "05-15"
    const parts = b.birth_date.split('-');
    return `${parts[1]}-${parts[2]}` === today;
  }) || [];

  const todayDuties = useMemo(() => {
    const duties = dutyStaff?.filter(s => s.date === todayDate) || [];
    const grouped = {};
    duties.forEach(d => {
      if (!grouped[d.area]) grouped[d.area] = [];
      grouped[d.area].push(d);
    });
    return Object.entries(grouped).map(([area, teachers]) => ({ area, teachers }));
  }, [dutyStaff, todayDate]);

  useEffect(() => {
    if (todayBirthdays.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIdx(prev => (prev + 1) % todayBirthdays.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [todayBirthdays.length]);

  if (todayBirthdays.length === 0) return <div ref={ref} className="w-full h-full" />;

  const current = todayBirthdays[currentIdx];

  return (
    <div ref={ref} className="w-full h-full flex flex-col overflow-hidden">
      <div className="flex-shrink-0 flex justify-center" style={{ padding: `${px(14)} ${px(16)} ${px(6)}` }}>
        <p className="font-bold uppercase tracking-widest text-slate-400" style={{ fontSize: px(10) }}>🎂 Doğum Günü Kutlu Olsun!</p>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col justify-center" style={{ padding: `${px(16)}` }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id || currentIdx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col items-center gap-4"
          >
            {current.photo_url ? (
              <img src={current.photo_url} alt={current.name} className="object-cover rounded-lg" style={{ width: px(80), height: px(80) }} />
            ) : (
              <div className="bg-amber-100 flex items-center justify-center rounded-lg" style={{ width: px(80), height: px(80), fontSize: px(40) }}>🎂</div>
            )}
            <div className="text-center">
              <p className="font-bold text-slate-800 leading-tight" style={{ fontSize: px(18) }}>{current.name}</p>
              {current.class_name && (
                <p className="text-slate-500 leading-tight" style={{ fontSize: px(12), marginTop: px(4) }}>
                  {current.class_name}
                </p>
              )}
            </div>

            {todayDuties.length > 0 && (
              <div className="w-full border-t border-slate-200 pt-3 text-center">
                <p className="text-slate-500 uppercase tracking-tight leading-none" style={{ fontSize: px(8) }}>Bugün Nöbetçiler</p>
                {todayDuties.map((duty, i) => (
                  <div key={i} style={{ marginTop: px(4) }}>
                    <p className="font-bold text-slate-700" style={{ fontSize: px(11) }}>{duty.area}</p>
                    {duty.teachers.map((t, j) => (
                      <p key={j} className="text-slate-600" style={{ fontSize: px(10) }}>{t.teacher_name}</p>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {todayBirthdays.length > 1 && (
          <div className="flex gap-1 justify-center mt-3" style={{ gap: px(4) }}>
            {todayBirthdays.map((_, i) => (
              <motion.div
                key={i}
                className="rounded-full border border-slate-400"
                animate={{
                  backgroundColor: i === currentIdx ? '#1e293b' : 'transparent'
                }}
                style={{ width: px(6), height: px(6) }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}