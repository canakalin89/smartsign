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

function clampNumber(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function fitMonospaceFont({ text, maxWidth, maxHeight, min = 18, max = 64 }) {
  const chars = Math.max(1, text?.length || 1);
  const widthFit = maxWidth > 0 ? maxWidth / (chars * 0.62) : max;
  const heightFit = maxHeight > 0 ? maxHeight * 0.72 : max;
  return Math.round(clampNumber(Math.min(widthFit, heightFit, max), min, max));
}

function fitTextFont({ text, maxWidth, maxHeight, min = 10, max = 30, lines = 1 }) {
  const chars = Math.max(1, text?.length || 1);
  const widthFit = maxWidth > 0 ? (maxWidth * lines) / (chars * 0.56) : max;
  const heightFit = maxHeight > 0 ? maxHeight / (lines * 1.08) : max;
  return Math.round(clampNumber(Math.min(widthFit, heightFit, max), min, max));
}

export default function LessonTimerWidget({ settings, layoutMode }) {
  const { ref, px, width, height } = useContainerScale();
  const isPageVisible = usePageVisibility();
  const [tick, setTick] = useState(0);
  const isCompactMode = isCompactLayoutMode(layoutMode);
  const isCompactWide = layoutMode === 'compactWide';
  const isWideMode = layoutMode === 'wide';
  const isTallMode = layoutMode === 'tall';
  const pixelRatio = height > 0 ? width / height : 1;
  const isVisuallyWide = pixelRatio >= 1.05;
  const isHorizontalMode = isCompactWide || isWideMode || (isTallMode && isVisuallyWide);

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
  const hasLongTimer = timerText.length > 5;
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
  const hpx = (base) => `${Math.round(base * horizontalScale)}px`;
  const horizontalPadding = Math.round((isWideMode ? 14 : 8) * horizontalScale);
  const horizontalGap = Math.round((isWideMode ? 16 : 10) * horizontalScale);
  const horizontalTextWidth = Math.max(80, width - horizontalPadding * 2 - horizontalGap - Math.min(width * 0.45, 260));
  const horizontalTextHeight = Math.max(36, height - horizontalPadding * 2);
  const horizontalTitleFont = fitTextFont({
    text: status.label,
    maxWidth: horizontalTextWidth,
    maxHeight: horizontalTextHeight * 0.58,
    min: isWideMode ? 18 : 13,
    max: isWideMode ? 30 : 20,
    lines: isWideMode ? 1 : 2,
  });
  const horizontalSubFont = fitTextFont({
    text: status.sublabel,
    maxWidth: horizontalTextWidth,
    maxHeight: horizontalTextHeight * 0.32,
    min: 7,
    max: isWideMode ? 10 : 8,
    lines: isWideMode ? 1 : 2,
  });
  const horizontalTimerFont = fitMonospaceFont({
    text: timerText,
    maxWidth: Math.max(72, width - horizontalPadding * 2 - horizontalGap - horizontalTextWidth),
    maxHeight: horizontalTextHeight,
    min: isWideMode ? 32 : 24,
    max: hasLongTimer ? (isWideMode ? 46 : 32) : (isWideMode ? 62 : 42),
  });
  const verticalPadding = clampNumber(Math.round(Math.min(width || 240, height || 220) / 22), 8, 16);
  const verticalHeaderFont = clampNumber(Math.round(width / 34), 8, 12);
  const verticalTitleFont = clampNumber(Math.round(Math.min(width / 13, height / 7)), isCompactMode ? 13 : 16, isTallMode ? 26 : 24);
  const verticalSubFont = clampNumber(Math.round(width / 38), 7, 10);
  const verticalTimerFont = fitMonospaceFont({
    text: timerText,
    maxWidth: Math.max(0, width - verticalPadding * 2 - 8),
    maxHeight: Math.max(42, height - verticalPadding * 2 - verticalHeaderFont - verticalTitleFont - verticalSubFont - 34),
    min: isCompactMode ? 22 : 28,
    max: hasLongTimer ? 54 : 72,
  });

  if (isHorizontalMode) {
    return (
      <div
        ref={ref}
        className="w-full h-full flex items-center overflow-hidden"
        style={{ background: status.bg, padding: `${horizontalPadding}px`, gap: `${horizontalGap}px` }}
      >
        <div className="min-w-0 flex-1 flex flex-col justify-center overflow-hidden" style={{ gap: hpx(isWideMode ? 6 : 3) }}>
          <div className="flex items-center min-w-0" style={{ gap: hpx(5) }}>
            <span className="rounded-full flex-shrink-0" style={{ width: hpx(6), height: hpx(6), background: status.color }} />
            <span className="font-bold uppercase tracking-widest flex items-center min-w-0" style={{ gap: hpx(4), fontSize: hpx(isWideMode ? 10 : 8), color: status.color }}>
              <StatusIcon style={{ width: hpx(isWideMode ? 12 : 10), height: hpx(isWideMode ? 12 : 10) }} aria-hidden="true" />
              <span className="whitespace-normal break-words leading-tight">
                {status.type === 'lesson' ? 'Ders' : status.type === 'break' ? 'TeneffÃ¼s' : 'Ders Saati'}
              </span>
            </span>
          </div>

          <div className="min-w-0 flex flex-wrap items-baseline" style={{ gap: hpx(isWideMode ? 10 : 7) }}>
            <span className="font-black text-slate-800 leading-tight break-words min-w-0" style={{ fontSize: horizontalTitleFont }}>
              {status.label}
            </span>
            <span className="font-semibold uppercase tracking-widest break-words min-w-0" style={{ fontSize: horizontalSubFont, color: status.color, lineHeight: 1.1 }}>
              {status.sublabel}
            </span>
          </div>
        </div>

        <div className="flex-shrink-0 flex items-center justify-end">
          {status.type === 'noclass' || status.type === 'done' ? (
            <CheckCircle2 style={{ width: hpx(isWideMode ? 52 : 34), height: hpx(isWideMode ? 52 : 34), color: status.color }} aria-hidden="true" />
          ) : (
            <div className="font-mono font-black tabular-nums leading-none" style={{ fontSize: horizontalTimerFont, color: status.color }}>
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
      style={{ background: status.bg, padding: `${verticalPadding}px` }}
    >
      <div className="flex items-center gap-2 flex-shrink-0" style={{ marginBottom: isTallMode ? 7 : 6 }}>
        <div className="rounded-full flex-shrink-0" style={{ width: verticalHeaderFont - 2, height: verticalHeaderFont - 2, background: status.color }} />
        <span className="font-bold uppercase tracking-widest flex items-center gap-1 min-w-0" style={{ fontSize: verticalHeaderFont, color: status.color }}>
          {status.type === 'lesson' ? (
            <BookOpen style={{ width: verticalHeaderFont + 2, height: verticalHeaderFont + 2 }} aria-hidden="true" />
          ) : status.type === 'break' ? (
            <Coffee style={{ width: verticalHeaderFont + 2, height: verticalHeaderFont + 2 }} aria-hidden="true" />
          ) : (
            <Clock3 style={{ width: verticalHeaderFont + 2, height: verticalHeaderFont + 2 }} aria-hidden="true" />
          )}
          <span className="whitespace-normal break-words leading-tight">
            {status.type === 'lesson' ? 'Ders' : status.type === 'break' ? 'Teneffüs' : 'Ders Saati'}
          </span>
        </span>
      </div>

      <div className="font-black text-slate-800 leading-tight flex-shrink-0 min-w-0" style={{ fontSize: verticalTitleFont, marginBottom: 2 }}>
        {status.label}
      </div>
      <div className="font-semibold uppercase tracking-widest flex-shrink-0 min-w-0" style={{ fontSize: verticalSubFont, color: status.color, marginBottom: isTallMode ? 9 : 7 }}>
        {status.sublabel}
      </div>

      <div className="flex-1 min-h-0 flex items-center justify-center overflow-hidden">
        {status.type === 'noclass' ? (
          <CheckCircle2 style={{ width: Math.min(56, verticalTimerFont + 10), height: Math.min(56, verticalTimerFont + 10), color: status.color }} aria-hidden="true" />
        ) : status.type !== 'done' ? (
          <div className="font-mono font-black tabular-nums leading-none max-w-full" style={{ fontSize: verticalTimerFont, color: status.color }}>
            {timerText}
          </div>
        ) : (
          <CheckCircle2 style={{ width: Math.min(52, verticalTimerFont + 8), height: Math.min(52, verticalTimerFont + 8), color: status.color }} aria-hidden="true" />
        )}
      </div>
    </div>
  );
}
