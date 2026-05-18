import { useState, useEffect, useRef, useCallback } from 'react';

// Reference: a "small" widget cell ~200px wide
// px(16) at scale=1 => 16px, at 400px container => 32px etc.
const DEFAULT_BASE_WIDTH = 200;

export function useContainerScale(baseWidth = DEFAULT_BASE_WIDTH) {
  const ref = useRef(null);
  const frameRef = useRef(null);
  const lastSizeRef = useRef({ width: 0, height: 0, scale: 1 });
  const [scale, setScale] = useState(1);
  const [dims, setDims] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const update = (w, h) => {
      const width = Math.round(w || 0);
      const height = Math.round(h || 0);
      const nextScale = Math.min(6, Math.max(0.3, width / baseWidth));
      const last = lastSizeRef.current;

      if (
        width === last.width &&
        height === last.height &&
        Math.abs(nextScale - last.scale) < 0.001
      ) {
        return;
      }

      lastSizeRef.current = { width, height, scale: nextScale };
      setScale(nextScale);
      setDims({ width, height });
    };

    const ro = new ResizeObserver(entries => {
      const cr = entries[0].contentRect;
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      frameRef.current = requestAnimationFrame(() => {
        update(cr.width, cr.height);
      });
    });
    ro.observe(el);
    update(el.clientWidth, el.clientHeight);

    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      ro.disconnect();
    };
  }, [baseWidth]);

  const px = useCallback((base) => `${Math.round(base * scale)}px`, [scale]);

  const aspectRatio = dims.height > 0 ? dims.width / dims.height : 1;
  const isWide = aspectRatio >= 1.35;
  const isTall = aspectRatio <= 0.75;
  const isCompact = dims.width > 0 && dims.height > 0 && (dims.width < 220 || dims.height < 150);

  return {
    ref,
    scale,
    px,
    width: dims.width,
    height: dims.height,
    aspectRatio,
    isWide,
    isTall,
    isCompact,
  };
}
