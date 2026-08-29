import React, { useMemo } from 'react';
import { Cake } from 'lucide-react';
import WidgetFrame from './WidgetFrame';
import WidgetText from './WidgetText';
import { useWidgetClock, useWidgetPlayback } from '@/hooks/useWidgetPlayback';
import { birthdaysForDay, clamp, localDayKey } from '@/lib/widgetContent';

export function BirthdayCard({ name, logo, position = 1, total = 1, readingKey = name, visible = true, onReady }) {
  const backdrop = logo && <div className="absolute inset-0 pointer-events-none" style={{
    background: `url(${logo}) center / 55% no-repeat`, opacity: 0.08 }} />;
  return <WidgetFrame kind="birthday" label="DOĞUM GÜNÜ" icon={Cake} accent="#b45309" background="#fffbeb"
    position={position} total={total} backdrop={backdrop}>
    {({ horizontal, bodyWidth, bodyHeight }) => {
      const showIcon = bodyHeight >= 100 && bodyWidth >= 180;
      const iconSize = clamp(Math.min(bodyWidth * 0.2, bodyHeight * 0.17), 24, 80);
      const greetingHeight = bodyHeight >= 100 ? clamp(bodyHeight * 0.12, 16, 36) : 0;
      return <div className="w-full h-full min-h-0 min-w-0 flex" style={{ flexDirection: horizontal ? 'row' : 'column', gap: showIcon ? 8 : 2 }}>
        {showIcon && <div className="flex items-center justify-center flex-shrink-0" style={{ alignSelf: 'center',
          width: iconSize, height: iconSize, borderRadius: 14, background: '#fef3c7', color: '#b45309' }}>
          <Cake style={{ width: iconSize * 0.6, height: iconSize * 0.6 }} aria-hidden="true" />
        </div>}
        <div className="flex-1 min-h-0 min-w-0 flex flex-col" style={{ gap: greetingHeight ? 4 : 0 }}>
          <div className="flex-1 min-h-0 min-w-0">
            <WidgetText text={name || 'Bugün doğan öğrenci yok'} readingKey={readingKey} visible={visible} onReady={onReady} />
          </div>
          {!!name && !!greetingHeight && <div style={{ height: greetingHeight, flexShrink: 0 }}>
            <WidgetText text="İyi ki doğdun!" color="#b45309" max={32} min={10} visible={visible} channel="greeting" />
          </div>}
        </div>
      </div>;
    }}
  </WidgetFrame>;
}

export default function BirthdayWidget({ birthdays, settings }) {
  const now = useWidgetClock(30000);
  const day = localDayKey(new Date(now));
  const items = useMemo(() => birthdaysForDay(birthdays, day), [birthdays, day]);
  const playback = useWidgetPlayback(items, item => `${item.id || ''}:${item.name}:${item.birth_date}`);
  return <BirthdayCard {...playback} name={playback.current?.name} logo={settings?.logo_url} />;
}
