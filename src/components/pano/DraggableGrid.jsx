import React, { useRef, useEffect, useMemo, useState } from 'react';
import { Responsive, WidthProvider } from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import {
  GripHorizontal, Trash2, CalendarDays, Landmark, UserCheck, Megaphone, Cake,
  Images, Timer, Clock3, Newspaper, Palette, Play,
} from 'lucide-react';

import AtaturkWidget from './AtaturkWidget';
import DutyStaffWidget from './DutyStaffWidget';
import AnnouncementsWidget from './AnnouncementsWidget';
import BirthdayWidget from './BirthdayWidget';
import SlideShow from './SlideShow';
import CountdownWidget from './CountdownWidget';
import CustomWidget from './CustomWidget';
import YouTubeWidget from './YouTubeWidget';

import CalendarWidget from './CalendarWidget';
import LessonTimerWidget from './LessonTimerWidget';
import NewsWidget from './NewsWidget';
import { getWidgetLayoutMode } from '@/lib/widgetLayout';
import { GRID_COLS as COLS, GRID_ROWS as ROWS } from '@/lib/widgetPlacement';
import { getGridRowHeight, GRID_MARGIN as MARGIN } from '@/lib/gridSizing';
import {
  beginLayoutGesture,
  createLayoutGestureState,
  finishLayoutGesture,
  resetLayoutGesture,
  shouldCommitLayoutChange,
} from '@/lib/layoutGesture';

const ResponsiveGridLayout = WidthProvider(Responsive);

export const WIDGET_LABELS = {
  calendar:      'Belirli Günler',
  ataturk:       'Atatürk',
  duty:          'Nöbet',
  announcements: 'Duyurular',
  birthday:      'Doğum Günleri',
  slideshow:     'Slayt',
  countdown:     'Geri Sayım',
  lessontimer:   'Ders Saati',
  news:          'Haberler',
};

const WIDGET_ICON_COMPONENTS = {
  calendar: CalendarDays,
  ataturk: Landmark,
  duty: UserCheck,
  announcements: Megaphone,
  birthday: Cake,
  slideshow: Images,
  countdown: Timer,
  lessontimer: Clock3,
  news: Newspaper,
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
  news:          { bg: '#ffffff', border: '#bfdbfe' },
};

function clampLayoutToGrid(items) {
  return (items || []).map(item => {
    const h = Math.max(1, Math.min(item.h || 1, ROWS));
    const y = Math.max(0, Math.min(item.y || 0, ROWS - h));
    return { ...item, h, y };
  });
}

