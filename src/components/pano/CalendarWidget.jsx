import React, { useMemo } from 'react';
import { CalendarDays } from 'lucide-react';
import WidgetText from './WidgetText';
import { useContainerScale } from '@/hooks/useContainerScale.jsx';
import { useWidgetClock, useWidgetPlayback } from '@/hooks/useWidgetPlayback';
import { localDayKey } from '@/lib/widgetContent';
import {
  getCalendarDateText,
  getCalendarEventKey,
  getCalendarMessage,
  getCalendarStatusText,
  getRelevantCalendarEvents,
} from '@/lib/calendarEvents';

const TONE_STYLES = {
  amber: { bg: '#fffbeb', fg: '#92400e', accent: '#f59e0b', soft: '#fef3c7' },
  blue: { bg: '#eff6ff', fg: '#1d4ed8', accent: '#3b82f6', soft: '#dbeafe' },
  emerald: { bg: '#ecfdf5', fg: '#047857', accent: '#10b981', soft: '#d1fae5' },
  red: { bg: '#fef2f2', fg: '#b91c1c', accent: '#ef4444', soft: '#fee2e2' },
  rose: { bg: '#fff1f2', fg: '#be123c', accent: '#f43f5e', soft: '#ffe4e6' },
  sky: { bg: '#f0f9ff', fg: '#0369a1', accent: '#0ea5e9', soft: '#e0f2fe' },
  slate: { bg: '#f8fafc', fg: '#334155', accent: '#64748b', soft: '#e2e8f0' },
  violet: { bg: '#f5f3ff', fg: '#6d28d9', accent: '#8b5cf6', soft: '#ede9fe' },
};

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function PositionDots({ position, total, color }) {
  if (total < 2) return null;
  return <span className="flex items-center" style={{ gap: 5 }} aria-hidden="true">
    {Array.from({ length: total }, (_, index) => <span key={index} style={{
      width: index + 1 === position ? 9 : 7,
      height: index + 1 === position ? 9 : 7,
      borderRadius: 999,
      background: index + 1 === position ? color : '#cbd5e1',
    }} />)}
  </span>;
}

function EventHeader({ compact, labelFont, iconSize, tone, position, total }) {
  return <div className="flex min-w-0 flex-shrink-0 items-center justify-between" style={{ gap: 8, minHeight: iconSize }}>
    <div className="flex min-w-0 items-center" style={{ color: tone.fg, gap: compact ? 4 : 7 }}>
      <CalendarDays size={iconSize} style={{ flexShrink: 0 }} aria-hidden="true" />
      <p className="truncate font-black uppercase" style={{ fontSize: labelFont, lineHeight: 1.05, letterSpacing: '0.015em' }}>
        {compact ? 'Belirli Günler' : 'Belirli Günler ve Haftalar'}
      </p>
    </div>
    {total > 1 && <span className="flex-shrink-0 font-black" style={{ color: tone.fg, fontSize: labelFont, lineHeight: 1 }}>
      {position} / {total}
    </span>}
  </div>;
}

function EventMeta({ event, compact, labelFont, metaFont, tone }) {
  return <div className="flex flex-shrink-0 flex-wrap items-center" style={{ gap: compact ? 4 : 7 }}>
    <span className="rounded-md font-black uppercase" style={{
      padding: compact ? '3px 5px' : '5px 8px',
      backgroundColor: tone.soft,
      color: tone.fg,
      fontSize: labelFont,
      lineHeight: 1,
    }}>
      {getCalendarStatusText(event)}
    </span>
    <span className="font-black text-slate-500" style={{ fontSize: metaFont, lineHeight: 1.05 }}>
      {getCalendarDateText(event)}
    </span>
  </div>;
}

function EventFooter({ position, total, nextEvent, tone, fontSize }) {
  if (!nextEvent || total < 2) return null;
  return <div className="flex min-w-0 flex-shrink-0 items-center justify-between" style={{ gap: 8, height: Math.max(17, fontSize * 1.3) }}>
    <PositionDots position={position} total={total} color={tone.accent} />
    <p className="min-w-0 truncate text-right font-bold text-slate-500" style={{ fontSize, lineHeight: 1.1 }}>
      <span style={{ color: tone.fg }}>Sıradaki:</span> {nextEvent.title}
    </p>
  </div>;
}

