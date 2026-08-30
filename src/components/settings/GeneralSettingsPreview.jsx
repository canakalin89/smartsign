import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, CheckCircle2, Expand, Monitor, Pause, Play, X } from 'lucide-react';
import { panoApi } from '@/api/localClient';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import PanoHeader from '@/components/pano/PanoHeader';
import MarqueeBar from '@/components/pano/MarqueeBar';
import DraggableGrid from '@/components/pano/DraggableGrid';
import { TEMPLATES } from '@/components/pano/layoutTemplates';
import { ScaleProvider } from '@/hooks/useScale.jsx';
import { LAYOUT_STORAGE_KEY } from '@/lib/panoLayoutStorage';
import { getPanoPreviewWarnings } from '@/lib/panoPreview';

const FIXED_RESOLUTIONS = [
  { value: '1280x720', width: 1280, height: 720, label: '1280 × 720 (HD)' },
  { value: '1366x768', width: 1366, height: 768, label: '1366 × 768' },
  { value: '1920x1080', width: 1920, height: 1080, label: '1920 × 1080 (Full HD)' },
  { value: '3840x2160', width: 3840, height: 2160, label: '3840 × 2160 (4K)' },
];

function getCurrentResolution() {
  const width = window.innerWidth || window.screen.width || 1920;
  const height = window.innerHeight || window.screen.height || 1080;
  return { value: 'current', width, height, label: `Mevcut pencere (${width} × ${height})` };
}

function readLayout() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(LAYOUT_STORAGE_KEY));
    if (Array.isArray(saved) && saved.length > 0) return saved.map(({ minW, minH, ...item }) => item);
  } catch { /* Varsayılan şablon güvenli yedektir. */ }
  return TEMPLATES[0].layout;
}

function usePreviewData() {
  const dutyStaff = useQuery({ queryKey: ['dutyStaff'], queryFn: () => panoApi.entities.DutyStaff.list(), initialData: () => panoApi.entities.DutyStaff.listSync(), staleTime: 30000 }).data;
  const announcements = useQuery({ queryKey: ['announcements'], queryFn: () => panoApi.entities.Announcement.list('-created_date'), initialData: () => panoApi.entities.Announcement.listSync('-created_date'), staleTime: 30000 }).data;
  const slides = useQuery({ queryKey: ['slides'], queryFn: () => panoApi.entities.Slide.list('order'), initialData: () => panoApi.entities.Slide.listSync('order'), staleTime: 30000 }).data;
  const birthdays = useQuery({ queryKey: ['birthdays'], queryFn: () => panoApi.entities.SchoolBirthday.list(), initialData: () => panoApi.entities.SchoolBirthday.listSync(), staleTime: 30000 }).data;
  const customModules = useQuery({ queryKey: ['customModules'], queryFn: () => panoApi.entities.CustomModule.list('order'), initialData: () => panoApi.entities.CustomModule.listSync('order'), staleTime: 30000 }).data;
  const videos = useQuery({ queryKey: ['youtube'], queryFn: () => panoApi.entities.YouTube.list('order'), initialData: () => panoApi.entities.YouTube.listSync('order'), staleTime: 30000 }).data;
  return { dutyStaff, announcements, slides, birthdays, customModules, videos };
}

function PanoSurface({ form, resolution, animationsPlaying, expanded = false }) {
  const frameRef = useRef(null);
  const [fitScale, setFitScale] = useState(0.5);
  const data = usePreviewData();
  const layout = useMemo(readLayout, []);
  const panoScale = Math.min(resolution.width / 1920, resolution.height / 1080);
  const ignoreLayoutChange = useCallback(() => {}, []);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return undefined;
    const measure = () => setFitScale(Math.min(frame.clientWidth / resolution.width, frame.clientHeight / resolution.height));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    return () => observer.disconnect();
  }, [resolution.height, resolution.width]);

  return (
    <div
      ref={frameRef}
      className={`relative overflow-hidden bg-slate-950 ${expanded ? 'h-full w-full rounded-xl' : 'w-full rounded-xl border shadow-inner'}`}
      style={expanded ? undefined : { aspectRatio: `${resolution.width} / ${resolution.height}` }}
      aria-label={`${resolution.width} × ${resolution.height} canlı pano önizlemesi`}
    >
      <div
        className={animationsPlaying ? '' : 'pano-preview-paused'}
        style={{ position: 'absolute', width: resolution.width, height: resolution.height, left: '50%', top: '50%', transform: `translate(-50%, -50%) scale(${fitScale})`, transformOrigin: 'center' }}
      >
        <ScaleProvider simulatedScale={panoScale}>
          <div className="flex h-full w-full flex-col overflow-hidden bg-[#e8eaf0]">
            <PanoHeader settings={form} />
            <div className="min-h-0 flex-1 overflow-hidden px-3 pt-3 pb-0">
              <DraggableGrid settings={form} {...data} editMode={false} previewMode layout={layout} onLayoutChange={ignoreLayoutChange} onRemoveWidget={ignoreLayoutChange} />
            </div>
            <MarqueeBar text={form?.marquee_text} speed={form?.marquee_speed} bgColor={form?.marquee_bg_color} textColor={form?.marquee_text_color} paddingY={form?.marquee_padding_y} fontSize={form?.marquee_font_size} paused={!animationsPlaying} />
          </div>
        </ScaleProvider>
      </div>
    </div>
  );
}

