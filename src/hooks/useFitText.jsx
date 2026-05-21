import { useCallback, useLayoutEffect, useRef, useState } from 'react';

export function useFitText({
  watch = '',
  max = 24,
  min = 11,
  step = 1,
  lineHeight = 1.18,
} = {}) {
  const ref = useRef(null);
  const frameRef = useRef(null);
  const [fontSize, setFontSize] = useState(max);

  const fit = useCallback(() => {
    const el = ref.current;
    if (!el) return;

    let nextSize = max;
    el.style.fontSize = `${nextSize}px`;
    el.style.lineHeight = String(lineHeight);

    while (
      nextSize > min &&
      (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1)
    ) {
      nextSize -= step;
      el.style.fontSize = `${nextSize}px`;
    }

    setFontSize(prev => (prev === nextSize ? prev : nextSize));
  }, [lineHeight, max, min, step]);

  useLayoutEffect(() => {
    fit();
    const el = ref.current;
    if (!el) return undefined;

    const scheduleFit = () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      frameRef.current = requestAnimationFrame(fit);
    };

    const ro = new ResizeObserver(scheduleFit);
    ro.observe(el);
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      ro.disconnect();
    };
  }, [fit, watch]);

  return { ref, fontSize, lineHeight };
}
