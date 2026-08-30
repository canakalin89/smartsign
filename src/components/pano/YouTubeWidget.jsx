import React, { useEffect, useRef, useState, useId } from 'react';
import { MonitorOff } from 'lucide-react';
import { reportError } from '@/lib/logger';
import { usePageVisibility } from '@/hooks/usePageVisibility.jsx';
import { getYouTubeErrorMessage, getYouTubePlaylistId, getYouTubeVideoId, loadYouTubeAPI } from '@/lib/youtube';

export default function YouTubeWidget({ video, editMode }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, ''); // YT API DOM ID için güvenli
  const playerId = `yt-player-${uid}`;
  const isPageVisible = usePageVisibility();
  const containerRef = useRef(null);
  const playerRef = useRef(null);
  const visibleRef = useRef(isPageVisible);
  const [status, setStatus] = useState('loading'); // loading | ready | error | empty
  const [errorMessage, setErrorMessage] = useState('Video şu anda kullanılamıyor');
  const [retryKey, setRetryKey] = useState(0);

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
    setStatus('loading');
    setErrorMessage('Video şu anda kullanılamıyor');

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
        ...(playlistId ? { listType: 'playlist', list: playlistId } : {}),
      };

      // Playlist-only bağlantıda constructor'ın boş video hatası vermemesi için
      // list parametreleri baştan verilir; hazır olduğunda liste ayrıca yüklenir.
      if (!playlistId && video.loop !== false && videoId) {
        playerVars.loop = 1;
        playerVars.playlist = videoId; // tek video loop için bu gerekli
      }

      try {
        playerRef.current = new YT.Player(playerId, {
          ...(videoId ? { videoId } : {}),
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
            onError: event => {
              setErrorMessage(getYouTubeErrorMessage(event.data));
              setStatus('error');
            },
          },
        });
      } catch (err) {
        reportError('[youtube-widget] oynatıcı başlatılamadı', err);
        setErrorMessage(err?.message || 'Video şu anda kullanılamıyor');
        setStatus('error');
      }
    }).catch(err => {
      if (cancelled) return;
      reportError('[youtube-widget] YouTube servisine ulaşılamadı', err);
      setErrorMessage(err?.message || 'YouTube servisine ulaşılamıyor');
      setStatus('error');
    });

    return () => {
      cancelled = true;
      if (playerRef.current) {
        try { playerRef.current.destroy(); } catch { /* ignore */ }
        playerRef.current = null;
      }
    };
  }, [video?.id, video?.url, video?.autoplay, video?.muted, video?.controls, video?.loop, videoId, playlistId, playerId, editMode, retryKey]);

  useEffect(() => {
    if (status !== 'error' || editMode) return undefined;
    const timer = window.setTimeout(() => setRetryKey(value => value + 1), 60000);
    return () => window.clearTimeout(timer);
  }, [editMode, status]);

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
    <div ref={containerRef} className="w-full h-full relative overflow-hidden bg-slate-950">
      {/* Mount noktası: YT.Player burayı iframe ile değiştirir */}
      <div id={playerId} className={`w-full h-full transition-opacity ${status === 'error' ? 'opacity-0' : 'opacity-100'}`} style={{ pointerEvents: editMode ? 'none' : 'auto' }} />

      {status === 'loading' && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/40 pointer-events-none">
          <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        </div>
      )}

      {status === 'error' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 p-5 text-center pointer-events-none">
          <div className="rounded-full border border-white/10 bg-white/5 p-3"><MonitorOff className="h-7 w-7 text-slate-300" /></div>
          <div>
            <p className="text-sm font-bold text-slate-100">{video?.title || 'YouTube içeriği'}</p>
            <p className="mt-1 text-xs text-slate-400">{errorMessage}</p>
            <p className="mt-2 text-[10px] font-medium uppercase tracking-wider text-slate-500">Bağlantı otomatik yeniden denenecek</p>
          </div>
        </div>
      )}

      {/* Başlık overlay */}
      {video?.title && status === 'ready' && (
        <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/70 to-transparent z-10 px-3 py-2 pointer-events-none">
          <p className="text-white text-xs font-bold leading-tight" style={{ overflowWrap: 'anywhere' }}>
            {video.title}
          </p>
        </div>
      )}
    </div>
  );
}
