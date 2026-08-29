import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { readingDuration } from '@/lib/widgetContent';

// Yalnızca sabit viewport ölçülür; metnin boyu ResizeObserver döngüsü oluşturmaz.
export default function WidgetText({ text = '', max = 112, min, align = 'center', weight = 800,
  color = 'inherit', mono = false, nowrap = false, visible = true, readingKey = text,
  baseDuration = 7000, onReady, channel = 'main' }) {
  const viewportRef = useRef(null);
  const textRef = useRef(null);
  const [fit, setFit] = useState({ font: 10, distance: 0, measured: false, width: 0, height: 0 });
  const content = String(text);
  const family = mono ? 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace' : 'Inter, ui-sans-serif, system-ui, sans-serif';
  useLayoutEffect(() => {
    const viewport = viewportRef.current, element = textRef.current;
    if (!viewport || !element) return undefined;
    let frame, disposed = false;
    const measure = () => {
      if (disposed || !viewport.clientWidth || !viewport.clientHeight) return;
      const targetMin = nowrap ? 1 : min ?? (viewport.clientWidth < 150 || viewport.clientHeight < 85 ? 10 : 14);
      const minimum = Math.max(1, Math.min(targetMin, Math.floor(viewport.clientHeight / 1.3)));
      let low = minimum, high = max, font = minimum;
      if (!nowrap) {
        const context = document.createElement('canvas').getContext('2d');
        if (context) {
          context.font = `${weight} 100px ${family}`;
          const words = content.split(/\s+/u).filter(word => word.length <= 24 && !/[:/@_]/u.test(word));
          const longest = Math.max(0, ...words.map(word => context.measureText(word).width));
          if (longest) high = Math.max(minimum, Math.min(high, Math.floor(viewport.clientWidth * 99 / longest)));
        }
      }
      while (low <= high) {
        const candidate = Math.floor((low + high) / 2);
        element.style.fontSize = `${candidate}px`;
        if (element.scrollHeight <= viewport.clientHeight && element.scrollWidth <= viewport.clientWidth) {
          font = candidate;
          low = candidate + 1;
        } else high = candidate - 1;
      }
      element.style.fontSize = `${font}px`;
      const distance = Math.max(0, element.scrollHeight - viewport.clientHeight);
      const width = viewport.clientWidth, height = viewport.clientHeight;
      setFit(prev => prev.font === font && prev.distance === distance && prev.measured && prev.width === width && prev.height === height
        ? prev : { font, distance, measured: true, width, height });
    };
    const schedule = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(measure); };
    measure();
    const observer = new ResizeObserver(schedule);
    observer.observe(viewport);
    document.fonts?.ready.then(() => { if (!disposed) schedule(); });
    document.fonts?.addEventListener('loadingdone', schedule);
    return () => { disposed = true; cancelAnimationFrame(frame); observer.disconnect(); document.fonts?.removeEventListener('loadingdone', schedule); };
  }, [content, max, min, nowrap, weight, family]);
  const duration = readingDuration(fit.distance, baseDuration);
  useLayoutEffect(() => {
    textRef.current?.getAnimations().forEach(animation => { animation.currentTime = 0; });
  }, [content, fit.font, fit.distance]);
  useEffect(() => {
    if (fit.measured) onReady?.(readingKey, duration, channel);
  }, [readingKey, duration, channel, onReady, fit.measured]);
  return (
    <div ref={viewportRef} data-widget-viewport className="w-full h-full min-w-0 min-h-0 overflow-hidden flex"
      style={{ alignItems: fit.distance ? 'flex-start' : 'center' }}>
      <p ref={textRef} data-widget-text data-channel={channel} data-scroll-distance={fit.distance} data-display-ms={duration}
        data-fit-width={fit.width} data-fit-height={fit.height}
        className={fit.distance ? 'pano-announcement-scroll' : undefined}
        style={{ width: '100%', flexShrink: 0, margin: 0, fontSize: fit.font, lineHeight: 1.3,
          fontFamily: family, fontWeight: weight, fontVariantNumeric: mono ? 'tabular-nums' : undefined,
          whiteSpace: nowrap ? 'nowrap' : 'pre-wrap', overflowWrap: 'anywhere', textAlign: align, color,
          visibility: fit.measured ? 'visible' : 'hidden', '--scroll-distance': `-${fit.distance}px`,
          animationDuration: `${(duration - 500) / 1000}s`, animationIterationCount: 'infinite',
          animationPlayState: visible ? 'running' : 'paused' }}>{content}</p>
    </div>
  );
}
