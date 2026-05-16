import React, { useEffect, useMemo, useState } from 'react';
import { useContainerScale } from '@/hooks/useContainerScale.jsx';

const TRT_EGITIM_RSS = 'https://www.trthaber.com/egitim_articles.rss';
const NEWS_ENDPOINTS = [
  '/api/trt-egitim-news',
  '/.netlify/functions/trt-egitim-news',
  TRT_EGITIM_RSS,
];

function textFrom(node, tagName) {
  return node.querySelector(tagName)?.textContent?.trim() || '';
}

function parseRss(xmlText) {
  const doc = new DOMParser().parseFromString(xmlText, 'application/xml');
  if (doc.querySelector('parsererror')) throw new Error('RSS okunamadı');

  return Array.from(doc.querySelectorAll('item')).slice(0, 12).map((item, index) => ({
    id: textFrom(item, 'guid') || textFrom(item, 'link') || `news-${index}`,
    title: textFrom(item, 'title'),
    description: textFrom(item, 'description').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim(),
    link: textFrom(item, 'link'),
    pubDate: textFrom(item, 'pubDate'),
  })).filter(item => item.title);
}

async function fetchNews() {
  let lastError = null;

  for (const endpoint of NEWS_ENDPOINTS) {
    try {
      const response = await fetch(endpoint, {
        headers: { Accept: 'application/rss+xml, application/xml, text/xml' },
        cache: 'no-store',
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return parseRss(await response.text());
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error('Haberler alınamadı');
}

function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

export default function NewsWidget() {
  const { ref, px } = useContainerScale();
  const [items, setItems] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const news = await fetchNews();
        if (!cancelled) {
          setItems(news);
          setError('');
        }
      } catch (err) {
        if (!cancelled) setError(err?.message || 'Haberler alınamadı');
      }
    };

    load();
    const timer = setInterval(load, 10 * 60 * 1000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (items.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % items.length);
    }, 9000);
    return () => clearInterval(timer);
  }, [items.length]);

  const current = items[currentIndex % Math.max(items.length, 1)];
  const secondary = useMemo(() => {
    if (items.length <= 1) return [];
    return items.filter((_, index) => index !== currentIndex).slice(0, 3);
  }, [items, currentIndex]);

  if (!items.length && !error) {
    return (
      <div ref={ref} className="w-full h-full flex items-center justify-center bg-white" style={{ padding: px(16) }}>
        <p className="font-bold text-slate-400 uppercase tracking-widest" style={{ fontSize: px(11) }}>TRT Eğitim haberleri yükleniyor</p>
      </div>
    );
  }

  if (error && !items.length) {
    return (
      <div ref={ref} className="w-full h-full flex flex-col items-center justify-center bg-white" style={{ padding: px(16) }}>
        <p className="font-black text-slate-700" style={{ fontSize: px(18) }}>TRT Eğitim Haberleri</p>
        <p className="text-center text-slate-400 mt-2" style={{ fontSize: px(11) }}>{error}</p>
      </div>
    );
  }

  return (
    <div ref={ref} className="w-full h-full flex flex-col overflow-hidden bg-white" style={{ padding: px(14) }}>
      <div className="flex items-center justify-between flex-shrink-0" style={{ marginBottom: px(10) }}>
        <div>
          <p className="font-black text-slate-800 leading-none" style={{ fontSize: px(16) }}>TRT Eğitim Haberleri</p>
          <p className="font-bold uppercase tracking-widest text-blue-600" style={{ fontSize: px(8), marginTop: px(4) }}>
            trthaber.com/egitim
          </p>
        </div>
        <div className="bg-blue-50 text-blue-700 font-black rounded-sm" style={{ fontSize: px(10), padding: `${px(5)} ${px(8)}` }}>
          RSS
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-hidden">
        <div className="border-l-4 border-blue-600" style={{ paddingLeft: px(12), marginBottom: px(12) }}>
          <p className="font-black text-slate-900 leading-tight" style={{ fontSize: px(20) }}>
            {current?.title}
          </p>
          {current?.description && (
            <p className="text-slate-600 leading-snug" style={{ fontSize: px(12), marginTop: px(8) }}>
              {current.description}
            </p>
          )}
          {current?.pubDate && (
            <p className="font-semibold text-slate-400" style={{ fontSize: px(10), marginTop: px(8) }}>
              {formatDate(current.pubDate)}
            </p>
          )}
        </div>

        {secondary.length > 0 && (
          <div className="space-y-1.5">
            {secondary.map(item => (
              <div key={item.id} className="border-t border-slate-100" style={{ paddingTop: px(7) }}>
                <p className="font-bold text-slate-700 leading-tight line-clamp-2" style={{ fontSize: px(11) }}>
                  {item.title}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
