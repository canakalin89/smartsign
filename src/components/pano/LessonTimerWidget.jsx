import React from 'react';
import { BookOpen, Coffee, Clock3, CheckCircle2 } from 'lucide-react';
import WidgetFrame from './WidgetFrame';
import WidgetText from './WidgetText';
import { useWidgetClock } from '@/hooks/useWidgetPlayback';
import { usePageVisibility } from '@/hooks/usePageVisibility.jsx';
import { formatLessonDuration, getLessonStatus } from '@/lib/lessonStatus';

export function LessonTimerCard({ status, visible = true }) {
  const timed = Number.isFinite(status.remaining);
  const Icon = status.type === 'lesson' ? BookOpen : status.type === 'break' ? Coffee : Clock3;
  const label = status.type === 'lesson' ? 'DERS' : status.type === 'break' ? 'TENEFFÜS' : 'DERS SAATİ';
  return <WidgetFrame kind="lesson" label={label} icon={Icon} accent={status.color} background={status.bg}>
    {({ horizontal, bodyHeight, bodyWidth }) => <div className="w-full h-full min-h-0 min-w-0" style={{ display: 'grid', gap: 6,
      gridTemplateColumns: horizontal ? 'minmax(0, 1fr) minmax(0, 1.25fr)' : 'minmax(0, 1fr)',
      gridTemplateRows: horizontal ? 'minmax(0, 1fr)' : 'minmax(0, 1fr) minmax(0, 1.25fr)' }}>
      <div className="min-w-0 min-h-0" style={{ display: 'grid', gap: 3, gridTemplateRows: 'minmax(0, 2fr) minmax(0, 1fr)' }}>
        <WidgetText text={status.label} max={72} visible={visible} />
        <WidgetText text={status.sublabel} max={26} color={status.color} weight={650} min={8} visible={visible} channel="subtitle" />
      </div>
      {timed ? <WidgetText text={formatLessonDuration(status.remaining, ['before', 'next'].includes(status.type))}
        mono nowrap max={180} color={status.color} visible={visible} channel="timer" /> :
        <div className="min-h-0 min-w-0 flex items-center justify-center">
          <CheckCircle2 style={{ width: Math.min(120, bodyWidth * 0.32, bodyHeight * 0.38),
            height: Math.min(120, bodyWidth * 0.32, bodyHeight * 0.38), color: status.color }} aria-hidden="true" />
        </div>}
    </div>}
  </WidgetFrame>;
}

export default function LessonTimerWidget({ settings }) {
  const now = useWidgetClock();
  const visible = usePageVisibility();
  const status = getLessonStatus(settings?.lesson_times, new Date(now));
  return <LessonTimerCard status={status} visible={visible} />;
}
