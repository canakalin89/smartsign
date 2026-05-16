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

// RSS item'ından görsel URL'i çıkar — enclosure, media:thumbnail, media:content,
// description içindeki <img>, content:encoded içindeki <img> sırasıyla denenir.
function extractImageUrl(item) {
  // 1. <enclosure url="..." type="image/...">
  const enclosure = item.querySelector('enclosure');
  if (enclosure) {
    const type = enclosure.getAttribute('type') || '';
    const url = enclosure.getAttribute('url');
    if (url && (type.startsWith('image/') || !type)) return url;
  }
  // 2. <media:thumbnail url="...">
  const mediaThumb = item.getElementsByTagNameNS('*', 'thumbnail')[0];
  if (mediaThumb) {
    const url = mediaThumb.getAttribute('url');
    if (url) return url;
  }
  // 3. <media:content url="..." medium="image">
  const mediaContents = item.getElementsByTagNameNS('*', 'content');
  for (const mc of mediaContents) {
    const medium = mc.getAttribute('medium') || '';
    const type = mc.getAttribute('type') || '';
    const url = mc.getAttribute('url');
    if (url && (medium === 'image' || type.startsWith('image/'))) return url;
  }
  // 4. <itunes:image href="..."> veya benzeri
  const itunesImage = item.getElementsByTagNameNS('*', 'image')[0];
  if (itunesImage) {
    const href = itunesImage.getAttribute('href') || itunesImage.getAttribute('url');
    if (href) return href;
  }
  // 5. description / content:encoded içindeki ilk <img src="...">
  const descText = textFrom(item, 'description') ||
    item.getElementsByTagNameNS('*', 'encoded')[0]?.textContent || '';
  const imgMatch = descText.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (imgMatch?.[1]) return imgMatch[1];
  return null;
}

// HTML etiketlerini at, fazla boşlukları sadeleştir
function stripHtml(html) {
  if (!html) return '';
  return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ').trim();
}

