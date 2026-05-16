import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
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

// Container yüksekliğine göre başlığın sığacağı en büyük font boyutunu seç
const FONT_STEPS = [40, 36, 32, 28, 24, 22, 20, 18, 16, 14];

export default function NewsWidget() {
  const { ref, px } = useContainerScale();
  const wrapperRef = useRef(null);
  const measureRef = useRef(null);
  const [items, setItems] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [error, setError] = useState('');
  const [fontSize, setFontSize] = useState(28);
  const [containerH, setContainerH] = useState(0);
  const [containerW, setContainerW] = useState(0);

  // RSS yükle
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

  // Otomatik döndürme
  useEffect(() => {
    if (items.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % items.length);
    }, 9000);
    return () => clearInterval(timer);
  }, [items.length]);

  // Container boyutunu izle
  useLayoutEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const update = () => {
      setContainerH(el.clientHeight);
      setContainerW(el.clientWidth);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const current = items[currentIndex % Math.max(items.length, 1)];
  const title = current?.title || '';

  // Auto-fit: container yüksekliğine sığan en büyük başlık fontunu seç
  useLayoutEffect(() => {
    if (!title || containerH <= 0 || containerW <= 0) {
      setFontSize(px(24));
      return;
    }
    const measure = measureRef.current;
    if (!measure) return;

    const padH = Math.round(containerW * 0.06);
    const padV = Math.round(containerH * 0.1);
    const availableH = Math.max(40, containerH - padV * 2);
    const availableW = Math.max(60, containerW - padH * 2);

    measure.style.width = `${availableW}px`;
    measure.style.fontFamily = 'Georgia, "Times New Roman", serif';
    measure.style.lineHeight = '1.15';
    measure.style.fontWeight = '900';
    measure.style.wordBreak = 'break-word';
    measure.textContent = title;

    let chosen = FONT_STEPS[FONT_STEPS.length - 1];
    for (const f of FONT_STEPS) {
      measure.style.fontSize = `${px(f)}px`;
      if (measure.scrollHeight <= availableH) {
        chosen = f;
        break;
      }
      chosen = f;
    }
    setFontSize(px(chosen));
  }, [title, containerH, containerW, px]);

  if (!items.length && !error) {
    return (
      <div
        ref={(node) => { ref.current = node; wrapperRef.current = node; }}
        className="w-full h-full flex items-center justify-center bg-white"
        style={{ padding: px(16) }}
      >
        <p className="font-bold text-slate-400 uppercase tracking-widest" style={{ fontSize: px(11) }}>
          Haberler yükleniyor…
        </p>
      </div>
    );
  }

  if (error && !items.length) {
    return (
      <div
        ref={(node) => { ref.current = node; wrapperRef.current = node; }}
        className="w-full h-full flex flex-col items-center justify-center bg-white"
        style={{ padding: px(16) }}
      >
        <p className="text-center text-slate-400" style={{ fontSize: px(12) }}>{error}</p>
      </div>
    );
  }

  return (
    <div
      ref={(node) => { ref.current = node; wrapperRef.current = node; }}
      className="w-full h-full flex flex-col bg-white relative overflow-hidden"
    >
      {/* Sol kırmızı şerit — küçük marka vurgusu */}
      <div
        className="absolute top-0 bottom-0 left-0"
        style={{ width: px(4), background: '#dc2626' }}
        aria-hidden="true"
      />

      {/* Gizli ölçüm */}
      <div
        ref={measureRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          visibility: 'hidden',
          pointerEvents: 'none',
          top: 0,
          left: 0,
          zIndex: -1,
        }}
      />

      <div
        className="flex-1 flex items-center justify-center"
        style={{ padding: `${px(20)} ${px(22)} ${px(20)} ${px(26)}` }}
      >
        <AnimatePresence mode="wait">
          <motion.p
            key={current?.id || currentIndex}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4 }}
            className="font-black text-slate-900 text-center"
            style={{
              fontFamily: 'Georgia, "Times New Roman", serif',
              fontSize: `${fontSize}px`,
              lineHeight: 1.15,
              wordBreak: 'break-word',
            }}
          >
            {title}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* Alt sayaç + nokta göstergesi (sadece birden fazla haber varsa) */}
      {items.length > 1 && (
        <div className="flex-shrink-0 flex items-center justify-center" style={{ padding: `${px(6)} ${px(12)}`, gap: px(5) }}>
          {items.slice(0, 8).map((_, i) => (
            <span
              key={i}
              className="rounded-full transition-all"
              style={{
                width: px(5),
                height: px(5),
                background: i === currentIndex % Math.min(items.length, 8) ? '#dc2626' : '#e2e8f0',
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
