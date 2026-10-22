import React, { useState, useEffect, useCallback } from 'react';
import { panoApi } from '@/api/localClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { IS_LAN, getLanRole } from '@/lib/lanClient';
import {
  Settings, Maximize, Minimize, LayoutGrid, Lock, LayoutTemplate, PlusCircle, X,
  Palette, Play, Monitor, CalendarDays, Landmark, UserCheck, Megaphone, Cake,
  Images, Timer, Clock3, Newspaper, Undo2,
} from 'lucide-react';

import PanoHeader from '../components/pano/PanoHeader';
import MarqueeBar from '../components/pano/MarqueeBar';
import DraggableGrid, { WIDGET_LABELS } from '../components/pano/DraggableGrid';
import TemplatePanel from '../components/pano/TemplatePanel';
import { TEMPLATES } from '../components/pano/layoutTemplates';
import { ScaleProvider } from '../hooks/useScale.jsx';
import { useNetworkRecovery } from '../hooks/useNetworkRecovery.jsx';
import { ensureInitialContent } from '@/lib/initialContent';
import { reportWarning } from '@/lib/logger';
import { usePanoLayout } from '@/hooks/usePanoLayout';
import WidgetPlacementDialog from '@/components/pano/WidgetPlacementDialog';
import { Button } from '@/components/ui/button';
import MemorialDisplay from '@/components/pano/MemorialDisplay';

