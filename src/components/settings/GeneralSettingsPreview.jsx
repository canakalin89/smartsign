import React, { useState } from 'react';
import { Monitor } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const PREVIEW_RESOLUTIONS = [
  { value: '1366x768', label: '1366 × 768' },
  { value: '1920x1080', label: '1920 × 1080 (Full HD)' },
  { value: '3840x2160', label: '3840 × 2160 (4K)' },
];

export default function GeneralSettingsPreview({ form }) {
  const [resolution, setResolution] = useState('1920x1080');
  const schoolName = form?.school_name?.trim() || 'Okul Adı';
  const subtitle = form?.header_subtitle?.trim() || 'Dijital Bilgi Panosu';
  const location = form?.weather_city || 'Hava durumu konumu';
  const marquee = String(form?.marquee_text || '').split('\n').map(line => line.trim()).find(Boolean) || 'Kayan yazı önizlemesi';

  return (
    <Card className="overflow-hidden border-blue-200">
      <CardHeader className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2"><Monitor className="h-5 w-5 text-primary" /> Üst ve Alt Alan Önizlemesi</CardTitle>
            <CardDescription>Kaydetmeden önce okul kimliği, header ve kayan şerit görünümünü kontrol edin.</CardDescription>
          </div>
          <Select value={resolution} onValueChange={setResolution}>
            <SelectTrigger className="w-52" aria-label="Önizleme ekran çözünürlüğü"><SelectValue /></SelectTrigger>
            <SelectContent>
              {PREVIEW_RESOLUTIONS.map(item => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        <div className="aspect-video overflow-hidden rounded-xl border bg-slate-100 shadow-inner" aria-label={`${resolution} pano önizlemesi`}>
          <div className="flex h-[28%] items-center justify-between gap-3 border-b border-white/40 bg-gradient-to-r from-sky-100 via-blue-50 to-amber-50 px-[4%] text-slate-800">
            <div className="flex min-w-0 items-center gap-3">
              {form?.logo_url ? <img src={form.logo_url} alt="" className="h-10 w-10 flex-shrink-0 rounded-lg object-contain sm:h-14 sm:w-14" /> : <div className="h-10 w-10 flex-shrink-0 rounded-lg bg-blue-600/15 sm:h-14 sm:w-14" />}
              <div className="min-w-0">
                <p className="truncate text-sm font-black sm:text-xl">{schoolName}</p>
                <p className="truncate text-[9px] text-slate-600 sm:text-xs">{subtitle}</p>
              </div>
            </div>
            <div className="flex flex-shrink-0 items-center gap-3 text-right">
              <div className="hidden sm:block"><p className="text-xs font-bold">24° · Açık</p><p className="text-[9px] text-slate-500">{location}</p></div>
              <div><p className="text-base font-black sm:text-2xl">14:32</p><p className="text-[8px] text-slate-500 sm:text-[10px]">29 Ağustos Cumartesi</p></div>
            </div>
          </div>
          <div className="flex h-[58%] items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50 text-center text-xs font-semibold text-slate-400 sm:text-sm">
            Widget alanı
          </div>
          <div
            className="flex h-[14%] items-center overflow-hidden whitespace-nowrap px-4 text-[9px] font-black uppercase tracking-wider sm:text-xs"
            style={{ background: form?.marquee_bg_color || '#1e3a5f', color: form?.marquee_text_color || '#ffffff' }}
          >
            {marquee}
          </div>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">Pano gerçek ekranda seçilen çözünürlüğe ve kullanılabilir alana otomatik ölçeklenir.</p>
      </CardContent>
    </Card>
  );
}