export function CalendarCard({ event, nextEvent, position = 1, total = 1, readingKey = event?.title,
  visible = true, onReady, layoutMode = 'normal' }) {
  const { ref, width, height } = useContainerScale();
  const safeWidth = width || 260;
  const safeHeight = height || 180;
  const ratio = safeWidth / safeHeight;
  const ultraMicro = safeWidth < 120 || safeHeight < 76;
  const compact = layoutMode === 'micro' || safeWidth < 200 || safeHeight < 135;
  const wide = !ultraMicro && (layoutMode === 'compactWide' || layoutMode === 'wide' || ratio >= 2.35);
  const showDescription = !compact && safeWidth >= 240 && (safeHeight >= 185 || (wide && safeHeight >= 118));
  const showNext = total > 1 && !compact && ((safeHeight >= 225 && safeWidth >= 300) || (wide && safeWidth >= 520));
  const tone = TONE_STYLES[event?.tone] || TONE_STYLES.blue;
  const padding = clamp(Math.min(safeWidth, safeHeight) * 0.075, 5, 18);
  const labelFont = clamp(Math.min(safeWidth * 0.032, safeHeight * 0.082), 9, 14);
  const metaFont = clamp(Math.min(safeWidth * 0.038, safeHeight * 0.105), 10, 16);
  const iconSize = clamp(labelFont + 4, 12, 19);
  const footerFont = clamp(Math.min(safeWidth * 0.028, safeHeight * 0.075), 9, 13);
  const eventKey = readingKey || event?.title || 'empty';

  if (!event) {
    return <div ref={ref} className="flex h-full w-full items-center justify-center bg-white p-4 text-center">
      <p className="font-bold text-slate-500">Belirli gün bulunamadı</p>
    </div>;
  }

  const background = `linear-gradient(135deg, ${tone.bg} 0%, #ffffff 72%)`;
  if (ultraMicro) {
    return <div ref={ref} data-widget-card="calendar" className="h-full w-full overflow-hidden" style={{
      padding, background, borderLeft: `${Math.max(3, Math.round(padding * 0.45))}px solid ${tone.accent}` }}>
      <div key={eventKey} className="pano-calendar-enter h-full min-h-0 min-w-0">
        <WidgetText text={event.title} max={28} min={7} align="left" color="#0f172a" readingKey={eventKey}
          visible={visible} onReady={onReady} baseDuration={12000} />
      </div>
    </div>;
  }

  const header = <EventHeader compact={compact} labelFont={labelFont} iconSize={iconSize} tone={tone}
    position={position} total={total} />;
  const meta = <EventMeta event={event} compact={compact} labelFont={labelFont} metaFont={metaFont} tone={tone} />;
  const title = <WidgetText text={event.title} max={wide ? 48 : 56} min={compact ? 9 : 14} align="left"
    color="#0f172a" readingKey={eventKey} visible={visible} onReady={onReady} baseDuration={12000} />;
  const description = showDescription && <WidgetText text={getCalendarMessage(event)} max={25} min={11} align="left"
    weight={650} color="#475569" readingKey={eventKey} visible={visible} onReady={onReady}
    channel="description" baseDuration={12000} />;
  const footer = showNext && <EventFooter position={position} total={total} nextEvent={nextEvent}
    tone={tone} fontSize={footerFont} />;

  return <div ref={ref} data-widget-card="calendar" className="h-full w-full overflow-hidden" style={{
    padding, background, borderLeft: `${Math.max(4, Math.round(padding * 0.45))}px solid ${tone.accent}` }}>
    <div key={eventKey} className="pano-calendar-enter flex h-full min-h-0 min-w-0 flex-col" aria-live="polite"
      style={{ gap: compact ? 4 : 7 }}>
      {header}
      {wide ? <div className="grid min-h-0 min-w-0 flex-1" style={{
        gridTemplateColumns: 'minmax(130px, .72fr) minmax(0, 1.65fr)', gap: clamp(safeWidth * 0.025, 10, 22) }}>
        <div className="flex min-h-0 min-w-0 flex-col" style={{ gap: 7 }}>
          {meta}
          {footer && <div className="mt-auto">{footer}</div>}
        </div>
        <div className="grid min-h-0 min-w-0" style={{
          gridTemplateRows: description ? 'minmax(0, 1.2fr) minmax(0, .85fr)' : 'minmax(0, 1fr)', gap: description ? 6 : 0 }}>
          <div className="min-h-0 min-w-0">{title}</div>
          {description && <div className="min-h-0 min-w-0">{description}</div>}
        </div>
      </div> : <>
        {meta}
        <div className="grid min-h-0 min-w-0 flex-1" style={{
          gridTemplateRows: description ? 'minmax(0, 1.15fr) minmax(0, .9fr)' : 'minmax(0, 1fr)', gap: description ? 7 : 0 }}>
          <div className="min-h-0 min-w-0">{title}</div>
          {description && <div className="min-h-0 min-w-0">{description}</div>}
        </div>
        {footer}
      </>}
    </div>
  </div>;
}

export default function CalendarWidget({ layoutMode = 'normal' }) {
  const now = useWidgetClock(30000);
  const dayKey = localDayKey(new Date(now));
  const today = useMemo(() => new Date(`${dayKey}T12:00:00`), [dayKey]);
  const items = useMemo(() => getRelevantCalendarEvents(today), [today]);
  const playback = useWidgetPlayback(items, getCalendarEventKey, 12000);
  const nextEvent = items.length > 1 ? items[playback.position % items.length] : null;
  return <CalendarCard {...playback} event={playback.current} nextEvent={nextEvent} layoutMode={layoutMode} />;
}