const DISTANCE_SCALES = { 2: 1.0, 3: 0.72, 5: 0.48, 8: 0.32 };
const WIDGET_MENU_ICONS = {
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

const ALL_WIDGETS = Object.keys(WIDGET_LABELS);

export function AddWidgetPanel({ currentKeys, customModules, videos, onAdd, onClose }) {
  const availableWidgets = ALL_WIDGETS.filter(k => !currentKeys.includes(k));
  const availableModules = (customModules || []).filter(m => !currentKeys.includes(`custom_${m.id}`));
  const availableVideos = (videos || []).filter(v => v.is_active !== false && !currentKeys.includes(`youtube_${v.id}`));
  const hasAny = availableWidgets.length > 0 || availableModules.length > 0 || availableVideos.length > 0;

  return (
    <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <div
        className="relative z-10 bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 mb-4 sm:mb-0 overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-800">Widget Ekle</h3>
            <p className="text-xs text-slate-400 mt-0.5">Panoya eklemek istediğin widget'ı veya modülü seç</p>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400" aria-label="Kapat">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-4">
          {!hasAny ? (
            <p className="text-sm text-slate-400 text-center py-4">Tüm widget'lar ve modüller zaten eklenmiş.</p>
          ) : (
            <div className="space-y-3 max-h-[60vh] overflow-auto">
              {availableWidgets.length > 0 && (
                <div className="grid grid-cols-2 gap-2">
                  {availableWidgets.map(key => (
                    (() => {
                      const Icon = WIDGET_MENU_ICONS[key] || LayoutGrid;
                      return (
                    <button
                      key={key}
                      onClick={() => { onAdd(key); onClose(); }}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 transition-all text-left"
                    >
                      <Icon className="w-4 h-4 text-slate-500 flex-shrink-0" />
                      <span className="text-sm font-medium text-slate-700">{WIDGET_LABELS[key]}</span>
                    </button>
                      );
                    })()
                  ))}
                </div>
              )}
              {availableModules.length > 0 && (
                <>
                  {availableWidgets.length > 0 && <div className="text-xs font-medium text-slate-400 px-1 pt-1">Özel Modüller</div>}
                  <div className="grid grid-cols-1 gap-2">
                    {availableModules.map(module => (
                      <button
                        key={module.id}
                        onClick={() => { onAdd(`custom_${module.id}`); onClose(); }}
                        className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 transition-all text-left"
                      >
                        <Palette className="w-4 h-4 text-slate-500 flex-shrink-0" />
                        <span className="text-sm font-medium leading-tight text-slate-700 break-words">{module.title || 'Özel Modül'}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}
              {availableVideos.length > 0 && (
                <>
                  <div className="text-xs font-medium text-slate-400 px-1 pt-1">YouTube Videoları</div>
                  <div className="grid grid-cols-1 gap-2">
                    {availableVideos.map(video => (
                      <button
                        key={video.id}
                        onClick={() => { onAdd(`youtube_${video.id}`); onClose(); }}
                        className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-red-50 hover:border-red-300 transition-all text-left"
                      >
                        <Play className="w-4 h-4 text-slate-500 flex-shrink-0" />
                        <span className="text-sm font-medium leading-tight text-slate-700 break-words">{video.title || 'YouTube Videosu'}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Display() {
  return <MemorialDisplay><RegularDisplay /></MemorialDisplay>;
}

function RegularDisplay() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  useNetworkRecovery({ autoReload: !IS_LAN });
  const [contextMenu, setContextMenu] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [simulation, setSimulation] = useState(null);
  const [showTemplatePanel, setShowTemplatePanel] = useState(false);
  const [showAddWidget, setShowAddWidget] = useState(false);
  const {
    layout, activeTemplateId, pending, notice, canUndo, isSaving, addWidget, confirmPlacement,
    undoLastChange, handleLayoutChange, applyTemplate, removeWidget: removeLayoutWidget,
    cancelPlacement, dismissNotice,
  } = usePanoLayout();

  useEffect(() => {
    if (IS_LAN) return;
    let cancelled = false;
    ensureInitialContent().then((created) => {
      if (!cancelled && created) queryClient.invalidateQueries();
    }).catch((err) => reportWarning('[display] ilk kurulum verisi hazırlanamadı', err));
    return () => { cancelled = true; };
  }, [queryClient]);

  const updateModuleMutation = useMutation({
    mutationFn: ({ id, data }) => panoApi.entities.CustomModule.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['customModules'] }),
  });

  const removeWidget = useCallback(async (key) => {
    if (!await removeLayoutWidget(key)) return;
    if (key.startsWith('custom_')) {
      const moduleId = key.replace('custom_', '');
      updateModuleMutation.mutate({ id: moduleId, data: { is_widget: false } });
    }
  }, [removeLayoutWidget, updateModuleMutation]);

  const handleContextMenu = useCallback((e) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY });
  }, []);

  const closeMenu = useCallback(() => setContextMenu(null), []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
    closeMenu();
  };

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'F11') { e.preventDefault(); toggleFullscreen(); } };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const { data: settingsArr } = useQuery({
    queryKey: ['settings'],
    queryFn: () => panoApi.entities.SchoolSettings.list(),
    initialData: () => panoApi.entities.SchoolSettings.listSync(),
    refetchInterval: 30000,
  });
  const settings = settingsArr?.[0];

  const { data: dutyStaff } = useQuery({
    queryKey: ['dutyStaff'],
    queryFn: () => panoApi.entities.DutyStaff.list(),
    initialData: () => panoApi.entities.DutyStaff.listSync(),
    refetchInterval: 60000,
  });

  const { data: announcements } = useQuery({
    queryKey: ['announcements'],
    queryFn: () => panoApi.entities.Announcement.list('-created_date'),
    initialData: () => panoApi.entities.Announcement.listSync('-created_date'),
    refetchInterval: 30000,
  });

  const { data: slides } = useQuery({
    queryKey: ['slides'],
    queryFn: () => panoApi.entities.Slide.list('order'),
    initialData: () => panoApi.entities.Slide.listSync('order'),
    refetchInterval: 60000,
  });

  const { data: birthdays } = useQuery({
    queryKey: ['birthdays'],
    queryFn: () => panoApi.entities.SchoolBirthday.list(),
    initialData: () => panoApi.entities.SchoolBirthday.listSync(),
    refetchInterval: 3600000,
  });

  const { data: customModules } = useQuery({
    queryKey: ['customModules'],
    queryFn: () => panoApi.entities.CustomModule.list('order'),
    initialData: () => panoApi.entities.CustomModule.listSync('order'),
    refetchInterval: 300000,
  });

  const { data: videos } = useQuery({
    queryKey: ['youtube'],
    queryFn: () => panoApi.entities.YouTube.list('order'),
    initialData: () => panoApi.entities.YouTube.listSync('order'),
    refetchInterval: 300000,
  });

  const simulatedScale = simulation
    ? (Math.min(simulation.width / 1920, simulation.height / 1080)) * DISTANCE_SCALES[simulation.distance]
    : null;

  const currentKeys = layout.map(l => l.i);
  const activeTemplate = TEMPLATES.find(t => t.id === activeTemplateId);
  const getWidgetLabel = key => {
    if (key.startsWith('custom_')) return customModules?.find(item => `custom_${item.id}` === key)?.title || 'Özel Modül';
    if (key.startsWith('youtube_')) return videos?.find(item => `youtube_${item.id}` === key)?.title || 'YouTube Videosu';
    return WIDGET_LABELS[key] || key;
  };

  return (
    <ScaleProvider simulatedScale={simulatedScale}>
      <div
        className="h-screen w-screen flex flex-col overflow-hidden relative"
        style={{ background: '#e8eaf0' }}
        onContextMenu={handleContextMenu}
        onClick={closeMenu}
      >
        {simulation && (
          <div className="absolute top-2 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 bg-violet-700 text-white rounded-full px-4 py-1.5 shadow-lg text-xs font-bold pointer-events-none">
            <Monitor className="w-4 h-4" />
            <span>{simulation.label} · {simulation.width}×{simulation.height} · {simulation.distance}m uzaklık simülasyonu</span>
          </div>
        )}

        {contextMenu && (
          <div
            className="fixed z-50 bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden"
            style={{
              left: Math.min(contextMenu.x, window.innerWidth - 240),
              top: Math.min(contextMenu.y, window.innerHeight - 220),
              minWidth: 230,
            }}
            onClick={e => e.stopPropagation()}
          >
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-100">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Pano Menüsü</p>
            </div>
            <div className="p-1">
              <button
                onClick={toggleFullscreen}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors text-left"
              >
                {isFullscreen
                  ? <Minimize className="w-4 h-4 text-blue-500 flex-shrink-0" />
                  : <Maximize className="w-4 h-4 text-blue-500 flex-shrink-0" />}
                {isFullscreen ? 'Tam Ekrandan Çık' : 'Tam Ekran'}
              </button>

              <button
                onClick={() => { if (IS_LAN && getLanRole() !== 'admin') navigate('/settings'); else setEditMode(m => !m); closeMenu(); }}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors text-left"
              >
                {editMode
                  ? <Lock className="w-4 h-4 text-green-500 flex-shrink-0" />
                  : <LayoutGrid className="w-4 h-4 text-violet-500 flex-shrink-0" />}
                {editMode ? 'Düzenlemeyi Kilitle' : 'Yerleşimi Düzenle'}
              </button>

              {editMode && (
                <>
                  <button
                    onClick={() => { setShowTemplatePanel(true); closeMenu(); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors text-left"
                  >
                    <LayoutTemplate className="w-4 h-4 text-orange-500 flex-shrink-0" />
                    Hazır Şablon Seç
                  </button>
                  <button
                    onClick={() => { setShowAddWidget(true); closeMenu(); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors text-left"
                  >
                    <PlusCircle className="w-4 h-4 text-blue-500 flex-shrink-0" />
                    Widget Ekle
                  </button>
                </>
              )}

              <div className="h-px bg-slate-100 mx-2 my-1" />

              <Link
                to="/settings"
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                onClick={closeMenu}
              >
                <Settings className="w-4 h-4 text-slate-400 flex-shrink-0" />
                Ayarlar
              </Link>
            </div>
          </div>
        )}

        {editMode && (
          <div
            className="absolute left-1/2 -translate-x-1/2 z-50 bg-blue-600 text-white text-center text-sm py-1.5 px-4 rounded-xl shadow-lg font-medium flex flex-wrap items-center justify-center gap-3 max-w-[95vw]"
            style={{ top: simulation ? 44 : 8 }}
          >
            <LayoutGrid className="w-4 h-4" />
            {isSaving ? 'Yerleşim kaydediliyor…' : 'Düzenleme modu'}
            {activeTemplate && (
              <span className="bg-white/20 rounded px-2 py-0.5 text-xs">
                {activeTemplate.label}
              </span>
            )}
            <Button size="sm" variant="secondary" disabled={isSaving} onClick={() => setShowAddWidget(true)}><PlusCircle />Widget Ekle</Button>
            {canUndo && <Button size="sm" variant="secondary" disabled={isSaving} onClick={undoLastChange}><Undo2 />Son değişikliği geri al</Button>}
            <button
              onClick={() => setEditMode(false)}
              className="ml-2 bg-white/20 hover:bg-white/30 rounded-lg px-3 py-0.5 text-xs font-semibold transition-colors"
            >
              Kilitle
            </button>
          </div>
        )}



        <PanoHeader settings={settings} />

        <div className="flex-1 min-h-0 overflow-hidden px-3 pt-3 pb-0">
          <DraggableGrid
            settings={settings}
            dutyStaff={dutyStaff}
            announcements={announcements}
            slides={slides}
            birthdays={birthdays}
            customModules={customModules}
            videos={videos}
            editMode={editMode && !isSaving}
            layout={layout}
            onLayoutChange={handleLayoutChange}
            onRemoveWidget={removeWidget}
          />
        </div>

        <MarqueeBar
          text={settings?.marquee_text}
          speed={settings?.marquee_speed}
          bgColor={settings?.marquee_bg_color}
          textColor={settings?.marquee_text_color}
          paddingY={settings?.marquee_padding_y}
          fontSize={settings?.marquee_font_size}
        />
        {notice && (
          <div role="status" className="fixed bottom-4 left-4 z-[60] max-w-lg rounded-xl border bg-background text-foreground shadow-lg p-3 flex items-center gap-3 text-sm">
            <span>{notice}</span>
            {canUndo && <Button size="sm" variant="outline" onClick={undoLastChange}>Geri al</Button>}
            <Button size="icon" variant="ghost" aria-label="Bildirimi kapat" onClick={dismissNotice}><X /></Button>
          </div>
        )}
      </div>

      {showTemplatePanel && (
        <TemplatePanel
          currentTemplateId={activeTemplateId}
          onApply={applyTemplate}
          onClose={() => setShowTemplatePanel(false)}
        />
      )}

      {showAddWidget && (
        <AddWidgetPanel
          currentKeys={currentKeys}
          customModules={customModules}
          videos={videos}
          onAdd={addWidget}
          onClose={() => setShowAddWidget(false)}
        />
      )}
      {pending && (
        <WidgetPlacementDialog key={pending.key} layout={layout} widgetKey={pending.key}
          getLabel={getWidgetLabel} onConfirm={confirmPlacement} onCancel={cancelPlacement} error={notice} />
      )}
    </ScaleProvider>
  );
}
