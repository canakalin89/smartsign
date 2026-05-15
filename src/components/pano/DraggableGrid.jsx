import React, { useRef, useEffect, useState } from 'react';
import { Responsive, WidthProvider } from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import { GripHorizontal, Trash2 } from 'lucide-react';

import AtaturkWidget from './AtaturkWidget';
import DutyStaffWidget from './DutyStaffWidget';
import AnnouncementsWidget from './AnnouncementsWidget';
import BirthdayWidget from './BirthdayWidget';
import SlideShow from './SlideShow';
import CountdownWidget from './CountdownWidget';

import CalendarWidget from './CalendarWidget';
import LessonTimerWidget from './LessonTimerWidget';
import YouTubeWidget from './YouTubeWidget';

const ResponsiveGridLayout = WidthProvider(Responsive);

export const WIDGET_LABELS = {
  calendar:      'Takvim',
  ataturk:       'Atatürk',
  duty:          'Nöbet',
  announcements: 'Duyurular',
  birthday:      'Doğum Günleri',
  slideshow:     'Slayt',
  countdown:     'Geri Sayım',
  lessontimer:   'Ders Saati',
};

export const WIDGET_ICONS = { calendar: '📅', ataturk: '🏛',
  duty: '👮', announcements: '📢', birthday: '🎂', slideshow: '🖼', countdown: '⏱',
  lessontimer: '📚',
};

const TILE_COLORS = {
  calendar:      { bg: '#faf5ff', border: '#d8b4fe' },
  ataturk:       { bg: '#ffffff', border: '#d0d5dd' },
  duty:          { bg: '#ffffff', border: '#d0d5dd' },
  announcements: { bg: '#ffffff', border: '#d0d5dd' },
  birthday:      { bg: '#fffbeb', border: '#fcd34d' },
  slideshow:     { bg: '#0f172a', border: '#0f172a' },
  countdown:     { bg: '#fff7ed', border: '#fdba74' },
  lessontimer:   { bg: '#eff6ff', border: '#93c5fd' },
};

const COLS = 12;
const ROWS = 10;
const MARGIN = 6;



