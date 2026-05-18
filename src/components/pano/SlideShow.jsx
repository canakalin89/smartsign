import React, { useState, useEffect, useMemo, useCallback, useRef, useId } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Image as ImageIcon } from 'lucide-react';
import { useContainerScale } from '@/hooks/useContainerScale.jsx';
import { reportError } from '@/lib/logger';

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

let youtubeApiPromise = null;

function loadYouTubeAPI() {
  if (youtubeApiPromise) return youtubeApiPromise;
  youtubeApiPromise = new Promise((resolve) => {
    if (window.YT && window.YT.Player) {
      resolve(window.YT);
      return;
    }
    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevCallback === 'function') {
        try { prevCallback(); } catch { /* ignore */ }
      }
      resolve(window.YT);
    };
    if (!document.getElementById('youtube-iframe-api')) {
      const tag = document.createElement('script');
      tag.id = 'youtube-iframe-api';
      tag.src = 'https://www.youtube.com/iframe_api';
      document.body.appendChild(tag);
    }
  });
  return youtubeApiPromise;
}

function YouTubeSlide({ slide, shouldLoop, onEnded }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const playerId = `slideshow-yt-${uid}`;
  const playerRef = useRef(null);
  const videoId = getYouTubeVideoId(slide?.image_url);
  const playlistId = getYouTubePlaylistId(slide?.image_url);

  useEffect(() => {
    if (!slide || (!videoId && !playlistId)) return;

    let cancelled = false;
    loadYouTubeAPI().then((YT) => {
      if (cancelled) return;

      if (playerRef.current) {
        try { playerRef.current.destroy(); } catch { /* ignore */ }
        playerRef.current = null;
      }

      const mount = document.getElementById(playerId);
      if (!mount) return;

      const playerVars = {
        autoplay: slide.youtube_autoplay !== false ? 1 : 0,
        mute: slide.youtube_mute !== false ? 1 : 0,
        modestbranding: 1,
        rel: 0,
        controls: 1,
        fs: 1,
        playsinline: 1,
      };

      if (playlistId) {
        playerVars.listType = 'playlist';
        playerVars.list = playlistId;
        if (shouldLoop && slide.youtube_loop !== false) playerVars.loop = 1;
      } else if (shouldLoop && slide.youtube_loop !== false && videoId) {
        playerVars.loop = 1;
        playerVars.playlist = videoId;
      }

      try {
        playerRef.current = new YT.Player(playerId, {
          width: '100%',
          height: '100%',
          videoId: playlistId ? undefined : videoId,
          playerVars,
          events: {
            onReady: (e) => {
              if (slide.youtube_mute !== false) {
                try { e.target.mute(); } catch { /* ignore */ }
              }
              if (slide.youtube_autoplay !== false) {
                try { e.target.playVideo(); } catch { /* ignore */ }
              }
            },
            onStateChange: (e) => {
              if (e.data === YT.PlayerState.ENDED) {
                onEnded();
              }
            },
            onError: (e) => {
              reportError('[slideshow] YouTube slayt oynatılamadı', e);
              onEnded();
            },
          },
        });
      } catch (err) {
        reportError('[slideshow] YouTube oynatıcı başlatılamadı', err);
        onEnded();
      }
    });

    return () => {
      cancelled = true;
      if (playerRef.current) {
        try { playerRef.current.destroy(); } catch { /* ignore */ }
        playerRef.current = null;
      }
    };
  }, [slide?.id, slide?.image_url, slide?.youtube_autoplay, slide?.youtube_mute, slide?.youtube_loop, videoId, playlistId, playerId, shouldLoop, onEnded]);

  if (!videoId && !playlistId) {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-slate-950 text-red-200 text-xs">
        YouTube slaytı oynatılamadı
      </div>
    );
  }

  return <div id={playerId} className="absolute inset-0 w-full h-full" />;
}

/* ─── Component ─── */
export default function SlideShow({ slides, interval = 5 }) {
  const { ref, px } = useContainerScale(600);
  const [currentIndex, setCurrentIndex] = useState(0);
  const activeSlides = useMemo(
    () => slides?.filter(s => s.is_active !== false) || [],
    [slides]
  );

  const safeIndex = activeSlides.length > 0
    ? Math.min(currentIndex, activeSlides.length - 1)
    : 0;
  const currentSlide = activeSlides[safeIndex];
  const isVideo = currentSlide?.media_type === 'video';
  const isYouTube = currentSlide?.media_type === 'youtube';

  const goNext = useCallback(() => {
    setCurrentIndex(prev => (prev + 1) % activeSlides.length);
  }, [activeSlides.length]);

  useEffect(() => {
    if (currentIndex >= activeSlides.length && activeSlides.length > 0) {
      setCurrentIndex(0);
    }
  }, [activeSlides.length, currentIndex]);

  useEffect(() => {
    if (activeSlides.length <= 1 || isVideo || isYouTube) return;
    const delay = Math.max(1, Number(interval) || 5) * 1000;
    const timer = setTimeout(goNext, delay);
    return () => clearTimeout(timer);
  }, [activeSlides.length, currentSlide?.id, currentSlide?.image_url, interval, isVideo, isYouTube, goNext]);

  const handleVideoEnded = useCallback(() => {
    if (activeSlides.length > 1) goNext();
  }, [activeSlides.length, goNext]);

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

  return (
    <div ref={ref} className="w-full h-full relative overflow-hidden bg-slate-900">
      <AnimatePresence mode="wait">
        {isYouTube ? (
          <motion.div
            key={`yt-${currentSlide?.id || safeIndex}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7 }}
            className="absolute inset-0 w-full h-full"
          >
            <YouTubeSlide
              slide={currentSlide}
              shouldLoop={activeSlides.length <= 1}
              onEnded={handleVideoEnded}
            />
          </motion.div>
        ) : isVideo ? (
          <motion.video
            key={`video-${currentSlide?.id || safeIndex}`}
            src={currentSlide.image_url}
            autoPlay
            muted
            loop={activeSlides.length <= 1}
            playsInline
            onEnded={handleVideoEnded}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.7 }}
            className={`absolute inset-0 w-full h-full ${fitModeClasses[currentSlide?.fit_mode || 'cover']}`}
          />
        ) : (
          <motion.img
            key={`image-${currentSlide?.id || safeIndex}`}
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
            <div key={i} className={`h-1.5 rounded-none transition-all duration-500 ${i === safeIndex ? 'bg-white' : 'bg-white/30'}`} style={{ width: i === safeIndex ? px(20) : px(6) }} />
          ))}
        </div>
      )}
    </div>
  );
}
