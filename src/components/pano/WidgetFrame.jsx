import React from 'react';
import { useContainerScale } from '@/hooks/useContainerScale.jsx';
import { getWidgetFrame } from '@/lib/widgetContent';

export default function WidgetFrame({ kind, label, icon: Icon, accent = '#1d4ed8', background = '#ffffff',
  color = '#172536', position = 1, total = 1, backdrop, children }) {
  const { ref, width, height } = useContainerScale();
  const frame = getWidgetFrame(width, height);
  return (
    <div ref={ref} data-widget-card={kind} data-frame-width={width} data-frame-height={height} data-widget-orientation={frame.horizontal ? 'horizontal' : 'vertical'}
      className="w-full h-full relative overflow-hidden flex flex-col min-h-0 min-w-0"
      style={{ background, color, borderLeft: `3px solid ${accent}` }}>
      {backdrop}
      {frame.header && <div data-widget-header className="relative flex items-center justify-between flex-shrink-0"
        style={{ height: 30, padding: `0 ${frame.paddingX}px`, gap: 8, color: accent }}>
        <span className="flex items-center font-bold" style={{ gap: 6, fontSize: 11, letterSpacing: '0.06em', minWidth: 0 }}>
          {Icon && <Icon size={14} style={{ flexShrink: 0 }} aria-hidden="true" />}{label}
        </span>
        {total > 1 && <span data-widget-position style={{ fontSize: 10, whiteSpace: 'nowrap', flexShrink: 0 }}>{position} / {total}</span>}
      </div>}
      <div className="relative flex-1 min-h-0 min-w-0" style={{ padding: `${frame.paddingY}px ${frame.paddingX}px` }}>
        <div data-widget-body className="w-full h-full min-h-0 min-w-0">
          {typeof children === 'function' ? children(frame) : children}
        </div>
      </div>
    </div>
  );
}
