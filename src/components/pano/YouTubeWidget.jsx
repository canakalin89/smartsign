import React, { useEffect, useRef } from 'react';

function detectYouTubeType(url) {
  if (!url) return { type: 'unknown', id: null };

  if (url.includes('youtube.com/live/')) {
    const match = url.match(/youtube\.com\/live\/([^?&]+)/);
    return { type: 'live', id: match?.[1] || null };
  }

  if (url.includes('list=')) {
    const listMatch = url.match(/[?&]list=([^&]+)/);
    const videoMatch = url.match(/[?&]v=([^&]+)/);
    return { type: 'playlist', id: listMatch?.[1] || null, videoId: videoMatch?.[1] || null };
  }

  const videoPatterns = [
    /youtube\.com\/watch\?v=([^&]+)/,
    /youtu\.be\/([^?]+)/,
    /youtube\.com\/embed\/([^?]+)/,
  ];

  for (const pattern of videoPatterns) {
    const match = url.match(pattern);
    if (match) return { type: 'video', id: match[1] };
  }

  return { type: 'unknown', id: null };
}

function getYouTubeEmbedUrl(video) {
  const { type, id, videoId } = detectYouTubeType(video.url);
  const autoplay = video.autoplay !== false ? 1 : 0;
  const mute = video.muted !== false ? 1 : 0;

  if (!id || type === 'unknown') return '';

  const params = new URLSearchParams({
    autoplay: String(autoplay),
    mute: String(mute),
    modestbranding: '1',
    rel: '0',
    fs: '1',
  });

  if (type === 'playlist') {
    params.set('list', id);
    params.set('loop', '1');
    if (videoId) {
      return `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
    }
    return `https://www.youtube.com/embed/videoseries?${params.toString()}`;
  } else if (type === 'live') {
    return `https://www.youtube.com/embed/${id}?${params.toString()}`;
  } else {
    params.set('loop', '1');
    params.set('playlist', id);
    return `https://www.youtube.com/embed/${id}?${params.toString()}`;
  }
}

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

export default function YouTubeWidget({ video, editMode }) {
  const iframeRef = useRef(null);
  const playerRef = useRef(null);

  if (!video) return null;

  const embedUrl = getYouTubeEmbedUrl(video);
  if (!embedUrl) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-slate-900">
        <p className="text-slate-400 text-xs">Geçersiz YouTube URL</p>
      </div>
    );
  }

  const playerId = `youtube-widget-${video.id}`;

  useEffect(() => {
    if (editMode) return;
    let cancelled = false;

    loadYouTubeAPI().then(() => {
      if (cancelled || !iframeRef.current) return;

      playerRef.current = new window.YT.Player(playerId, {
        events: {
          onStateChange: (event) => {
            if (event.data === window.YT.PlayerState.ENDED) {
              // Video veya playlist bitti, başa dön
              try {
                const playlist = event.target.getPlaylist();
                if (playlist && playlist.length > 0) {
                  event.target.playVideoAt(0);
                } else {
                  event.target.seekTo(0, true);
                  event.target.playVideo();
                }
              } catch {
                event.target.seekTo(0, true);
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
        try {
          playerRef.current.destroy();
        } catch {
          // ignore
        }
        playerRef.current = null;
      }
    };
  }, [embedUrl, playerId, editMode]);

  return (
    <div className="w-full h-full">
      <iframe
        ref={iframeRef}
        id={playerId}
        width="100%"
        height="100%"
        src={`${embedUrl}&enablejsapi=1`}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        sandbox="allow-same-origin allow-scripts allow-popups allow-presentation"
        referrerPolicy="strict-origin-when-cross-origin"
        style={{ border: 'none', pointerEvents: editMode ? 'none' : 'auto' }}
        title={video.title || 'YouTube'}
      />
    </div>
  );
}
