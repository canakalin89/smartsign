import React, { useEffect, useState } from 'react';
import { Newspaper } from 'lucide-react';
import WidgetFrame from './WidgetFrame';
import WidgetText from './WidgetText';
import { usePageVisibility } from '@/hooks/usePageVisibility.jsx';
import { useWidgetPlayback } from '@/hooks/useWidgetPlayback';
import { fetchTrtEducationNews } from '@/lib/trtNewsFeed';

function NewsBackdrop({ src }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return null;
  return <div className="absolute inset-0 pointer-events-none">
    <img src={src} alt="" className="w-full h-full object-cover" onError={() => setFailed(true)} />
    <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(15,23,42,.60), rgba(15,23,42,.94))' }} />
  </div>;
}

function NewsContent({ item, frame, visible, readingKey, onReady }) {
  const showSummary = !!item?.summary && frame.bodyHeight >= 230 && frame.bodyWidth >= 280;
  useEffect(() => {
    if (!showSummary) onReady?.(readingKey, 10000, 'summary');
  }, [showSummary, readingKey, onReady]);
  return <div className="w-full h-full min-h-0 min-w-0" style={{ display: 'grid', gap: showSummary ? 8 : 0,
    gridTemplateRows: showSummary ? 'minmax(0, 2.3fr) minmax(0, 1fr)' : 'minmax(0, 1fr)' }}>
    <WidgetText text={item?.title || 'Şu anda haber yok'} max={96} align="left" visible={visible}
      readingKey={readingKey} onReady={onReady} baseDuration={10000} />
    {showSummary && <WidgetText text={item.summary} max={32} min={14} align="left" color="#e2e8f0"
      weight={550} readingKey={readingKey} onReady={onReady} channel="summary" visible={visible} baseDuration={10000} />}
  </div>;
}

export function NewsCard({ item, position = 1, total = 1, readingKey = item?.title, visible = true, onReady, offline = false }) {
  return <WidgetFrame kind="news" label={offline ? 'HABERLER · ÇEVRİMDIŞI' : 'HABERLER'} icon={Newspaper}
    accent="#fca5a5" background="#0f172a" color="#ffffff" position={position} total={total}
    backdrop={<NewsBackdrop key={item?.image || 'none'} src={item?.image} />}>
    {frame => <NewsContent item={item} frame={frame} visible={visible} readingKey={readingKey} onReady={onReady} />}
  </WidgetFrame>;
}

export default function NewsWidget() {
  const visible = usePageVisibility();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  useEffect(() => {
    if (!visible) return undefined;
    let cancelled = false;
    const load = async () => {
      try {
        const news = await fetchTrtEducationNews();
        if (!cancelled) { setItems(news); setError(false); }
      } catch {
        // Geçici bağlantı hatasında son başarılı haberler yayında kalır.
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    const timer = setInterval(load, 10 * 60 * 1000);
    return () => { cancelled = true; clearInterval(timer); };
  }, [visible]);
  const playback = useWidgetPlayback(items, item => `${item.id}:${item.title}:${item.summary}`, 10000);
  const fallback = loading ? 'Haberler yükleniyor…' : error ? 'Haberler alınamadı. Bağlantı yeniden denenecek.' : 'Şu anda haber yok';
  return <NewsCard {...playback} item={playback.current || { title: fallback }} offline={error && items.length > 0} />;
}
