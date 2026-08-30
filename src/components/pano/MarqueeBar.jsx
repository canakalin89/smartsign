import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { usePageVisibility } from '@/hooks/usePageVisibility.jsx';
import { useScale } from '@/hooks/useScale.jsx';
import { marqueeDuration, nextMarqueeIndex, normalizeMarqueeLines } from '@/lib/marquee.js';

const MESSAGE_GAP_MS = 700;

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
  const [currentIndex, setCurrentIndex] = useState(0);
  const [phase, setPhase] = useState('moving');
  const [motion, setMotion] = useState({ duration: 20, start: 0, end: 0, ready: false });
  const messages = useMemo(() => normalizeMarqueeLines(text), [text]);
  const currentMessage = messages[currentIndex % Math.max(1, messages.length)] || '';
  const scaledFontSize = Math.round(fontSize * factor);
  const scaledPaddingY = Math.round(paddingY * factor);

  useLayoutEffect(() => {
    setCurrentIndex(0);
    setPhase('moving');
  }, [messages]);

  useLayoutEffect(() => {
    if (!currentMessage) return undefined;

    let cancelled = false;
    let frame = 0;
    setMotion(previous => ({ ...previous, ready: false }));

    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (cancelled || !containerRef.current || !sampleRef.current) return;

        const containerWidth = containerRef.current.getBoundingClientRect().width;
        const messageWidth = sampleRef.current.getBoundingClientRect().width;
        const distance = Math.max(1, containerWidth + messageWidth);
        const duration = marqueeDuration(distance, speed);

        setMotion(previous => {
          if (
            previous.ready
            && Math.abs(previous.duration - duration) < 0.05
            && Math.abs(previous.start - containerWidth) < 0.5
            && Math.abs(previous.end + messageWidth) < 0.5
          ) return previous;
          return { duration, start: containerWidth, end: -messageWidth, ready: true };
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
  }, [currentMessage, factor, scaledFontSize, speed]);

  useLayoutEffect(() => {
    if (phase !== 'waiting' || messages.length === 0) return undefined;
    const timer = window.setTimeout(() => {
      setCurrentIndex(index => nextMarqueeIndex(index, messages.length));
      setPhase('moving');
    }, MESSAGE_GAP_MS);
    return () => window.clearTimeout(timer);
  }, [messages.length, phase]);

  if (messages.length === 0) return null;

  return (
    <div
      ref={containerRef}
      aria-label={messages.join(' ')}
      className="overflow-hidden relative flex-shrink-0"
      style={{
        background: bgColor,
        paddingTop: scaledPaddingY,
        paddingBottom: scaledPaddingY,
        clipPath: 'inset(0)',
        '--marquee-duration': `${motion.duration}s`,
        '--marquee-start': `${motion.start}px`,
        '--marquee-end': `${motion.end}px`,
        '--marquee-play-state': isPageVisible && !paused ? 'running' : 'paused',
      }}
    >
      <div className="absolute inset-0 z-0" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }} />
      <div
        aria-label={`${currentMessage} (${currentIndex + 1}/${messages.length})`}
        className="pano-marquee-stage relative z-0 font-heading font-black tracking-widest uppercase"
        style={{ color: textColor, fontSize: scaledFontSize }}
      >
        <span aria-hidden="true" className="invisible">M</span>
        <span ref={sampleRef} aria-hidden="true" className="pano-marquee-measure">{currentMessage}</span>
        {phase === 'moving' && motion.ready && (
          <span
            key={`${currentIndex}-${currentMessage}`}
            aria-hidden="true"
            className="pano-marquee-message"
            onAnimationEnd={() => setPhase('waiting')}
          >
            {currentMessage}
          </span>
        )}
      </div>
    </div>
  );
}