export default function GeneralSettingsPreview({ form }) {
  const [resolutionKey, setResolutionKey] = useState('1920x1080');
  const [animationsPlaying, setAnimationsPlaying] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const currentResolution = getCurrentResolution();
  const resolutions = [currentResolution, ...FIXED_RESOLUTIONS];
  const resolution = resolutions.find(item => item.value === resolutionKey) || FIXED_RESOLUTIONS[2];
  const warnings = getPanoPreviewWarnings(form, resolution);

  useEffect(() => {
    if (!expanded) return undefined;
    const onKeyDown = event => { if (event.key === 'Escape') setExpanded(false); };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [expanded]);

  return (
    <Card className="overflow-hidden border-blue-200">
      <CardHeader className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2"><Monitor className="h-5 w-5 text-primary" /> Canlı Pano Önizlemesi</CardTitle>
            <CardDescription>Kaydetmeden önce gerçek header, widget alanı ve kayan şeridi birlikte kontrol edin.</CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            <Select value={resolutionKey} onValueChange={setResolutionKey}>
              <SelectTrigger className="w-56" aria-label="Önizleme ekran çözünürlüğü"><SelectValue /></SelectTrigger>
              <SelectContent>{resolutions.map(item => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent>
            </Select>
            <Button type="button" variant="outline" size="icon" onClick={() => setAnimationsPlaying(value => !value)} aria-label={animationsPlaying ? 'Önizleme animasyonlarını durdur' : 'Önizleme animasyonlarını oynat'}>
              {animationsPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </Button>
            <Button type="button" variant="outline" onClick={() => setExpanded(true)}><Expand className="mr-2 h-4 w-4" /> Tam Ekran</Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {!expanded && <PanoSurface form={form} resolution={resolution} animationsPlaying={animationsPlaying} />}
        <div className={`rounded-lg border px-3 py-2.5 ${warnings.length ? 'border-amber-200 bg-amber-50' : 'border-emerald-200 bg-emerald-50'}`}>
          {warnings.length ? (
            <div className="space-y-1.5">{warnings.map(item => <p key={item.id} className="flex items-start gap-2 text-xs font-medium text-amber-900"><AlertTriangle className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" /> {item.text}</p>)}</div>
          ) : (
            <p className="flex items-center gap-2 text-xs font-medium text-emerald-800"><CheckCircle2 className="h-3.5 w-3.5" /> Seçilen görünümde belirgin bir taşma veya okunabilirlik sorunu görünmüyor.</p>
          )}
        </div>
        <p className="text-xs text-muted-foreground">Ekranın fiziksel boyutundan çok çözünürlüğü ve tarayıcının kullanılabilir alanı yerleşimi belirler.</p>
      </CardContent>

      {expanded && (
        <div className="fixed inset-0 z-[300] flex flex-col bg-slate-950/95 p-3 sm:p-5" role="dialog" aria-modal="true" aria-label="Tam ekran pano önizlemesi">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-white">
            <div><p className="font-bold">Canlı Pano Önizlemesi</p><p className="text-xs text-slate-300">{resolution.label} · Değişiklikler henüz kaydedilmedi</p></div>
            <div className="flex gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => setAnimationsPlaying(value => !value)}>
                {animationsPlaying ? <Pause className="mr-2 h-4 w-4" /> : <Play className="mr-2 h-4 w-4" />}{animationsPlaying ? 'Animasyonları Durdur' : 'Animasyonları Oynat'}
              </Button>
              <Button type="button" variant="secondary" size="icon" onClick={() => setExpanded(false)} aria-label="Tam ekran önizlemeyi kapat"><X className="h-4 w-4" /></Button>
            </div>
          </div>
          <div className="min-h-0 flex-1"><PanoSurface form={form} resolution={resolution} animationsPlaying={animationsPlaying} expanded /></div>
        </div>
      )}
    </Card>
  );
}