function DraggableGrid({
  settings, dutyStaff, announcements, slides, birthdays, customModules, videos,
  editMode, previewMode = false, layout, onLayoutChange, onRemoveWidget,
}) {
  const containerRef = useRef(null);
  const frameRef = useRef(null);
  const layoutModeCacheRef = useRef(new Map());
  const layoutGestureRef = useRef(createLayoutGestureState());
  const [resizingKey, setResizingKey] = useState(null);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (!containerRef.current) return;
    const updateSize = (rect) => {
      if (!rect) return;
      const width = Math.round(rect.width ?? 0);
      const height = Math.round(rect.height ?? 0);
      setContainerSize(prev => {
        if (Math.abs(prev.width - width) < 1 && Math.abs(prev.height - height) < 1) {
          return prev;
        }
        return { width, height };
      });
    };
    const ro = new ResizeObserver(entries => {
      const rect = entries[0]?.contentRect;
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      frameRef.current = requestAnimationFrame(() => updateSize(rect));
    });
    ro.observe(containerRef.current);
    updateSize(containerRef.current.getBoundingClientRect());
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      ro.disconnect();
    };
  }, []);

  const { width: containerWidth, height: containerHeight } = containerSize;

  const rowHeight = getGridRowHeight({
    width: containerWidth,
    height: containerHeight,
    cols: COLS,
    rows: ROWS,
  });

  const cellW = containerWidth > 0
    ? (containerWidth - MARGIN * (COLS - 1)) / COLS
    : 0;
  const cellH = rowHeight + MARGIN;
  const boundedLayout = useMemo(() => clampLayoutToGrid(layout), [layout]);

  useEffect(() => {
    if (!editMode) resetLayoutGesture(layoutGestureRef.current);
  }, [editMode]);

  const commitGestureLayout = (nextLayout) => {
    const normalized = clampLayoutToGrid(nextLayout);
    finishLayoutGesture(layoutGestureRef.current, normalized);
    onLayoutChange(normalized);
  };

  const getWidgetComponent = (key, widgetLayout) => {
    const commonProps = {
      gridSize: widgetLayout.gridSize,
      layoutMode: widgetLayout.layoutMode,
    };
    if (key === 'calendar') return <CalendarWidget {...commonProps} />;
    if (key === 'ataturk') return <AtaturkWidget {...commonProps} />;
    if (key === 'duty') return <DutyStaffWidget dutyStaff={dutyStaff} {...commonProps} />;
    if (key === 'announcements') return <AnnouncementsWidget announcements={announcements} {...commonProps} />;
    if (key === 'birthday') return <BirthdayWidget birthdays={birthdays} settings={settings} {...commonProps} />;
    if (key === 'slideshow') return <SlideShow slides={slides} interval={settings?.slide_interval || 5} previewMode={previewMode} {...commonProps} />;
    if (key === 'countdown') return <CountdownWidget settings={settings} {...commonProps} />;
    if (key === 'lessontimer') return <LessonTimerWidget settings={settings} {...commonProps} />;
    if (key === 'news') return <NewsWidget {...commonProps} />;
    if (key.startsWith('youtube_')) {
      const videoId = key.replace('youtube_', '');
      const video = videos?.find(v => v.id === videoId);
      if (previewMode) {
        return (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 p-4 text-center">
            <Play className="h-8 w-8 text-slate-300" aria-hidden="true" />
            <p className="text-sm font-bold text-slate-100">{video?.title || 'YouTube içeriği'}</p>
            <p className="text-[11px] text-slate-400">Video, ayarlar önizlemesinde oynatılmaz</p>
          </div>
        );
      }
      return <YouTubeWidget video={video} editMode={editMode || previewMode} {...commonProps} />;
    }
    if (key.startsWith('custom_')) {
      const moduleId = key.replace('custom_', '');
      const module = customModules?.find(m => m.id === moduleId);
      return <CustomWidget module={module} editMode={editMode || previewMode} {...commonProps} />;
    }
    return null;
  };

  return (
    <div className="relative w-full h-full" ref={containerRef}>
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
        style={{ height: '100%' }}
        layouts={{ lg: boundedLayout }}
        breakpoints={{ lg: 0 }}
        cols={{ lg: COLS }}
        maxRows={ROWS}
        compactType={null}
        preventCollision={false}
        rowHeight={rowHeight}
        margin={[MARGIN, MARGIN]}
        containerPadding={[0, 0]}
        isDraggable={editMode}
        isResizable={editMode}
        onLayoutChange={(newLayout) => {
          const normalized = clampLayoutToGrid(newLayout);
          if (shouldCommitLayoutChange(layoutGestureRef.current, normalized)) {
            onLayoutChange(normalized);
          }
        }}
        onResizeStart={(_, __, item) => {
          beginLayoutGesture(layoutGestureRef.current, 'resize');
          setResizingKey(item?.i || null);
        }}
        onResizeStop={(nextLayout, __, item) => {
          commitGestureLayout(nextLayout);
          if (item?.i) layoutModeCacheRef.current.delete(item.i);
          setResizingKey(null);
        }}
        onDragStart={() => {
          beginLayoutGesture(layoutGestureRef.current, 'drag');
        }}
        onDragStop={(nextLayout) => {
          commitGestureLayout(nextLayout);
        }}
        draggableHandle=".drag-handle"
        resizeHandles={['se', 'sw', 'ne', 'nw', 's', 'e']}
      >
        {boundedLayout.map(({ i: key, w, h }) => {
          const gridSize = { w, h };
          const nextLayoutMode = getWidgetLayoutMode({
            w,
            h,
            width: w * cellW + Math.max(0, w - 1) * MARGIN,
            height: h * rowHeight + Math.max(0, h - 1) * MARGIN,
          });
          const cachedLayoutMode = layoutModeCacheRef.current.get(key);
          const layoutMode = resizingKey === key && cachedLayoutMode
            ? cachedLayoutMode
            : nextLayoutMode;
          if (resizingKey !== key || !cachedLayoutMode) {
            layoutModeCacheRef.current.set(key, nextLayoutMode);
          }
          const widgetLayout = { gridSize, layoutMode };
          const isCustomWidget = key.startsWith('custom_');
          const isYouTubeWidget = key.startsWith('youtube_');
          const customModule = isCustomWidget ? customModules?.find(m => m.id === key.replace('custom_', '')) : null;
          const youtubeVideo = isYouTubeWidget ? videos?.find(v => v.id === key.replace('youtube_', '')) : null;
          const HeaderIcon = isCustomWidget
            ? Palette
            : isYouTubeWidget
            ? Play
            : (WIDGET_ICON_COMPONENTS[key] || GripHorizontal);
          const color = isCustomWidget
            ? { bg: customModule?.bg_color || '#ffffff', border: 'rgba(0,0,0,0.1)' }
            : isYouTubeWidget
            ? { bg: '#0f172a', border: '#1e293b' }
            : (TILE_COLORS[key] || { bg: '#ffffff', border: '#d0d5dd' });
          return (
            <div key={key} className="relative group">
              <div
                className="absolute inset-0 overflow-hidden rounded-sm"
                style={{
                  background: color.bg,
                  border: `1.5px solid ${color.border}`,
                  boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                }}
              >
                {getWidgetComponent(key, widgetLayout)}
              </div>

              {editMode && (
                <>
                  <div
                    className="drag-handle absolute top-0 left-0 right-0 h-7 z-20 flex items-center justify-between px-2 cursor-grab active:cursor-grabbing select-none"
                    style={{ background: 'rgba(30,58,138,0.82)', backdropFilter: 'blur(2px)' }}
                  >
                    <span className="text-white/70 text-xs font-semibold truncate ml-1 flex items-center gap-1.5">
                      <HeaderIcon className="w-3.5 h-3.5 flex-shrink-0" />
                      {isCustomWidget
                        ? (customModule?.title || 'Özel Modül')
                        : isYouTubeWidget
                        ? (youtubeVideo?.title || 'YouTube')
                        : WIDGET_LABELS[key]}
                    </span>
                    <GripHorizontal className="w-4 h-4 text-white/60 flex-shrink-0" />
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); onRemoveWidget(key); }}
                    className="absolute top-0 right-0 w-8 h-7 z-30 flex items-center justify-center text-white hover:bg-red-600 transition-colors"
                    style={{ background: 'rgba(185,28,28,0.85)' }}
                    title="Kaldır"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <div className="absolute inset-0 pointer-events-none z-10 ring-2 ring-blue-400/40 rounded-sm" />
                  <div
                    className="absolute right-1.5 bottom-1.5 z-30 rounded bg-slate-950/75 px-2 py-0.5 font-mono text-[11px] font-black text-white shadow-sm pointer-events-none"
                    aria-hidden="true"
                  >
                    {w} x {h} · {layoutMode}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </ResponsiveGridLayout>
    </div>
  );
}

export default React.memo(DraggableGrid);
