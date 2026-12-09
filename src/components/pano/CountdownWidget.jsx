import React, { useMemo } from 'react';
import { Timer } from 'lucide-react';
import WidgetFrame from './WidgetFrame';
import WidgetText from './WidgetText';
import { useWidgetClock, useWidgetPlayback } from '@/hooks/useWidgetPlayback';
import { clamp, countdownItems, countdownLayout, localDayKey, remainingTime } from '@/lib/widgetContent';

const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
const two = value => String(value).padStart(2, '0');

function Segment({ value, label, size, labelSize, color, labelColor }) {
  return <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: size * 0.14, whiteSpace: 'nowrap' }}>
    <span style={{ fontFamily: MONO, fontWeight: 900, fontSize: size, lineHeight: 1, color }}>{value}</span>
    <span style={{ fontWeight: 900, fontSize: labelSize, lineHeight: 1, color: labelColor, letterSpacing: '0.04em' }}>{label}</span>
  </span>;
}

// "128 GÜN" büyük ve turuncu; altında "14 SAAT 32 DAKİKA"; köşede küçük "09 SN" rozeti.
function CountdownTime({ remaining, width, height }) {
  const layout = countdownLayout(width, height, remaining.days);
  const { size, small, dayLabel, smallLabel, badge, variant, short } = layout;
  const hourSegment = <Segment value={two(remaining.hours)} label={short ? 'SA' : 'SAAT'} size={small} labelSize={smallLabel} color="#172536" labelColor="#9a3412" />;
  const minuteSegment = <Segment value={two(remaining.minutes)} label={short ? 'DK' : 'DAKİKA'} size={small} labelSize={smallLabel} color="#172536" labelColor="#9a3412" />;
  const daySegment = <Segment value={String(remaining.days)} label="GÜN" size={size} labelSize={dayLabel} color="#c2410c" labelColor="#9a3412" />;
  const divider = <div style={{ height: 3, width: '80%', background: '#fdba74', borderRadius: 2, flexShrink: 0 }} />;
  const label = `${remaining.days} gün ${remaining.hours} saat ${remaining.minutes} dakika ${remaining.seconds} saniye kaldı`;
  return <div role="group" aria-label={label} data-countdown-layout={variant} data-countdown-seconds={layout.showSeconds ? 'visible' : 'hidden'}
    style={{ position: 'relative', width: '100%', height: '100%', boxSizing: 'border-box', overflow: 'hidden', background: '#ffffff',
      border: '3px solid #fdba74', borderRadius: 12, padding: layout.pad, display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', gap: 4 }}>
    {variant === 'line'
      ? <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: size * 0.25 }}>{daySegment}{hourSegment}{minuteSegment}</div>
      : <>
        {daySegment}{divider}
        {variant === 'row2'
          ? <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: small * 0.5 }}>{hourSegment}{minuteSegment}</div>
          : <>{hourSegment}{minuteSegment}</>}
      </>}
    {layout.showSeconds && <span data-countdown-seconds-badge aria-hidden="true" style={{ position: 'absolute', top: Math.max(3, layout.pad), right: Math.max(4, layout.pad + 2),
      fontWeight: 900, fontSize: badge, lineHeight: 1, color: '#475569', background: '#f1f5f9', borderRadius: badge * 0.5,
      padding: `${badge * 0.15}px ${badge * 0.5}px`, whiteSpace: 'nowrap' }}>{two(remaining.seconds)} SN</span>}
  </div>;
}

export function CountdownCard({ name, remaining, finishedMessage = 'Başladı', position = 1, total = 1,
  readingKey = name, visible = true, onReady }) {
  return <WidgetFrame kind="countdown" label="GERİ SAYIM" icon={Timer} accent="#c2410c" background="#fff7ed" position={position} total={total}>
    {({ horizontal, bodyWidth, bodyHeight }) => {
      const nameHeight = clamp(bodyHeight * 0.2, 12, 110);
      const timeWidth = horizontal ? (bodyWidth - 5) * 2 / 3 : bodyWidth;
      const timeHeight = horizontal ? bodyHeight : Math.max(1, bodyHeight - nameHeight - 5);
      return <div className="w-full h-full min-w-0 min-h-0" style={{ display: 'grid', gap: 5,
        gridTemplateColumns: horizontal ? 'minmax(0, 1fr) minmax(0, 2fr)' : 'minmax(0, 1fr)',
        gridTemplateRows: horizontal ? 'minmax(0, 1fr)' : `${nameHeight}px minmax(0, 1fr)` }}>
        <WidgetText text={name || 'Yaklaşan etkinlik yok'} max={64} readingKey={readingKey} visible={visible}
          onReady={onReady} baseDuration={17000} />
        {name && remaining ? <div className="min-h-0 min-w-0">
          <CountdownTime remaining={remaining} width={timeWidth} height={timeHeight} />
        </div> : <WidgetText text={name ? finishedMessage : 'Yeni bir tarih ekleyebilirsiniz'} max={96} visible={visible}
          readingKey={readingKey} onReady={onReady} channel="status" baseDuration={17000} />}
      </div>;
    }}
  </WidgetFrame>;
}

export default function CountdownWidget({ settings }) {
  const now = useWidgetClock();
  const day = localDayKey(new Date(now));
  const items = useMemo(() => countdownItems(settings, new Date(`${day}T12:00:00`)), [settings, day]);
  const playback = useWidgetPlayback(items, item => `${item.name}:${item.date}:${item.finished_message || ''}`, 17000);
  const current = playback.current;
  return <CountdownCard {...playback} name={current?.name} remaining={current ? remainingTime(current.date, now) : null}
    finishedMessage={current?.finished_message?.trim() || 'Başladı'} />;
}
