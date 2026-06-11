import { useEffect, useRef } from 'react';
import { ADSENSE_CLIENT, ADSENSE_SLOTS } from '@/lib/adsense';
import { reportWarning } from '@/lib/logger';

// Akış içi, sabit yerleşimli AdSense reklam alanı. Sayfa içeriğinin üzerine
// binmez; reklam doldurulamazsa (data-ad-status="unfilled") CSS ile gizlenir.
export default function AdSenseAd({ slot, className = '' }) {
  const slotId = ADSENSE_SLOTS[slot] || '';
  const pushed = useRef(false);

  useEffect(() => {
    if (!ADSENSE_CLIENT || !slotId || pushed.current) return;
    pushed.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (err) {
      reportWarning('AdSense reklamı yüklenemedi', err);
    }
  }, [slotId]);

  if (!ADSENSE_CLIENT || !slotId) return null;

  return (
    <div className={`mx-auto w-full max-w-6xl px-5 ${className}`}>
      <ins
        className="adsbygoogle"
        style={{ display: 'block', minHeight: 100 }}
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}
