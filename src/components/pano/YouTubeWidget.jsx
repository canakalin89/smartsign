import React from 'react';

function detectYouTubeType(url) {
  if (!url) return { type: 'unknown', id: null };

  if (url.includes('youtube.com/live/')) {
    const match = url.match(/youtube\.com\/live\/([^?&]+)/);
    return { type: 'live', id: match?.[1] || null };
  }

  if (url.includes('list=')) {
    const match = url.match(/[?&]list=([^&]+)/);
    return { type: 'playlist', id: match?.[1] || null };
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
  const { type, id } = detectYouTubeType(video.url);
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
    return `https://www.youtube.com/embed/videoseries?${params.toString()}`;
  } else if (type === 'live') {
    return `https://www.youtube.com/embed/${id}?${params.toString()}`;
  } else {
    params.set('loop', '1');
    params.set('playlist', id);
    return `https://www.youtube.com/embed/${id}?${params.toString()}`;
  }
}

export default function YouTubeWidget({ video }) {
  if (!video) return null;

  const embedUrl = getYouTubeEmbedUrl(video);
  if (!embedUrl) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-slate-900">
        <p className="text-slate-400 text-xs">Geçersiz YouTube URL</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full">
      <iframe
        width="100%"
        height="100%"
        src={embedUrl}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        sandbox="allow-same-origin allow-scripts allow-popups allow-presentation"
        referrerPolicy="strict-origin-when-cross-origin"
        style={{ border: 'none' }}
        title={video.title || 'YouTube'}
      />
    </div>
  );
}
