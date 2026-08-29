import React, { useMemo } from 'react';
import { Timer } from 'lucide-react';
import WidgetFrame from './WidgetFrame';
import WidgetText from './WidgetText';
import { useWidgetClock, useWidgetPlayback } from '@/hooks/useWidgetPlayback';
import { clamp, countdownItems, localDayKey, remainingTime } from '@/lib/widgetContent';

function TimeBlock({ value, label, emphasis, visible, labelSize, shortLabel }) {
  return <div className="min-w-0 min-h-0 flex flex-col" style={{ gap: 2 }}>
    <div className="flex-1 min-w-0 min-h-0" style={{ borderRadius: 6, padding: 2,
      color: emphasis ? '#ffffff' : '#172536', background: emphasis ? '#ea580c' : '#ffffff' }}>
      <WidgetText text={String(value).padStart(2, '0')} mono nowrap max={144} visible={visible} channel="number" />
    </div>
    <span aria-label={label} style={{ fontSize: labelSize, lineHeight: 1.1, textAlign: 'center', fontWeight: 800,
      color: '#9a3412', flexShrink: 0 }}>{shortLabel || label}</span>
  </div>;
}

export function CountdownCard({ name, remaining, finishedMessage = 'Başladı', position = 1, total = 1,
  readingKey = name, visible = true, onReady }) {
  return <WidgetFrame kind="countdown" label="GERİ SAYIM" icon={Timer} accent="#c2410c" background="#fff7ed" position={position} total={total}>
    {({ horizontal, bodyWidth, bodyHeight }) => {
      const inline = horizontal || bodyWidth / bodyHeight >= 1.6 || bodyHeight < 90;
      const labelSize = clamp(Math.min(bodyHeight * 0.08, bodyWidth / (inline ? 32 : 25)), 6, 12);
      const shortLabels = bodyWidth / (horizontal ? 6 : inline ? 4 : 3) < 45;
      return <div className="w-full h-full min-w-0 min-h-0" style={{ display: 'grid', gap: 5,
        gridTemplateColumns: horizontal ? 'minmax(0, 1fr) minmax(0, 2fr)' : 'minmax(0, 1fr)',
        gridTemplateRows: horizontal ? 'minmax(0, 1fr)' : `${clamp(bodyHeight * 0.24, 12, 130)}px minmax(0, 1fr)` }}>
        <WidgetText text={name || 'Yaklaşan etkinlik yok'} max={64} readingKey={readingKey} visible={visible}
          onReady={onReady} baseDuration={17000} />
        {name && remaining ? <div className="min-h-0 min-w-0" style={{ display: 'grid', gap: 4,
          gridTemplateColumns: inline ? 'repeat(4, minmax(0, 1fr))' : 'minmax(0, 1fr)',
          gridTemplateRows: inline ? 'minmax(0, 1fr)' : 'minmax(0, 1.2fr) minmax(0, 1fr)' }}>
          <TimeBlock value={remaining.days} label="Gün" emphasis visible={visible} labelSize={labelSize} />
          {inline ? ['hours', 'minutes', 'seconds'].map((key, i) => <TimeBlock key={key} value={remaining[key]}
            label={['Saat', 'Dakika', 'Saniye'][i]} shortLabel={shortLabels ? ['Sa', 'Dk', 'Sn'][i] : undefined} visible={visible} labelSize={labelSize} />) : <div className="min-h-0 min-w-0 grid grid-cols-3" style={{ gap: 4 }}>
            {['hours', 'minutes', 'seconds'].map((key, i) => <TimeBlock key={key} value={remaining[key]}
              label={['Saat', 'Dakika', 'Saniye'][i]} shortLabel={shortLabels ? ['Sa', 'Dk', 'Sn'][i] : undefined} visible={visible} labelSize={labelSize} />)}
          </div>}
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
