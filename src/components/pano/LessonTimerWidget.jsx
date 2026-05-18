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

function formatDuration(totalSeconds, forceHours = false) {
  const safeSeconds = Math.max(0, Math.round(totalSeconds));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;

  if (forceHours || hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }

  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export default function LessonTimerWidget({ settings, layoutMode }) {
  const { ref, px, width, height } = useContainerScale();
  const isPageVisible = usePageVisibility();
  const [tick, setTick] = useState(0);
  const isCompactMode = isCompactLayoutMode(layoutMode);
  const isCompactWide = layoutMode === 'compactWide';
  const isWideMode = layoutMode === 'wide';
  const isTallMode = layoutMode === 'tall';
  const isHorizontalMode = isCompactWide || isWideMode;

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
  const timerText = formatDuration(remaining, status.type === 'next' || status.type === 'before');
  const StatusIcon = status.type === 'lesson'
    ? BookOpen
    : status.type === 'break'
    ? Coffee
    : status.type === 'noclass' || status.type === 'done'
    ? CheckCircle2
    : Clock3;
  const horizontalScale = Math.max(
    0.5,
    Math.min(
      isWideMode ? 1.25 : 1.05,
      Math.min(
        width > 0 ? width / 520 : 1,
        height > 0 ? height / (isWideMode ? 150 : 120) : 1
      )
    )
  );
  const verticalScale = Math.max(
    0.55,
    Math.min(
      1.35,
      Math.min(
        width > 0 ? width / (isTallMode ? 190 : 260) : 1,
        height > 0 ? height / (isTallMode ? 260 : 240) : 1
      )
    )
  );
  const hpx = (base) => `${Math.round(base * horizontalScale)}px`;
  const vpx = (base) => `${Math.round(base * verticalScale)}px`;

  if (isHorizontalMode) {
    return (
      <div
        ref={ref}
        className="w-full h-full flex items-center overflow-hidden"
        style={{ background: status.bg, padding: hpx(isWideMode ? 14 : 8), gap: hpx(isWideMode ? 16 : 10) }}
      >
        <div className="min-w-0 flex-1 flex flex-col justify-center overflow-hidden" style={{ gap: hpx(isWideMode ? 6 : 3) }}>
          <div className="flex items-center min-w-0" style={{ gap: hpx(5) }}>
            <span className="rounded-full flex-shrink-0" style={{ width: hpx(6), height: hpx(6), background: status.color }} />
            <span className="font-bold uppercase tracking-widest flex items-center min-w-0" style={{ gap: hpx(4), fontSize: hpx(isWideMode ? 10 : 8), color: status.color }}>
              <StatusIcon style={{ width: hpx(isWideMode ? 12 : 10), height: hpx(isWideMode ? 12 : 10) }} aria-hidden="true" />
              <span className="truncate">
                {status.type === 'lesson' ? 'Ders' : status.type === 'break' ? 'TeneffÃ¼s' : 'Ders Saati'}
              </span>
            </span>
          </div>

          <div className="min-w-0 flex items-baseline" style={{ gap: hpx(isWideMode ? 10 : 7) }}>
            <span className="font-black text-slate-800 leading-none truncate" style={{ fontSize: hpx(isWideMode ? 30 : 17) }}>
              {status.label}
            </span>
            <span className="font-semibold uppercase tracking-widest truncate" style={{ fontSize: hpx(isWideMode ? 10 : 8), color: status.color }}>
              {status.sublabel}
            </span>
          </div>
        </div>

        <div className="flex-shrink-0 flex items-center justify-end">
          {status.type === 'noclass' || status.type === 'done' ? (
            <CheckCircle2 style={{ width: hpx(isWideMode ? 52 : 34), height: hpx(isWideMode ? 52 : 34), color: status.color }} aria-hidden="true" />
          ) : (
            <div className="font-mono font-black tabular-nums leading-none" style={{ fontSize: hpx(status.type === 'next' ? (isWideMode ? 46 : 31) : (isWideMode ? 62 : 40)), color: status.color }}>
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
      style={{ background: status.bg, padding: vpx(isTallMode ? 10 : isCompactMode ? 10 : 14) }}
    >
      <div className="flex items-center gap-2 flex-shrink-0" style={{ marginBottom: vpx(isTallMode ? 8 : isCompactMode ? 4 : 6) }}>
        <div className="rounded-full flex-shrink-0" style={{ width: vpx(isCompactMode ? 6 : 8), height: vpx(isCompactMode ? 6 : 8), background: status.color }} />
        <span className="font-bold uppercase tracking-widest flex items-center gap-1" style={{ fontSize: vpx(isTallMode ? 10 : isCompactMode ? 8 : 10), color: status.color }}>
          {status.type === 'lesson' ? (
            <BookOpen style={{ width: vpx(12), height: vpx(12) }} aria-hidden="true" />
          ) : status.type === 'break' ? (
            <Coffee style={{ width: vpx(12), height: vpx(12) }} aria-hidden="true" />
          ) : (
            <Clock3 style={{ width: vpx(12), height: vpx(12) }} aria-hidden="true" />
          )}
          {status.type === 'lesson' ? 'Ders' : status.type === 'break' ? 'Teneffüs' : 'Ders Saati'}
        </span>
      </div>

      <div className="font-black text-slate-800 leading-tight flex-shrink-0" style={{ fontSize: vpx(isTallMode ? 24 : isCompactMode ? 14 : 20), marginBottom: vpx(2) }}>
        {status.label}
      </div>
      <div className="font-semibold uppercase tracking-widest flex-shrink-0" style={{ fontSize: vpx(isTallMode ? 9 : isCompactMode ? 7 : 10), color: status.color, marginBottom: vpx(isTallMode ? 10 : isCompactMode ? 5 : 8) }}>
        {status.sublabel}
      </div>

      <div className="flex-1 flex items-center justify-center">
        {status.type === 'noclass' ? (
          <CheckCircle2 style={{ width: vpx(48), height: vpx(48), color: status.color }} aria-hidden="true" />
        ) : status.type !== 'done' ? (
          <div className="font-mono font-black tabular-nums leading-none" style={{ fontSize: vpx(status.type === 'next' || status.type === 'before' ? (isTallMode ? 38 : 36) : (isTallMode ? 58 : 52)), color: status.color }}>
            {timerText}
          </div>
        ) : (
          <CheckCircle2 style={{ width: vpx(44), height: vpx(44), color: status.color }} aria-hidden="true" />
        )}
      </div>
    </div>
  );
}
