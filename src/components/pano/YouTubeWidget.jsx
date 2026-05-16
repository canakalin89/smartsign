import React, { useEffect, useRef, useState, useId } from 'react';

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

/* ─── YouTube Iframe API Loader (tek seferlik) ─── */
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

/**
 * Tek bir YouTube videosunu oynatan widget.
 * Panoda birden fazla widget olabilir; her biri kendi video prop'u ile çalışır.
 */
export default function YouTubeWidget({ video, editMode }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, ''); // YT API DOM ID için güvenli
  const playerId = `yt-player-${uid}`;
  const containerRef = useRef(null);
  const playerRef = useRef(null);
  const [status, setStatus] = useState('loading'); // loading | ready | error | empty

  const videoId = video ? getYouTubeVideoId(video.url) : null;
  const playlistId = video ? getYouTubePlaylistId(video.url) : null;

  useEffect(() => {
    if (editMode) return;
    if (!video) { setStatus('empty'); return; }
    if (!videoId && !playlistId) { setStatus('error'); return; }

    let cancelled = false;

    loadYouTubeAPI().then((YT) => {
      if (cancelled) return;

      // Eski player'ı temizle
      if (playerRef.current) {
        try { playerRef.current.destroy(); } catch { /* ignore */ }
        playerRef.current = null;
      }

      const mount = document.getElementById(playerId);
      if (!mount) return;

      const playerVars = {
        autoplay: video.autoplay !== false ? 1 : 0,
        mute: video.muted !== false ? 1 : 0,
        modestbranding: 1,
        rel: 0,
        controls: video.controls !== false ? 1 : 0,
        fs: 1,
        playsinline: 1,
      };

      if (playlistId) {
        playerVars.listType = 'playlist';
        playerVars.list = playlistId;
        if (video.loop !== false) playerVars.loop = 1;
      } else if (video.loop !== false && videoId) {
        playerVars.loop = 1;
        playerVars.playlist = videoId; // tek video loop için bu gerekli
      }

      try {
        playerRef.current = new YT.Player(playerId, {
          videoId: playlistId ? undefined : videoId,
          playerVars,
          events: {
            onReady: (e) => {
              setStatus('ready');
              if (video.muted !== false) {
                try { e.target.mute(); } catch { /* ignore */ }
              }
              if (video.autoplay !== false) {
                try { e.target.playVideo(); } catch { /* ignore */ }
              }
            },
            onError: () => setStatus('error'),
          },
        });
      } catch (err) {
        if (import.meta.env.DEV) console.error('[YouTubeWidget] init failed', err);
        setStatus('error');
      }
    });

    return () => {
      cancelled = true;
      if (playerRef.current) {
        try { playerRef.current.destroy(); } catch { /* ignore */ }
        playerRef.current = null;
      }
    };
  }, [video?.id, video?.url, video?.autoplay, video?.muted, video?.controls, video?.loop, videoId, playlistId, playerId, editMode]);

  if (!video) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-slate-900">
        <p className="text-slate-400 text-xs text-center px-4">
          Video atanmadı<br />
          <span className="opacity-60">Ayarlar &gt; YouTube&apos;dan video seçin</span>
        </p>
      </div>
    );
  }

  if (!videoId && !playlistId) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-slate-900">
        <p className="text-amber-300 text-xs text-center px-4">
          Geçersiz YouTube URL<br />
          <span className="opacity-60 text-slate-400">{video.url || 'URL boş'}</span>
        </p>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="w-full h-full relative bg-black">
      {/* Mount noktası: YT.Player burayı iframe ile değiştirir */}
      <div id={playerId} className="w-full h-full" style={{ pointerEvents: editMode ? 'none' : 'auto' }} />

      {status === 'loading' && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/40 pointer-events-none">
          <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        </div>
      )}

      {status === 'error' && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/70 pointer-events-none">
          <p className="text-red-300 text-xs px-4 text-center">Video oynatılamadı</p>
        </div>
      )}

      {/* Başlık overlay */}
      {video?.title && status !== 'loading' && (
        <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/70 to-transparent z-10 px-3 py-2 pointer-events-none">
          <p className="text-white text-xs font-bold truncate">{video.title}</p>
        </div>
      )}
    </div>
  );
}
