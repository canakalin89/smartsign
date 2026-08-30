export function getYouTubeVideoId(url) {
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

export function getYouTubePlaylistId(url) {
  if (!url) return null;
  const m = url.match(/[?&]list=([^&]+)/);
  return m?.[1] || null;
}

export function getYouTubeThumbnail(url) {
  const id = getYouTubeVideoId(url);
  return id ? `https://img.youtube.com/vi/${id}/mqdefault.jpg` : null;
}

let youtubeApiPromise = null;

export function loadYouTubeAPI() {
  if (youtubeApiPromise) return youtubeApiPromise;
  youtubeApiPromise = new Promise((resolve, reject) => {
    if (window.YT && window.YT.Player) {
      resolve(window.YT);
      return;
    }

    let settled = false;
    const finish = (callback, value) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      callback(value);
    };
    const timeout = window.setTimeout(() => {
      document.getElementById('youtube-iframe-api')?.remove();
      youtubeApiPromise = null;
      finish(reject, new Error('YouTube oynatıcı servisi zaman aşımına uğradı'));
    }, 12000);

    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevCallback === 'function') {
        try { prevCallback(); } catch { /* ignore */ }
      }
      if (window.YT?.Player) finish(resolve, window.YT);
      else {
        youtubeApiPromise = null;
        finish(reject, new Error('YouTube oynatıcı servisi hazırlanamadı'));
      }
    };

    if (!document.getElementById('youtube-iframe-api')) {
      const tag = document.createElement('script');
      tag.id = 'youtube-iframe-api';
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.onerror = () => {
        tag.remove();
        youtubeApiPromise = null;
        finish(reject, new Error('YouTube oynatıcı servisine ulaşılamadı'));
      };
      document.body.appendChild(tag);
    }
  });
  return youtubeApiPromise;
}

const YOUTUBE_ERROR_MESSAGES = {
  2: 'YouTube bağlantısı geçersiz',
  5: 'Video bu tarayıcıda oynatılamıyor',
  100: 'Video bulunamadı veya kaldırılmış',
  101: 'Video sahibi başka sitelerde oynatmaya izin vermiyor',
  150: 'Video sahibi başka sitelerde oynatmaya izin vermiyor',
};

export function getYouTubeErrorMessage(code) {
  return YOUTUBE_ERROR_MESSAGES[code] || 'YouTube içeriği oynatılamıyor';
}

export function isSupportedYouTubeUrl(url) {
  return Boolean(getYouTubeVideoId(url) || getYouTubePlaylistId(url));
}

export async function testYouTubeSource(url, timeoutMs = 12000) {
  const videoId = getYouTubeVideoId(url);
  const playlistId = getYouTubePlaylistId(url);
  if (!videoId && !playlistId) throw new Error('Geçerli bir video veya oynatma listesi bağlantısı girin');

  const YT = await loadYouTubeAPI();
  const host = document.createElement('div');
  const mount = document.createElement('div');
  const mountId = `youtube-health-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  mount.id = mountId;
  host.setAttribute('aria-hidden', 'true');
  Object.assign(host.style, {
    position: 'fixed',
    left: '-10000px',
    top: '0',
    width: '320px',
    height: '180px',
    overflow: 'hidden',
  });
  host.appendChild(mount);
  document.body.appendChild(host);

  return new Promise((resolve, reject) => {
    let player = null;
    let settled = false;
    const cleanup = () => {
      window.clearTimeout(timer);
      try { player?.destroy(); } catch { /* ignore */ }
      host.remove();
    };
    const finish = (callback, value) => {
      if (settled) return;
      settled = true;
      cleanup();
      callback(value);
    };
    const timer = window.setTimeout(() => finish(reject, new Error('YouTube kontrolü zaman aşımına uğradı')), timeoutMs);

    try {
      player = new YT.Player(mountId, {
        ...(videoId ? { videoId } : {}),
        playerVars: {
          autoplay: 0,
          controls: 0,
          mute: 1,
          playsinline: 1,
          ...(playlistId ? { listType: 'playlist', list: playlistId } : {}),
        },
        events: {
          onReady: event => {
            try {
              event.target.mute();
              if (playlistId) event.target.cuePlaylist({ list: playlistId, listType: 'playlist', index: 0 });
              else event.target.cueVideoById(videoId);
            } catch (error) {
              finish(reject, error);
            }
          },
          onStateChange: event => {
            if ([YT.PlayerState.CUED, YT.PlayerState.BUFFERING, YT.PlayerState.PLAYING].includes(event.data)) {
              finish(resolve, { playable: true, kind: playlistId ? 'playlist' : 'video' });
            }
          },
          onError: event => finish(reject, new Error(getYouTubeErrorMessage(event.data))),
        },
      });
    } catch (error) {
      finish(reject, error);
    }
  });
}
