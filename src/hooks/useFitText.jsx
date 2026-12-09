import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { findLargestFit } from '@/lib/fitText.js';

// Metni kutusuna sığan en büyük yazı boyutuna getirir (ikili arama).
// Kutu boyutu (ResizeObserver), metin ve izlenen değerler değişince yeniden hesaplanır.
export function useFitText({
  watch = '',
  max = 24,
  min = 11,
  lineHeight = 1.18,
} = {}) {
  const ref = useRef(null);
  const frameRef = useRef(null);
  const [fontSize, setFontSize] = useState(max);

  const fit = useCallback(() => {
    const el = ref.current;
    if (!el) return;

    el.style.lineHeight = String(lineHeight);
    const nextSize = findLargestFit({
      min,
      max,
      fits: (size) => {
        el.style.fontSize = size + 'px';
        // Kutu: p'nin kapsayıcısı. scrollHeight tam sayıya yuvarlandığı için 1 px pay bırakılır.
        const boxHeight = el.parentElement ? el.parentElement.clientHeight : el.clientHeight;
        return el.scrollHeight <= boxHeight + 1 && el.scrollWidth <= el.clientWidth + 1;
      },
    });
    el.style.fontSize = nextSize + 'px';

    setFontSize(prev => (prev === nextSize ? prev : nextSize));
  }, [lineHeight, max, min]);

  useLayoutEffect(() => {
    fit();
    const el = ref.current;
    if (!el) return undefined;

    const scheduleFit = () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      frameRef.current = requestAnimationFrame(fit);
    };

    // Metnin kendi yüksekliği yazı boyutuyla değişir; döngü olmasın diye kapsayıcı izlenir.
    const ro = new ResizeObserver(scheduleFit);
    ro.observe(el.parentElement || el);
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      ro.disconnect();
    };
  }, [fit, watch]);

  return { ref, fontSize, lineHeight };
}