export default function DraggableGrid({
  settings, dutyStaff, announcements, slides, birthdays, videos,
  editMode, layout, onLayoutChange, onRemoveWidget,
}) {
  const containerRef = useRef(null);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });

  // Generate dynamic YouTube widgets from videos marked as is_widget
  const youtubeWidgets = videos
    ?.filter(v => v.is_widget)
    .map((video) => ({
      key: `youtube_${video.id}`,
      video,
    })) || [];

  // Add YouTube widgets to layout if they're not already there
  const youtubeLayoutItems = youtubeWidgets
    .filter(w => !layout.some(l => l.i === w.key))
    .map((w, idx) => ({
      i: w.key,
      x: 0,
      y: 50 + idx * 4,
      w: 4,
      h: 4,
      minW: 2,
      minH: 2,
    }));

  const youtubeKeys = new Set(youtubeWidgets.map(w => w.key));
  
  const layoutWithYoutube = [
    ...layout.filter(item => !item.i.startsWith('youtube_') || youtubeKeys.has(item.i)),
    ...youtubeLayoutItems.filter(item => youtubeKeys.has(item.i))
  ];

  useEffect(() => {
    if (!containerRef.current) return;
    const ro = new ResizeObserver(entries => {
      const rect = entries[0]?.contentRect;
      if (!rect) return;
      setContainerSize({ width: rect.width ?? 0, height: rect.height ?? 0 });
    });
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  const { width: containerWidth, height: containerHeight } = containerSize;

  // Compute square row height based on container width so cells are perfect squares
  const rowHeight = containerWidth > 0
    ? Math.floor((containerWidth - MARGIN * (COLS - 1)) / COLS)
    : 60;

  // Cell size for background grid
  const cellW = containerWidth > 0
    ? (containerWidth - MARGIN * (COLS - 1)) / COLS
    : 0;
  const cellH = rowHeight + MARGIN;

  const getWidgetComponent = (key) => {
    if (key === 'calendar') return <CalendarWidget />;
    if (key === 'ataturk') return <AtaturkWidget />;
    if (key === 'duty') return <DutyStaffWidget dutyStaff={dutyStaff} />;
    if (key === 'announcements') return <AnnouncementsWidget announcements={announcements} />;
    if (key === 'birthday') return <BirthdayWidget birthdays={birthdays} dutyStaff={dutyStaff} />;
    if (key === 'slideshow') return <SlideShow slides={slides} interval={settings?.slide_interval || 5} />;
    if (key === 'countdown') return <CountdownWidget settings={settings} />;
    if (key === 'lessontimer') return <LessonTimerWidget settings={settings} />;
    if (key.startsWith('youtube_')) {
      const video = youtubeWidgets.find(w => w.key === key)?.video;
      if (!video) return null;
      return <YouTubeWidget video={video} />;
    }
    return null;
  };

  return (
    <div className="relative w-full h-full" ref={containerRef}>
      {/* Grid background overlay in edit mode */}
      {editMode && cellW > 0 && (
        <div
          className="absolute inset-0 pointer-events-none z-0"
          style={{
            backgroundImage: `
              linear-gradient(to right, rgba(99,102,241,0.15) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(99,102,241,0.15) 1px, transparent 1px)
            `,
            backgroundSize: `${cellW + MARGIN}px ${cellH}px`,
            backgroundPosition: `0 0`,
          }}
        />
      )}
      <ResponsiveGridLayout
        className="layout"
        layouts={{ lg: layoutWithYoutube }}
        breakpoints={{ lg: 0 }}
        cols={{ lg: COLS }}
        rowHeight={rowHeight}
        margin={[MARGIN, MARGIN]}
        containerPadding={[0, 0]}
        isDraggable={editMode}
        isResizable={editMode}
        onLayoutChange={(newLayout) => {
          onLayoutChange(newLayout);
        }}
        draggableHandle=".drag-handle"
        resizeHandles={['se', 'sw', 'ne', 'nw', 's', 'e']}
      >
        {layoutWithYoutube.map(({ i: key }) => {
          const isYouTubeWidget = key.startsWith('youtube_');
          const color = isYouTubeWidget ? { bg: '#0f172a', border: '#0f172a' } : TILE_COLORS[key] || { bg: '#ffffff', border: '#d0d5dd' };
          return (
            <div key={key} className="relative group">
              {/* Tile background */}
              <div
                className="absolute inset-0 overflow-hidden rounded-sm"
                style={{
                  background: color.bg,
                  border: `1.5px solid ${color.border}`,
                  boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                }}
              >
                {getWidgetComponent(key)}
              </div>

              {/* Edit mode overlay */}
              {editMode && (
                <>
                  {/* Drag handle bar */}
                  <div
                    className="drag-handle absolute top-0 left-0 right-0 h-7 z-20 flex items-center justify-between px-2 cursor-grab active:cursor-grabbing select-none"
                    style={{ background: 'rgba(30,58,138,0.82)', backdropFilter: 'blur(2px)' }}
                  >
                    <span className="text-white/70 text-xs font-semibold truncate ml-1">
                      {isYouTubeWidget ? `▶️ ${youtubeWidgets.find(w => w.key === key)?.video?.title || 'YouTube'}` : `${WIDGET_ICONS[key]} ${WIDGET_LABELS[key]}`}
                    </span>
                    <GripHorizontal className="w-4 h-4 text-white/60 flex-shrink-0" />
                  </div>
                  {/* Remove button */}
                  <button
                    onClick={(e) => { e.stopPropagation(); onRemoveWidget(key); }}
                    className="absolute top-0 right-0 w-8 h-7 z-30 flex items-center justify-center text-white hover:bg-red-600 transition-colors"
                    style={{ background: 'rgba(185,28,28,0.85)' }}
                    title="Kaldır"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  {/* Selection ring */}
                  <div className="absolute inset-0 pointer-events-none z-10 ring-2 ring-blue-400/40 rounded-sm" />
                </>
              )}
            </div>
          );
        })}
      </ResponsiveGridLayout>
    </div>
  );
}