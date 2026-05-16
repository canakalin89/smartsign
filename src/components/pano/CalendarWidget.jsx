import React, { useState } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isSameDay, addMonths, subMonths } from 'date-fns';
import { tr } from 'date-fns/locale';
import { CalendarDays } from 'lucide-react';
import { useContainerScale } from '@/hooks/useContainerScale.jsx';

const DAYS = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'];

export default function CalendarWidget() {
  const { ref, px } = useContainerScale();
  const [today] = useState(new Date());
  const [month, setMonth] = useState(new Date());

  const monthStart = startOfMonth(month);
  const monthEnd   = endOfMonth(month);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startOffset = (getDay(monthStart) + 6) % 7;

  return (
    <div ref={ref} className="w-full h-full flex flex-col overflow-hidden" style={{ padding: px(12) }}>
      <div className="flex items-center justify-between flex-shrink-0" style={{ marginBottom: px(8) }}>
        <p className="font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5" style={{ fontSize: px(10) }}>
          <CalendarDays style={{ width: px(12), height: px(12) }} aria-hidden="true" />
          Takvim
        </p>
        <div className="flex items-center" style={{ gap: px(6) }}>
          <button
            onClick={() => setMonth(m => subMonths(m, 1))}
            className="text-slate-400 hover:text-slate-600 font-bold transition-colors leading-none"
            style={{ fontSize: px(16) }}
          >‹</button>
          <span className="font-semibold text-slate-700 capitalize" style={{ fontSize: px(12) }}>
            {format(month, 'MMMM yyyy', { locale: tr })}
          </span>
          <button
            onClick={() => setMonth(m => addMonths(m, 1))}
            className="text-slate-400 hover:text-slate-600 font-bold transition-colors leading-none"
            style={{ fontSize: px(16) }}
          >›</button>
        </div>
      </div>

      <div className="grid grid-cols-7 flex-shrink-0" style={{ marginBottom: px(2) }}>
        {DAYS.map(d => (
          <div key={d} className="text-center font-bold text-slate-400" style={{ fontSize: px(9) }}>{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 flex-1" style={{ gap: px(2) }}>
        {Array.from({ length: startOffset }).map((_, i) => <div key={`e${i}`} />)}
        {days.map(day => {
          const isToday = isSameDay(day, today);
          return (
            <div
              key={day.toISOString()}
              className={`flex items-center justify-center font-mono font-semibold transition-colors
                ${isToday ? 'bg-blue-500 text-white rounded-full' : 'text-slate-600'}`}
              style={{ fontSize: px(12) }}
            >
              {format(day, 'd')}
            </div>
          );
        })}
      </div>
    </div>
  );
}