// Tek cümlelik özet üret: ilk cümleyi al; çok uzunsa ~140 karakterde kes.
function firstSentence(text, maxChars = 140) {
  if (!text) return '';
  // İlk cümle sonu işareti (. ! ?) ardından boşluk veya tırnak ya da satır sonu.
  const m = text.match(/^[\s\S]*?[.!?…](?=\s|$|["'»”])/);
  let sentence = (m ? m[0] : text).trim();
  // Sonundaki yaygın "yazısının devamı için..." gibi reklam ifadelerini at
  sentence = sentence.replace(/\s*(Yazının devamı.*|Devamı.*|Daha fazlası.*|Habere göre.*)$/i, '').trim();
  if (sentence.length <= maxChars) return sentence;
  // Maks karakter sınırı: son kelime sınırında kes ve …
  const cut = sentence.slice(0, maxChars);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > 60 ? cut.slice(0, lastSpace) : cut).trim() + '…';
}

function parseRss(xmlText) {
  const doc = new DOMParser().parseFromString(xmlText, 'application/xml');
  if (doc.querySelector('parsererror')) throw new Error('RSS okunamadı');
  return Array.from(doc.querySelectorAll('item')).slice(0, 12).map((item, index) => ({
    id: textFrom(item, 'guid') || textFrom(item, 'link') || `news-${index}`,
    title: textFrom(item, 'title'),
    summary: firstSentence(stripHtml(textFrom(item, 'description'))),
    image: extractImageUrl(item),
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

const TITLE_STEPS = [40, 36, 32, 28, 26, 24, 22, 20, 18, 16];

export default function NewsWidget() {
  const { ref, px } = useContainerScale();
  const wrapperRef = useRef(null);
  const measureRef = useRef(null);
  const [items, setItems] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [error, setError] = useState('');
  const [titleFontSize, setTitleFontSize] = useState(28);
  const [containerH, setContainerH] = useState(0);
  const [containerW, setContainerW] = useState(0);
  const [imageOk, setImageOk] = useState(true);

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
    }, 10000);
    return () => clearInterval(timer);
  }, [items.length]);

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
  const summary = current?.summary || '';
  const hasImage = !!(current?.image && imageOk);

  // Görsel her haberle yeniden yüklenecek; reset
  useEffect(() => {
    setImageOk(true);
  }, [current?.id]);

  // Auto-fit başlık fontu — yarısı (alt) açıklama için ayrılır
  useLayoutEffect(() => {
    if (!title || containerH <= 0 || containerW <= 0) {
      setTitleFontSize(px(24));
      return;
    }
    const measure = measureRef.current;
    if (!measure) return;

    const padH = Math.round(containerW * 0.05);
    const availableW = Math.max(60, containerW - padH * 2);
    // Başlığın alacağı maksimum dikey alan: alttaki özet için ~%25 rezerve.
    const reservedDesc = summary ? Math.round(containerH * 0.28) : Math.round(containerH * 0.12);
    const availableH = Math.max(48, containerH - reservedDesc - Math.round(containerH * 0.18));

    measure.style.width = `${availableW}px`;
    measure.style.fontFamily = 'Georgia, "Times New Roman", serif';
    measure.style.lineHeight = '1.15';
    measure.style.fontWeight = '900';
    measure.style.wordBreak = 'break-word';
    measure.textContent = title;

    let chosen = TITLE_STEPS[TITLE_STEPS.length - 1];
    for (const f of TITLE_STEPS) {
      measure.style.fontSize = `${px(f)}px`;
      if (measure.scrollHeight <= availableH) {
        chosen = f;
        break;
      }
      chosen = f;
    }
    setTitleFontSize(px(chosen));
  }, [title, summary, containerH, containerW, px]);

  if (!items.length && !error) {
    return (
      <div
        ref={(node) => { ref.current = node; wrapperRef.current = node; }}
        className="w-full h-full flex items-center justify-center bg-slate-900"
      >
        <p className="text-slate-400 uppercase tracking-widest" style={{ fontSize: px(11) }}>
          Haberler yükleniyor…
        </p>
      </div>
    );
  }

  if (error && !items.length) {
    return (
      <div
        ref={(node) => { ref.current = node; wrapperRef.current = node; }}
        className="w-full h-full flex flex-col items-center justify-center bg-slate-900"
        style={{ padding: px(16) }}
      >
        <p className="text-slate-400 text-center" style={{ fontSize: px(12) }}>{error}</p>
      </div>
    );
  }

  return (
    <div
      ref={(node) => { ref.current = node; wrapperRef.current = node; }}
      className="w-full h-full relative overflow-hidden"
      style={{ background: '#0f172a' }}
    >
      {/* Gizli ölçüm div'i */}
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

      {/* Arkaplan görseli (varsa) — fade ile geçiş */}
      <AnimatePresence mode="wait">
        {hasImage && (
          <motion.div
            key={`bg-${current?.id || currentIndex}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, scale: 1.02 }}
            exit={{ opacity: 0 }}
            transition={{ opacity: { duration: 0.6 }, scale: { duration: 10, ease: 'linear' } }}
            className="absolute inset-0"
          >
            <img
              src={current.image}
              alt=""
              className="w-full h-full object-cover"
              onError={() => setImageOk(false)}
              loading="lazy"
            />
            {/* Koyu degrade — alt tarafta daha koyu, okunabilirlik için */}
            <div
              className="absolute inset-0"
              style={{
                background: 'linear-gradient(180deg, rgba(15,23,42,0.45) 0%, rgba(15,23,42,0.65) 45%, rgba(15,23,42,0.92) 100%)',
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Görsel yoksa: hafif desen + sol kırmızı şerit */}
      {!hasImage && (
        <div
          className="absolute top-0 bottom-0 left-0"
          style={{ width: px(4), background: '#dc2626' }}
          aria-hidden="true"
        />
      )}

      {/* Üst sol marka rozeti */}
      <div
        className="absolute z-10 font-bold uppercase rounded-full"
        style={{
          top: px(12),
          left: px(12),
          background: '#dc2626',
          color: '#ffffff',
          fontSize: px(9),
          letterSpacing: '0.18em',
          padding: `${px(3)} ${px(9)}`,
        }}
      >
        📰 Haber
      </div>

      {/* İçerik: başlık + açıklama, alt hizalı */}
      <div
        className="absolute inset-0 flex flex-col justify-end z-10"
        style={{ padding: `${px(18)} ${px(20)}` }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={current?.id || currentIndex}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.45 }}
          >
            <p
              className="font-black text-white"
              style={{
                fontFamily: 'Georgia, "Times New Roman", serif',
                fontSize: `${titleFontSize}px`,
                lineHeight: 1.15,
                wordBreak: 'break-word',
                textShadow: hasImage ? '0 2px 12px rgba(0,0,0,0.7)' : 'none',
              }}
            >
              {title}
            </p>

            {summary && (
              <p
                className="text-slate-200/95 mt-2"
                style={{
                  fontSize: px(13),
                  lineHeight: 1.4,
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                  textShadow: hasImage ? '0 1px 8px rgba(0,0,0,0.7)' : 'none',
                }}
              >
                {summary}
              </p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Alt sağ nokta göstergesi */}
      {items.length > 1 && (
        <div
          className="absolute z-10 flex items-center"
          style={{ bottom: px(10), right: px(12), gap: px(5) }}
        >
          {items.slice(0, 8).map((_, i) => (
            <span
              key={i}
              className="rounded-full transition-all"
              style={{
                width: px(5),
                height: px(5),
                background: i === currentIndex % Math.min(items.length, 8) ? '#ffffff' : 'rgba(255,255,255,0.35)',
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
