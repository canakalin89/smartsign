import React, { useState, useEffect, useMemo, useCallback, useRef, useId } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Image as ImageIcon, MonitorOff, Play } from 'lucide-react';
import { useContainerScale } from '@/hooks/useContainerScale.jsx';
import { usePageVisibility } from '@/hooks/usePageVisibility.jsx';
import { reportError } from '@/lib/logger';
import { getYouTubeErrorMessage, getYouTubePlaylistId, getYouTubeVideoId, loadYouTubeAPI } from '@/lib/youtube';

function YouTubeSlide({ slide, shouldLoop, onEnded, isPageVisible }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const playerId = `slideshow-yt-${uid}`;
  const playerRef = useRef(null);
  const visibleRef = useRef(isPageVisible);
  const [status, setStatus] = useState('loading');
  const [errorMessage, setErrorMessage] = useState('İçerik şu anda kullanılamıyor');
  const [retryKey, setRetryKey] = useState(0);
  const videoId = getYouTubeVideoId(slide?.image_url);
  const playlistId = getYouTubePlaylistId(slide?.image_url);

  useEffect(() => {
    visibleRef.current = isPageVisible;
  }, [isPageVisible]);

  useEffect(() => {
    if (!slide || (!videoId && !playlistId)) return;

    let cancelled = false;
    let advanceTimer = null;
    setStatus('loading');
    setErrorMessage('İçerik şu anda kullanılamıyor');
    const fail = (message) => {
      if (cancelled) return;
      setErrorMessage(message || 'İçerik şu anda kullanılamıyor');
      setStatus('error');
      if (!shouldLoop) advanceTimer = window.setTimeout(onEnded, 2500);
    };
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
        ...(playlistId ? { listType: 'playlist', list: playlistId } : {}),
      };

      // Playlist-only bağlantıda constructor'ın boş video hatası vermemesi için
      // list parametreleri baştan verilir; hazır olduğunda liste ayrıca yüklenir.
      if (!playlistId && shouldLoop && slide.youtube_loop !== false && videoId) {
        playerVars.loop = 1;
        playerVars.playlist = videoId;
      }

      try {
        playerRef.current = new YT.Player(playerId, {
          width: '100%',
          height: '100%',
          ...(videoId ? { videoId } : {}),
          playerVars,
          events: {
            onReady: (e) => {
              setStatus('ready');
              if (slide.youtube_mute !== false) {
                try { e.target.mute(); } catch { /* ignore */ }
              }
              const shouldPlay = visibleRef.current && slide.youtube_autoplay !== false;
              if (playlistId) {
                try {
                  const args = { list: playlistId, listType: 'playlist', index: 0 };
                  if (shouldPlay) e.target.loadPlaylist(args);
                  else e.target.cuePlaylist(args);
                  if (shouldLoop && slide.youtube_loop !== false) e.target.setLoop(true);
                } catch (err) {
                  reportError('[slideshow] oynatma listesi yüklenemedi', err);
                  fail(err?.message);
                }
                return;
              }
              if (shouldPlay) {
                try { e.target.playVideo(); } catch { /* ignore */ }
              } else {
                try { e.target.pauseVideo(); } catch { /* ignore */ }
              }
            },
            onStateChange: (e) => {
              if (e.data === YT.PlayerState.ENDED) {
                onEnded();
              }
            },
            onError: (e) => {
              reportError('[slideshow] YouTube slayt oynatılamadı', e);
              fail(getYouTubeErrorMessage(e.data));
            },
          },
        });
      } catch (err) {
        reportError('[slideshow] YouTube oynatıcı başlatılamadı', err);
        fail(err?.message);
      }
    }).catch(err => {
      reportError('[slideshow] YouTube servisine ulaşılamadı', err);
      fail(err?.message || 'YouTube servisine ulaşılamıyor');
    });

    return () => {
      cancelled = true;
      if (advanceTimer) window.clearTimeout(advanceTimer);
      if (playerRef.current) {
        try { playerRef.current.destroy(); } catch { /* ignore */ }
        playerRef.current = null;
      }
    };
  }, [slide?.id, slide?.image_url, slide?.youtube_autoplay, slide?.youtube_mute, slide?.youtube_loop, videoId, playlistId, playerId, shouldLoop, onEnded, retryKey]);

  useEffect(() => {
    if (status !== 'error' || !shouldLoop) return undefined;
    const timer = window.setTimeout(() => setRetryKey(value => value + 1), 60000);
    return () => window.clearTimeout(timer);
  }, [shouldLoop, status]);

  useEffect(() => {
    if (!playerRef.current) return;
    try {
      if (isPageVisible && slide?.youtube_autoplay !== false) {
        playerRef.current.playVideo();
      } else {
        playerRef.current.pauseVideo();
      }
    } catch { /* ignore */ }
  }, [isPageVisible, slide?.youtube_autoplay]);

  if (!videoId && !playlistId) {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-slate-950 text-red-200 text-xs">
        YouTube slaytı oynatılamadı
      </div>
    );
  }

  return (
    <div className="absolute inset-0 overflow-hidden bg-slate-950">
      <div id={playerId} className={`absolute inset-0 h-full w-full transition-opacity ${status === 'error' ? 'opacity-0' : 'opacity-100'}`} />
      {status === 'loading' ? <div className="absolute inset-0 flex items-center justify-center bg-slate-950/50"><div className="h-7 w-7 animate-spin rounded-full border-2 border-white/30 border-t-white" /></div> : null}
      {status === 'error' ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 p-5 text-center">
          <div className="rounded-full border border-white/10 bg-white/5 p-3"><MonitorOff className="h-7 w-7 text-slate-300" /></div>
          <div><p className="text-sm font-bold text-slate-100">{slide?.title || 'YouTube içeriği'}</p><p className="mt-1 text-xs text-slate-400">{errorMessage}</p></div>
        </div>
      ) : null}
    </div>
  );
}

