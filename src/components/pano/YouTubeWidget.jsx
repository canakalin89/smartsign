import React, { useEffect, useRef, useState, useId } from 'react';
import { reportError } from '@/lib/logger';
import { usePageVisibility } from '@/hooks/usePageVisibility.jsx';
import { getYouTubePlaylistId, getYouTubeVideoId, loadYouTubeAPI } from '@/lib/youtube';

export default function YouTubeWidget({ video, editMode }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, ''); // YT API DOM ID için güvenli
  const playerId = `yt-player-${uid}`;
  const isPageVisible = usePageVisibility();
  const containerRef = useRef(null);
  const playerRef = useRef(null);
  const visibleRef = useRef(isPageVisible);
  const [status, setStatus] = useState('loading'); // loading | ready | error | empty

  const videoId = video ? getYouTubeVideoId(video.url) : null;
  const playlistId = video ? getYouTubePlaylistId(video.url) : null;

  useEffect(() => {
    visibleRef.current = isPageVisible;
  }, [isPageVisible]);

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

      // Oynatma listesi playerVars (listType/list) ile güvenilir yüklenmiyor;
      // aşağıda oynatıcı hazır olduğunda loadPlaylist/cuePlaylist ile yükleniyor.
      if (!playlistId && video.loop !== false && videoId) {
        playerVars.loop = 1;
        playerVars.playlist = videoId; // tek video loop için bu gerekli
      }

      try {
        playerRef.current = new YT.Player(playerId, {
          videoId: videoId || undefined,
          playerVars,
          events: {
            onReady: (e) => {
              setStatus('ready');
              if (video.muted !== false) {
                try { e.target.mute(); } catch { /* ignore */ }
              }
              const shouldPlay = visibleRef.current && video.autoplay !== false;
              if (playlistId) {
                try {
                  const args = { list: playlistId, listType: 'playlist', index: 0 };
                  if (shouldPlay) e.target.loadPlaylist(args);
                  else e.target.cuePlaylist(args);
                  if (video.loop !== false) e.target.setLoop(true);
                } catch (err) {
                  reportError('[youtube-widget] oynatma listesi yüklenemedi', err);
                  setStatus('error');
                }
                return;
              }
              if (shouldPlay) {
                try { e.target.playVideo(); } catch { /* ignore */ }
              } else {
                try { e.target.pauseVideo(); } catch { /* ignore */ }
              }
            },
            onError: () => setStatus('error'),
          },
        });
      } catch (err) {
        reportError('[youtube-widget] oynatıcı başlatılamadı', err);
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

  useEffect(() => {
    if (!playerRef.current) return;
    try {
      if (!editMode && isPageVisible && video?.autoplay !== false) {
        playerRef.current.playVideo();
      } else {
        playerRef.current.pauseVideo();
      }
    } catch { /* ignore */ }
  }, [editMode, isPageVisible, video?.autoplay]);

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
          <p className="text-white text-xs font-bold leading-tight" style={{ overflowWrap: 'anywhere' }}>
            {video.title}
          </p>
        </div>
      )}
    </div>
  );
}
