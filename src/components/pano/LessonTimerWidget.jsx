import React, { useState, useEffect, useMemo } from 'react';
import { BookOpen, Coffee, Clock3, CheckCircle2 } from 'lucide-react';
import { useContainerScale } from '@/hooks/useContainerScale.jsx';
import { usePageVisibility } from '@/hooks/usePageVisibility.jsx';
import { isCompactLayoutMode } from '@/lib/widgetLayout';

function parseTime(str) {
  const [h, m] = (str || '').split(':').map(Number);
  return h * 60 + m;
}

function nowMinutes() {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60;
}

export default function LessonTimerWidget({ settings, layoutMode }) {
  const { ref, px, height } = useContainerScale();
  const isPageVisible = usePageVisibility();
  const [tick, setTick] = useState(0);
  const isCompactMode = isCompactLayoutMode(layoutMode);
  const isCompactWide = layoutMode === 'compactWide';

  useEffect(() => {
    if (!isPageVisible) return;
    setTick(n => n + 1);
    const t = setInterval(() => setTick(n => n + 1), 1000);
    return () => clearInterval(t);
  }, [isPageVisible]);

  const lessonTimes = settings?.lesson_times || [];

  const status = useMemo(() => {
    if (!lessonTimes.length) return null;
    const now = nowMinutes();
    const dayOfWeek = new Date().getDay(); // 0=Pazar, 6=Cumartesi
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    if (isWeekend) {
      return { type: 'noclass', remaining: 0, label: 'Bugün Ders Yok', sublabel: 'Hafta sonu', color: '#8b5cf6', bg: '#f5f3ff' };
    }

    for (const lt of lessonTimes) {
      const start = parseTime(lt.start_time);
      const end = parseTime(lt.end_time);
      if (now >= start && now < end) {
        return { type: 'lesson', number: lt.lesson_number, remaining: (end - now) * 60, label: `${lt.lesson_number}. Ders`, sublabel: 'Teneffüse kalan', color: '#3b82f6', bg: '#eff6ff' };
      }
    }

    const sorted = [...lessonTimes].sort((a, b) => parseTime(a.start_time) - parseTime(b.start_time));
    for (let i = 0; i < sorted.length - 1; i++) {
      const breakStart = parseTime(sorted[i].end_time);
      const breakEnd = parseTime(sorted[i + 1].start_time);
      if (now >= breakStart && now < breakEnd) {
        return { type: 'break', number: sorted[i + 1].lesson_number, remaining: (breakEnd - now) * 60, label: 'Teneffüs', sublabel: `${sorted[i + 1].lesson_number}. derse kalan`, color: '#10b981', bg: '#f0fdf4' };
      }
    }

    const first = sorted[0];
    if (first) {
      const firstStart = parseTime(first.start_time);
      if (now < firstStart) {
        return { type: 'before', number: first.lesson_number, remaining: (firstStart - now) * 60, label: 'Ders Başlamadı', sublabel: `${first.lesson_number}. derse kalan`, color: '#8b5cf6', bg: '#f5f3ff' };
      }
    }

    const firstLesson = sorted[0];
    if (firstLesson) {
      const nextDay = new Date();
      const todayDay = nextDay.getDay();
      const daysToAdd = todayDay === 5 ? 3 : todayDay === 6 ? 2 : 1;
      nextDay.setDate(nextDay.getDate() + daysToAdd);
      const [h, m] = firstLesson.start_time.split(':').map(Number);
      nextDay.setHours(h, m, 0, 0);
      const secsUntilNext = Math.max(0, Math.round((nextDay.getTime() - new Date().getTime()) / 1000));
      const dayLabel = daysToAdd === 1 ? 'Yarın' : 'Pazartesi';
      return { type: 'next', remaining: secsUntilNext, label: 'Dersler Bitti', sublabel: `${dayLabel} ${firstLesson.lesson_number}. derse kalan`, color: '#64748b', bg: '#f8fafc' };
    }

    return { type: 'done', remaining: 0, label: 'Dersler Bitti', sublabel: 'Bugün için', color: '#64748b', bg: '#f8fafc' };
   
  }, [tick, lessonTimes]);

  if (!lessonTimes.length) {
    return (
      <div ref={ref} className="w-full h-full flex flex-col items-center justify-center" style={{ padding: px(12) }}>
        <Clock3 style={{ width: px(32), height: px(32), color: '#94a3b8' }} aria-hidden="true" />
        <p className="text-slate-400 font-medium text-center" style={{ fontSize: px(12), marginTop: px(6) }}>
          Ders saatleri ayarlanmamış
        </p>
      </div>
    );
  }

  if (!status) return <div ref={ref} className="w-full h-full" />;

  const remaining = Math.max(0, Math.round(status.remaining));
  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  const timerText = status.type === 'next'
    ? (() => {
        const h = Math.floor(remaining / 3600);
        const m = Math.floor((remaining % 3600) / 60);
        const s = remaining % 60;
        return h > 0
          ? `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`
          : `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
      })()
    : `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const StatusIcon = status.type === 'lesson'
    ? BookOpen
    : status.type === 'break'
    ? Coffee
    : status.type === 'noclass' || status.type === 'done'
    ? CheckCircle2
    : Clock3;
  const compactScale = Math.max(0.55, Math.min(1.1, height > 0 ? height / 120 : 1));
  const cpx = (base) => `${Math.round(base * compactScale)}px`;

  if (isCompactWide) {
    return (
      <div
        ref={ref}
        className="w-full h-full flex items-center overflow-hidden"
        style={{ background: status.bg, padding: cpx(8), gap: cpx(10) }}
      >
        <div className="min-w-0 flex-1 flex flex-col justify-center overflow-hidden" style={{ gap: cpx(3) }}>
          <div className="flex items-center min-w-0" style={{ gap: cpx(5) }}>
            <span className="rounded-full flex-shrink-0" style={{ width: cpx(6), height: cpx(6), background: status.color }} />
            <span className="font-bold uppercase tracking-widest flex items-center min-w-0" style={{ gap: cpx(4), fontSize: cpx(8), color: status.color }}>
              <StatusIcon style={{ width: cpx(10), height: cpx(10) }} aria-hidden="true" />
              <span className="truncate">
                {status.type === 'lesson' ? 'Ders' : status.type === 'break' ? 'TeneffÃ¼s' : 'Ders Saati'}
              </span>
            </span>
          </div>

          <div className="min-w-0 flex items-baseline" style={{ gap: cpx(7) }}>
            <span className="font-black text-slate-800 leading-none truncate" style={{ fontSize: cpx(17) }}>
              {status.label}
            </span>
            <span className="font-semibold uppercase tracking-widest truncate" style={{ fontSize: cpx(8), color: status.color }}>
              {status.sublabel}
            </span>
          </div>
        </div>

        <div className="flex-shrink-0 flex items-center justify-end">
          {status.type === 'noclass' || status.type === 'done' ? (
            <CheckCircle2 style={{ width: cpx(34), height: cpx(34), color: status.color }} aria-hidden="true" />
          ) : (
            <div className="font-mono font-black tabular-nums leading-none" style={{ fontSize: cpx(status.type === 'next' ? 31 : 40), color: status.color }}>
              {timerText}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className="w-full h-full flex flex-col overflow-hidden"
      style={{ background: status.bg, padding: px(isCompactWide ? 8 : 14) }}
    >
      <div className="flex items-center gap-2 flex-shrink-0" style={{ marginBottom: px(isCompactWide ? 3 : 6) }}>
        <div className="rounded-full flex-shrink-0" style={{ width: px(isCompactWide ? 6 : 8), height: px(isCompactWide ? 6 : 8), background: status.color }} />
        <span className="font-bold uppercase tracking-widest flex items-center gap-1" style={{ fontSize: px(isCompactMode ? 8 : 10), color: status.color }}>
          {status.type === 'lesson' ? (
            <BookOpen style={{ width: px(12), height: px(12) }} aria-hidden="true" />
          ) : status.type === 'break' ? (
            <Coffee style={{ width: px(12), height: px(12) }} aria-hidden="true" />
          ) : (
            <Clock3 style={{ width: px(12), height: px(12) }} aria-hidden="true" />
          )}
          {status.type === 'lesson' ? 'Ders' : status.type === 'break' ? 'Teneffüs' : 'Ders Saati'}
        </span>
      </div>

      <div className="font-black text-slate-800 leading-tight flex-shrink-0" style={{ fontSize: px(isCompactMode ? 14 : 20), marginBottom: px(2) }}>
        {status.label}
      </div>
      <div className="font-semibold uppercase tracking-widest flex-shrink-0" style={{ fontSize: px(isCompactMode ? 7 : 10), color: status.color, marginBottom: px(isCompactWide ? 4 : 8) }}>
        {status.sublabel}
      </div>

      <div className="flex-1 flex items-center justify-center">
        {status.type === 'noclass' ? (
          <CheckCircle2 style={{ width: px(48), height: px(48), color: status.color }} aria-hidden="true" />
        ) : status.type !== 'done' ? (
          <div className="font-mono font-black tabular-nums leading-none" style={{ fontSize: px(isCompactWide ? 28 : status.type === 'next' ? 36 : 52), color: status.color }}>
            {timerText}
          </div>
        ) : (
          <CheckCircle2 style={{ width: px(44), height: px(44), color: status.color }} aria-hidden="true" />
        )}
      </div>
    </div>
  );
}