/* ─── Component ─── */
export default function SlideShow({ slides, interval = 5, previewMode = false }) {
  const { ref, px, width, height } = useContainerScale(600);
  const pageVisible = usePageVisibility();
  const isPageVisible = pageVisible && !previewMode;
  const videoRef = useRef(null);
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
    if (!isPageVisible || activeSlides.length <= 1 || isVideo || isYouTube) return;
    const delay = Math.max(1, Number(interval) || 5) * 1000;
    const timer = setTimeout(goNext, delay);
    return () => clearTimeout(timer);
  }, [activeSlides.length, currentSlide?.id, currentSlide?.image_url, interval, isVideo, isYouTube, isPageVisible, goNext]);

  const handleVideoEnded = useCallback(() => {
    if (activeSlides.length > 1) goNext();
  }, [activeSlides.length, goNext]);

  useEffect(() => {
    if (!isVideo || !videoRef.current) return;
    if (isPageVisible) {
      videoRef.current.play().catch(() => {});
    } else {
      videoRef.current.pause();
    }
  }, [isPageVisible, isVideo, currentSlide?.id]);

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
  const safeWidth = width || 600;
  const safeHeight = height || 320;
  const titleFont = Math.max(13, Math.min(34, Math.round(Math.min(safeWidth * 0.042, safeHeight * 0.13))));
  const titlePaddingX = Math.max(10, Math.min(28, Math.round(safeWidth * 0.035)));
  const titlePaddingBottom = Math.max(8, Math.min(22, Math.round(safeHeight * 0.055)));
  const titlePaddingTop = Math.max(24, Math.min(58, Math.round(safeHeight * 0.18)));

  return (
    <div ref={ref} className="w-full h-full relative overflow-hidden bg-slate-900">
      <AnimatePresence mode="wait">
        {(isYouTube || isVideo) && previewMode ? (
          <motion.div
            key={`media-preview-${currentSlide?.id || safeIndex}`}
            className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 p-5 text-center"
          >
            <Play className="h-10 w-10 text-slate-300" aria-hidden="true" />
            <div>
              <p className="font-bold text-slate-100">{currentSlide?.title || (isYouTube ? 'YouTube slaytı' : 'Video slaytı')}</p>
              <p className="mt-1 text-xs text-slate-400">Video, ayarlar önizlemesinde oynatılmaz</p>
            </div>
          </motion.div>
        ) : isYouTube ? (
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
              isPageVisible={isPageVisible}
            />
          </motion.div>
        ) : isVideo ? (
          <motion.video
            ref={videoRef}
            key={`video-${currentSlide?.id || safeIndex}`}
            src={currentSlide.image_url}
            autoPlay={!previewMode}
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
        <div
          className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/75 to-transparent z-10"
          style={{ padding: `${titlePaddingTop}px ${titlePaddingX}px ${titlePaddingBottom}px` }}
        >
          <p
            className="text-white font-black"
            style={{ fontSize: titleFont, lineHeight: 1.08, overflowWrap: 'anywhere' }}
          >
            {currentSlide.title}
          </p>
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
