import { useCallback, useEffect, useState } from 'react';
import { usePageVisibility } from './usePageVisibility.jsx';
import { safePosition } from '../lib/widgetContent.js';

export function useWidgetClock(interval = 1000) {
  const visible = usePageVisibility();
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!visible) return undefined;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), interval);
    return () => clearInterval(timer);
  }, [interval, visible]);
  return now;
}

// Liste küçülmesi render sırasında da güvenlidir; efektin çalışması beklenmez.
export function useWidgetPlayback(items, keyOf, base = 7000) {
  const visible = usePageVisibility();
  const [index, setIndex] = useState(0);
  const [reading, setReading] = useState(null);
  const position = safePosition(index, items.length);
  const current = items[position];
  const key = current ? keyOf(current) : 'empty';
  const onReady = useCallback((key, duration, channel = 'main') => {
    setReading(prev => {
      if (prev?.key === key && prev.channels[channel] === duration) return prev;
      return { key, channels: { ...(prev?.key === key ? prev.channels : {}), [channel]: duration } };
    });
  }, []);
  const duration = reading?.key === key && reading.channels.main
    ? Math.max(base, ...Object.values(reading.channels)) : 0;
  useEffect(() => {
    if (index !== position) setIndex(position);
  }, [index, position]);
  useEffect(() => {
    if (!visible || items.length < 2 || !duration) return undefined;
    const timer = setTimeout(() => setIndex(prev => (safePosition(prev, items.length) + 1) % items.length), duration);
    return () => clearTimeout(timer);
  }, [key, duration, visible, items.length, base]);
  return { current, position: position + 1, total: items.length, readingKey: key, visible, onReady };
}
