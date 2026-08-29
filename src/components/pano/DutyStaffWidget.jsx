import React, { useMemo } from 'react';
import { UserCheck } from 'lucide-react';
import WidgetFrame from './WidgetFrame';
import WidgetText from './WidgetText';
import { useWidgetClock, useWidgetPlayback } from '@/hooks/useWidgetPlayback';
import { clamp, dutyAreasForDay, localDayKey } from '@/lib/widgetContent';

export function DutyStaffCard({ area, names = [], dateLabel = '', position = 1, total = 1,
  readingKey = names.join('\n'), visible = true, onReady }) {
  return <WidgetFrame kind="duty" label="NÖBETÇİ ÖĞRETMEN" icon={UserCheck} accent="#1d4ed8" position={position} total={total}>
    {({ horizontal, bodyHeight }) => <div className="w-full h-full min-h-0 min-w-0" style={{ display: 'grid', gap: 5,
      gridTemplateColumns: horizontal ? 'minmax(0, 1fr) minmax(0, 2.4fr)' : 'minmax(0, 1fr)',
      gridTemplateRows: horizontal ? 'minmax(0, 1fr)' : `${clamp(bodyHeight * 0.24, 14, 90)}px minmax(0, 1fr)` }}>
      <div className="min-w-0 min-h-0" style={{ background: '#eff6ff', borderRadius: 6, padding: 2 }}>
        <WidgetText text={area || dateLabel} max={32} min={10} color="#1d4ed8" visible={visible}
          readingKey={readingKey} onReady={onReady} channel="area" />
      </div>
      <WidgetText text={names.length ? names.join('\n') : 'Bugün nöbet yok'} max={112} visible={visible}
        readingKey={readingKey} onReady={onReady} />
    </div>}
  </WidgetFrame>;
}

export default function DutyStaffWidget({ dutyStaff }) {
  const now = useWidgetClock(30000);
  const day = localDayKey(new Date(now));
  const items = useMemo(() => dutyAreasForDay(dutyStaff, day), [dutyStaff, day]);
  const playback = useWidgetPlayback(items, item => `${item.area}:${item.teachers.map(t => t.teacher_name).join('\n')}`);
  return <DutyStaffCard {...playback} area={playback.current?.area}
    names={playback.current?.teachers.map(teacher => teacher.teacher_name) || []}
    dateLabel={new Date(now).toLocaleDateString('tr-TR')} />;
}
