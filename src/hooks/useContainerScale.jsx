import { useState, useEffect, useRef, useCallback } from 'react';

// Reference: a "small" widget cell ~200px wide
// px(16) at scale=1 => 16px, at 400px container => 32px etc.
const DEFAULT_BASE_WIDTH = 200;

export function useContainerScale(baseWidth = DEFAULT_BASE_WIDTH) {
  const ref = useRef(null);
  const [scale, setScale] = useState(1);
  const [dims, setDims] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const update = (w, h) => {
      const s = w / baseWidth;
      setScale(Math.min(6, Math.max(0.3, s)));
      setDims({ width: w, height: h });
    };

    const ro = new ResizeObserver(entries => {
      const cr = entries[0].contentRect;
      update(cr.width, cr.height);
    });
    ro.observe(el);
    update(el.clientWidth, el.clientHeight);

    return () => ro.disconnect();
  }, []);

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
