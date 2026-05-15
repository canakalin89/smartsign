import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Image as ImageIcon } from 'lucide-react';
import { useContainerScale } from '@/hooks/useContainerScale.jsx';

/* ─── YouTube Helpers ─── */
function getYouTubeVideoId(url) {
  if (!url) return null;
  const patterns = [
    /youtube\.com\/watch\?v=([^&]+)/,
    /youtu\.be\/([^?]+)/,
    /youtube\.com\/embed\/([^?]+)/,
    /youtube\.com\/live\/([^?&]+)/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return m[1];
  }
  const vMatch = url.match(/[?&]v=([^&]+)/);
  if (vMatch) return vMatch[1];
  return null;
}

function getYouTubePlaylistId(url) {
  if (!url) return null;
  const m = url.match(/[?&]list=([^&]+)/);
  return m?.[1] || null;
}

function buildYouTubeEmbedUrl(slide) {
  const videoId = getYouTubeVideoId(slide.image_url);
  const playlistId = getYouTubePlaylistId(slide.image_url);

  if (!videoId && !playlistId) return '';

  const params = new URLSearchParams({
    autoplay: slide.youtube_autoplay !== false ? '1' : '0',
    mute: slide.youtube_mute !== false ? '1' : '0',
    modestbranding: '1',
    rel: '0',
    controls: '1',
    fs: '1',
  });

  if (videoId) {
    if (slide.youtube_loop !== false) {
      params.set('loop', '1');
      params.set('playlist', videoId);
    }
    if (playlistId) params.set('list', playlistId);
    return `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
  }

  params.set('list', playlistId);
  params.set('loop', slide.youtube_loop !== false ? '1' : '0');
  return `https://www.youtube.com/embed/videoseries?${params.toString()}`;
}

/* ─── Component ─── */
export default function SlideShow({ slides, interval = 5 }) {
  const { ref, px } = useContainerScale(600);
  const [currentIndex, setCurrentIndex] = useState(0);
  const activeSlides = slides?.filter(s => s.is_active !== false) || [];

  useEffect(() => {
    if (activeSlides.length <= 1) return;
    const timer = setInterval(() => setCurrentIndex(prev => (prev + 1) % activeSlides.length), interval * 1000);
    return () => clearInterval(timer);
  }, [activeSlides.length, interval]);

  if (activeSlides.length === 0) {
    return (
      <div ref={ref} className="w-full h-full flex flex-col items-center justify-center gap-3 bg-slate-100">
        <ImageIcon className="text-slate-300" style={{ width: px(56), height: px(56) }} />
        <p className="text-slate-400 uppercase tracking-widest" style={{ fontSize: px(13) }}>Slayt eklenmedi</p>
      </div>
    );
  }

  const fitModeClasses = {
    cover: 'object-cover',
    contain: 'object-contain',
    fill: 'object-fill',
    center: 'object-none',
  };

  const currentSlide = activeSlides[currentIndex];
  const isVideo = currentSlide?.media_type === 'video';
  const isYouTube = currentSlide?.media_type === 'youtube';

  return (
    <div ref={ref} className="w-full h-full relative overflow-hidden bg-slate-900">
      <AnimatePresence mode="wait">
        {isYouTube ? (
          <motion.iframe
            key={`yt-${currentIndex}`}
            src={buildYouTubeEmbedUrl(currentSlide)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7 }}
            className="absolute inset-0 w-full h-full"
            style={{ border: 'none' }}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        ) : isVideo ? (
          <motion.video
            key={currentIndex}
            src={currentSlide.image_url}
            autoPlay
            muted
            loop
            playsInline
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.7 }}
            className={`absolute inset-0 w-full h-full ${fitModeClasses[currentSlide?.fit_mode || 'cover']}`}
          />
        ) : (
          <motion.img
            key={currentIndex}
            src={currentSlide?.image_url}
            alt={currentSlide?.title || 'Slayt'}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.7 }}
            className={`absolute inset-0 w-full h-full ${fitModeClasses[currentSlide?.fit_mode || 'cover']}`}
          />
        )}
      </AnimatePresence>

      {currentSlide?.title && !isYouTube && (
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent z-10" style={{ padding: `${px(32)} ${px(20)} ${px(16)}` }}>
          <p className="text-white font-bold" style={{ fontSize: px(20) }}>{currentSlide.title}</p>
        </div>
      )}

      {activeSlides.length > 1 && (
        <div className="absolute bottom-2 right-3 flex z-20" style={{ gap: px(4) }}>
          {activeSlides.map((_, i) => (
            <div key={i} className={`h-1.5 rounded-none transition-all duration-500 ${i === currentIndex ? 'bg-white' : 'bg-white/30'}`} style={{ width: i === currentIndex ? px(20) : px(6) }} />
          ))}
        </div>
      )}
    </div>
  );
}
