import { useState, useEffect, useRef, useCallback } from 'react';

// Reference: a "small" widget cell ~200px wide
// px(16) at scale=1 => 16px, at 400px container => 32px etc.
const DEFAULT_BASE_WIDTH = 200;

export function useContainerScale(baseWidth = DEFAULT_BASE_WIDTH) {
  const ref = useRef(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const update = (w) => {
      const s = w / baseWidth;
      setScale(Math.min(6, Math.max(0.3, s)));
    };

    const ro = new ResizeObserver(entries => {
      update(entries[0].contentRect.width);
    });
    ro.observe(el);
    update(el.clientWidth);

    return () => ro.disconnect();
  }, []);

  const px = useCallback((base) => `${Math.round(base * scale)}px`, [scale]);

  return { ref, scale, px };
}