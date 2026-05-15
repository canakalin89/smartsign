import React, { useEffect, useRef, useState } from 'react';

/* ─── Helpers ─── */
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

/* ─── YouTube Iframe API Loader ─── */
let youtubeApiLoaded = false;
let youtubeApiCallbacks = [];

function loadYouTubeAPI() {
  if (youtubeApiLoaded) return Promise.resolve();
  return new Promise((resolve) => {
    if (window.YT && window.YT.Player) {
      youtubeApiLoaded = true;
      resolve();
      return;
    }
    youtubeApiCallbacks.push(resolve);
    if (!document.getElementById('youtube-iframe-api')) {
      const tag = document.createElement('script');
      tag.id = 'youtube-iframe-api';
      tag.src = 'https://www.youtube.com/iframe_api';
      document.body.appendChild(tag);
    }
    window.onYouTubeIframeAPIReady = () => {
      youtubeApiLoaded = true;
      youtubeApiCallbacks.forEach(cb => cb());
      youtubeApiCallbacks = [];
    };
  });
}

/* ─── Component ─── */
export default function YouTubeWidget({ videos, editMode }) {
  const activeVideos = (videos || [])
    .filter(v => v.is_active !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const playerRef = useRef(null);

  const currentVideo = activeVideos[currentIndex];
  const videoId = currentVideo ? getYouTubeVideoId(currentVideo.url) : null;

  /* Player oluştur / güncelle */
  useEffect(() => {
    if (editMode || !videoId) return;
    let cancelled = false;

    loadYouTubeAPI().then(() => {
      if (cancelled) return;

      // Eski player'ı temizle
      if (playerRef.current) {
        try { playerRef.current.destroy(); } catch {}
        playerRef.current = null;
      }

      const playerId = 'youtube-widget-player';
      const iframe = document.getElementById(playerId);
      if (!iframe) return;

      playerRef.current = new window.YT.Player(playerId, {
        videoId,
        playerVars: {
          autoplay: currentVideo.autoplay !== false ? 1 : 0,
          mute: currentVideo.muted !== false ? 1 : 0,
          modestbranding: 1,
          rel: 0,
          controls: currentVideo.controls !== false ? 1 : 0,
          fs: 1,
          loop: currentVideo.loop !== false ? 1 : 0,
          playlist: currentVideo.loop !== false ? videoId : undefined,
          start: currentVideo.start || 0,
          list: getYouTubePlaylistId(currentVideo.url) || undefined,
        },
        events: {
          onReady: () => setIsReady(true),
          onStateChange: (event) => {
            if (event.data === window.YT.PlayerState.ENDED) {
              if (activeVideos.length > 1) {
                setCurrentIndex(prev => (prev + 1) % activeVideos.length);
              } else if (currentVideo.loop !== false) {
                event.target.seekTo(currentVideo.start || 0, true);
                event.target.playVideo();
              }
            }
          },
        },
      });
    });

    return () => {
      cancelled = true;
      if (playerRef.current) {
        try { playerRef.current.destroy(); } catch {}
        playerRef.current = null;
      }
      setIsReady(false);
    };
  }, [currentVideo?.id, editMode, activeVideos.length]);

  if (activeVideos.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-slate-900">
        <p className="text-slate-400 text-xs text-center px-4">
          Video bulunmuyor<br />
          <span className="opacity-60">Ayarlar &gt; YouTube'dan ekleyin</span>
        </p>
      </div>
    );
  }

  return (
    <div className="w-full h-full relative bg-black">
      <iframe
        id="youtube-widget-player"
        width="100%"
        height="100%"
        style={{ border: 'none', pointerEvents: editMode ? 'none' : 'auto' }}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
      />

      {/* Başlık overlay */}
      {currentVideo?.title && (
        <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/70 to-transparent z-10 px-3 py-2 pointer-events-none">
          <p className="text-white text-xs font-bold truncate">{currentVideo.title}</p>
        </div>
      )}

      {/* Sıra göstergesi (dot) */}
      {activeVideos.length > 1 && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-black/60 rounded-full px-3 py-1.5 z-10">
          {activeVideos.map((v, idx) => (
            <button
              key={v.id}
              onClick={() => setCurrentIndex(idx)}
              className={`h-2 rounded-full transition-all ${idx === currentIndex ? 'bg-white w-4' : 'bg-white/40 hover:bg-white/60'}`}
              title={v.title || `Video ${idx + 1}`}
            />
          ))}
        </div>
      )}

      {/* Sayıcı */}
      {activeVideos.length > 1 && (
        <div className="absolute bottom-3 right-3 bg-black/60 text-white text-[10px] font-bold px-2 py-0.5 rounded z-10">
          {currentIndex + 1} / {activeVideos.length}
        </div>
      )}
    </div>
  );
}
