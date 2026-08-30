import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { usePageVisibility } from '@/hooks/usePageVisibility.jsx';
import { useScale } from '@/hooks/useScale.jsx';
import { marqueeDuration, normalizeMarqueeText } from '@/lib/marquee.js';

export default function MarqueeBar({
  text,
  speed = 5,
  bgColor = '#1e3a5f',
  textColor = 'rgba(255,255,255,0.85)',
  paddingY = 12,
  fontSize = 22,
  paused = false,
}) {
  const isPageVisible = usePageVisibility();
  const { factor } = useScale();
  const containerRef = useRef(null);
  const sampleRef = useRef(null);
  const [motion, setMotion] = useState({ repeats: 1, duration: 20, gap: 220 });
  const marqueeText = useMemo(() => normalizeMarqueeText(text), [text]);
  const scaledFontSize = Math.round(fontSize * factor);
  const scaledPaddingY = Math.round(paddingY * factor);

  useLayoutEffect(() => {
    if (!marqueeText) return undefined;

    let cancelled = false;
    let frame = 0;

    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (cancelled || !containerRef.current || !sampleRef.current) return;

        const containerWidth = containerRef.current.getBoundingClientRect().width;
        const messageWidth = sampleRef.current.getBoundingClientRect().width;
        const gap = Math.max(160 * factor, containerWidth * 0.2, scaledFontSize * 8);
        const separatorWidth = scaledFontSize * 2.75;
        const copyWidth = Math.max(1, messageWidth + separatorWidth + gap);
        const repeats = Math.max(1, Math.ceil((containerWidth + gap) / copyWidth));
        const distance = copyWidth * repeats;
        const duration = marqueeDuration(distance, speed);

        setMotion(previous => {
          if (
            previous.repeats === repeats
            && Math.abs(previous.duration - duration) < 0.05
            && Math.abs(previous.gap - gap) < 0.5
          ) return previous;
          return { repeats, duration, gap };
        });
      });
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(containerRef.current);
    observer.observe(sampleRef.current);
    document.fonts?.ready.then(measure);

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [factor, marqueeText, scaledFontSize, speed]);

  if (!marqueeText) return null;

  const copies = Array.from({ length: motion.repeats }, (_, index) => (
    <span className="pano-marquee-copy" key={index}>
      <span>{marqueeText}</span>
      <span aria-hidden="true" className="pano-marquee-separator">•</span>
    </span>
  ));

  return (
    <div
      ref={containerRef}
      aria-label={marqueeText.replaceAll(' • ', ' ')}
      className="overflow-hidden relative flex-shrink-0"
      style={{
        background: bgColor,
        paddingTop: scaledPaddingY,
        paddingBottom: scaledPaddingY,
        clipPath: 'inset(0)',
        '--marquee-duration': `${motion.duration}s`,
        '--marquee-gap': `${motion.gap}px`,
        '--marquee-play-state': isPageVisible && !paused ? 'running' : 'paused',
      }}
    >
      <div className="absolute inset-0 z-0" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }} />
      <span
        ref={sampleRef}
        aria-hidden="true"
        className="pano-marquee-measure font-heading font-black tracking-widest uppercase"
        style={{ fontSize: scaledFontSize }}
      >
        {marqueeText}
      </span>
      <div
        aria-hidden="true"
        className="pano-marquee-track relative z-0 font-heading font-black tracking-widest uppercase"
        style={{ color: textColor, fontSize: scaledFontSize }}
      >
        <div className="pano-marquee-group">{copies}</div>
        <div className="pano-marquee-group">{copies}</div>
      </div>
    </div>
  );
}
