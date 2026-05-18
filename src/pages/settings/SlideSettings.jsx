import React, { useEffect, useState } from 'react';
import { panoApi } from '@/api/localClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Upload, Trash2, Image as ImageIcon, FolderOpen, MonitorPlay, Save, Timer } from 'lucide-react';
import { toast } from 'sonner';
import { localUploadFile } from '@/lib/localUpload';
import { reportError } from '@/lib/logger';
import { getYouTubeThumbnail, getYouTubeVideoId } from '@/lib/youtube';

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
const VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime', 'video/ogg'];
const ALLOWED_TYPES = [...IMAGE_TYPES, ...VIDEO_TYPES];
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const MAX_VIDEO_BYTES = 60 * 1024 * 1024;

function formatBytes(bytes) {
  if (!Number.isFinite(bytes)) return '0 MB';
  return `${(bytes / (1024 * 1024)).toFixed(bytes >= 10 * 1024 * 1024 ? 0 : 1)} MB`;
}

function getMediaSizeLimit(fileType) {
  if (IMAGE_TYPES.includes(fileType)) return MAX_IMAGE_BYTES;
  if (VIDEO_TYPES.includes(fileType)) return MAX_VIDEO_BYTES;
  return 0;
}

function getMediaType(fileType) {
  if (IMAGE_TYPES.includes(fileType)) return 'image';
  if (VIDEO_TYPES.includes(fileType)) return 'video';
  return 'image';
}

export default function SlideSettings() {
  const queryClient = useQueryClient();
  const [uploading, setUploading] = useState(false);
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [ytAutoplay, setYtAutoplay] = useState(true);
  const [ytMute, setYtMute] = useState(true);
  const [ytLoop, setYtLoop] = useState(false);
  const [slideIntervalDraft, setSlideIntervalDraft] = useState(5);

  const { data: slides } = useQuery({
    queryKey: ['slides'],
    queryFn: () => panoApi.entities.Slide.list('order'),
    initialData: () => panoApi.entities.Slide.listSync('order'),
  });

  const { data: settingsArr } = useQuery({
    queryKey: ['settings'],
    queryFn: () => panoApi.entities.SchoolSettings.list(),
    initialData: () => panoApi.entities.SchoolSettings.listSync(),
  });
  const settings = settingsArr?.[0];
  const slideInterval = settings?.slide_interval || 5;

  useEffect(() => {
    setSlideIntervalDraft(slideInterval);
  }, [slideInterval]);

  const onMutationError = (err) => {
    reportError('[slide-settings] işlem başarısız', err);
    toast.error('İşlem başarısız');
  };

  const createMutation = useMutation({
    mutationFn: (data) => panoApi.entities.Slide.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['slides'] });
      toast.success('Slayt eklendi');
    },
    onError: onMutationError,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => panoApi.entities.Slide.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['slides'] }),
    onError: onMutationError,
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => panoApi.entities.Slide.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['slides'] });
      toast.success('Slayt silindi');
    },
    onError: onMutationError,
  });

  const updateSettingsMutation = useMutation({
    mutationFn: async (data) => {
      if (settings?.id) {
        return panoApi.entities.SchoolSettings.update(settings.id, data);
      }
      return panoApi.entities.SchoolSettings.create({ school_name: 'Okul', ...data });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      toast.success('Slayt süresi kaydedildi');
    },
    onError: onMutationError,
  });

  const processFiles = async (files) => {
    const unsupportedFiles = files.filter(f => !ALLOWED_TYPES.includes(f.type));
    const supportedFiles = files.filter(f => ALLOWED_TYPES.includes(f.type));
    const oversizedFiles = supportedFiles.filter(f => {
      const limit = getMediaSizeLimit(f.type);
      return limit > 0 && f.size > limit;
    });
    const oversizedSet = new Set(oversizedFiles);
    const validFiles = supportedFiles.filter(f => !oversizedSet.has(f));

    if (unsupportedFiles.length > 0) {
      toast.error(`${unsupportedFiles.length} dosya desteklenmeyen formatta atlandı`);
    }
    if (oversizedFiles.length > 0) {
      const names = oversizedFiles.slice(0, 3).map(f => `${f.name} (${formatBytes(f.size)})`).join(', ');
      toast.error(`${oversizedFiles.length} büyük dosya atlandı: ${names}`);
    }
    if (validFiles.length === 0) {
      toast.error(`Yüklenecek dosya yok. Görsel en fazla ${formatBytes(MAX_IMAGE_BYTES)}, video en fazla ${formatBytes(MAX_VIDEO_BYTES)} olmalı.`);
      return;
    }

    setUploading(true);
    let failed = 0;
    for (const [index, file] of validFiles.entries()) {
      try {
        const { file_url } = await localUploadFile({ file });
        await createMutation.mutateAsync({
          title: file.name.split('.')[0],
          image_url: file_url,
          media_type: getMediaType(file.type),
          fit_mode: 'cover',
          order: (slides?.length || 0) + index,
          is_active: true,
        });
      } catch (err) {
        reportError('[slide-settings] dosya yüklenemedi', err);
        failed += 1;
      }
    }
    setUploading(false);
    if (failed > 0) {
      toast.error(`${failed} dosya yüklenemedi`);
    }
  };

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    await processFiles(files);
    e.target.value = '';
  };

  const handleFolderSelect = async () => {
    try {
      if (!window.showDirectoryPicker) {
        toast.error('Tarayıcınız klasör seçimini desteklemiyor (Chrome/Edge önerilir)');
        return;
      }
      const dirHandle = await window.showDirectoryPicker();
      const files = [];
      for await (const entry of dirHandle.values()) {
        if (entry.kind === 'file') {
          const file = await entry.getFile();
          if (ALLOWED_TYPES.includes(file.type)) {
            files.push(file);
          }
        }
      }
      if (files.length === 0) {
        toast.error('Klasörde desteklenen dosya bulunamadı');
        return;
      }
      await processFiles(files);
    } catch (err) {
      if (err.name === 'AbortError') return;
      reportError('[slide-settings] klasör seçilemedi', err);
      toast.error('Klasör seçilemedi');
    }
  };

  const handleAddYouTube = () => {
    if (!youtubeUrl.trim()) {
      toast.error('YouTube URL giriniz');
      return;
    }
    if (!getYouTubeVideoId(youtubeUrl)) {
      toast.error('Geçersiz YouTube URL');
      return;
    }
    createMutation.mutate({
      title: 'YouTube Videosu',
      image_url: youtubeUrl,
      media_type: 'youtube',
      youtube_autoplay: ytAutoplay,
      youtube_mute: ytMute,
      youtube_loop: ytLoop,
      fit_mode: 'cover',
      order: slides?.length || 0,
      is_active: true,
    });
    setYoutubeUrl('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-heading font-bold">Slayt Alanı</h2>
        <p className="text-sm text-muted-foreground mt-1">Panoda gösterilecek görselleri, videoları ve YouTube linklerini yönetin</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Timer className="w-5 h-5 text-primary" />
            Slayt Değişim Süresi
          </CardTitle>
          <CardDescription>Görsel ve YouTube slaytlarının ekranda kalacağı süre. Video dosyaları bitince sonraki slayta geçer.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>{slideIntervalDraft} saniye</Label>
            <Slider
              value={[slideIntervalDraft]}
              onValueChange={([val]) => setSlideIntervalDraft(val)}
              min={3}
              max={60}
              step={1}
              disabled={updateSettingsMutation.isPending}
            />
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => updateSettingsMutation.mutate({ slide_interval: slideIntervalDraft })}
            disabled={updateSettingsMutation.isPending}
          >
            <Save className="w-4 h-4 mr-2" />
            {updateSettingsMutation.isPending ? 'Kaydediliyor...' : 'Süreyi Kaydet'}
          </Button>
        </CardContent>
      </Card>

      {/* Medya Yükle */}
      <Card>
        <CardHeader>
          <CardTitle>Medya Ekle</CardTitle>
          <CardDescription>Görsel veya video yükleyin, veya bilgisayardaki bir klasörden seçin. Büyük dosyalar pano performansı için atlanır.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <label className="cursor-pointer">
            <div className="border-2 border-dashed rounded-xl p-8 text-center hover:bg-muted/50 transition-colors">
              {uploading ? (
                <div className="flex flex-col items-center gap-2">
                  <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                  <p className="text-sm text-muted-foreground">Yükleniyor...</p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <Upload className="w-10 h-10 text-muted-foreground" />
                  <p className="text-sm font-medium">Dosyaları sürükleyin veya tıklayın</p>
                  <p className="text-xs text-muted-foreground">PNG, JPG, GIF, WebP en fazla {formatBytes(MAX_IMAGE_BYTES)} · MP4, WebM en fazla {formatBytes(MAX_VIDEO_BYTES)}</p>
                </div>
              )}
            </div>
            <input type="file" accept="image/*,video/*" multiple onChange={handleUpload} className="hidden" />
          </label>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="flex-1 h-px bg-border" />
            veya
            <span className="flex-1 h-px bg-border" />
          </div>
          <Button variant="outline" className="w-full" onClick={handleFolderSelect} disabled={uploading}>
            <FolderOpen className="w-4 h-4 mr-2" />
            Klasörden Seç
          </Button>
        </CardContent>
      </Card>

      {/* YouTube Ekle */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MonitorPlay className="w-5 h-5 text-red-500" />
            YouTube Ekle
          </CardTitle>
          <CardDescription>YouTube video, canlı yayın veya playlist linkini slayt olarak ekleyin</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Input
            placeholder="https://www.youtube.com/watch?v=..."
            value={youtubeUrl}
            onChange={(e) => setYoutubeUrl(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleAddYouTube()}
          />
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <Switch checked={ytAutoplay} onCheckedChange={setYtAutoplay} />
              <label className="text-xs font-medium text-slate-600">Otomatik Oynat</label>
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={ytMute} onCheckedChange={setYtMute} />
              <label className="text-xs font-medium text-slate-600">Sessiz</label>
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={ytLoop} onCheckedChange={setYtLoop} />
              <label className="text-xs font-medium text-slate-600">Tekrar</label>
            </div>
          </div>
          <Button onClick={handleAddYouTube} variant="outline" className="w-full">
            <MonitorPlay className="w-4 h-4 mr-2" /> YouTube Slayt Ekle
          </Button>
        </CardContent>
      </Card>

      {/* Slayt Listesi */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {slides.map(slide => {
          const ytThumb = slide.media_type === 'youtube' ? getYouTubeThumbnail(slide.image_url) : null;
          return (
            <Card key={slide.id} className="overflow-hidden group">
              <div className="aspect-video relative bg-muted">
                {slide.image_url ? (
                  slide.media_type === 'video' ? (
                    <video src={slide.image_url} className="w-full h-full object-cover" muted />
                  ) : slide.media_type === 'youtube' ? (
                    ytThumb ? (
                      <img src={ytThumb} alt={slide.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="flex items-center justify-center h-full bg-red-50">
                        <MonitorPlay className="w-8 h-8 text-red-400" />
                      </div>
                    )
                  ) : (
                    <img src={slide.image_url} alt={slide.title} className="w-full h-full object-cover" />
                  )
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <ImageIcon className="w-8 h-8 text-muted-foreground" />
                  </div>
                )}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                  <Button variant="destructive" size="sm" onClick={() => deleteMutation.mutate(slide.id)}>
                    <Trash2 className="w-4 h-4 mr-1" /> Sil
                  </Button>
                </div>
                {slide.media_type === 'video' && (
                  <div className="absolute top-2 left-2 bg-black/70 text-white text-xs px-2 py-0.5 rounded">
                    VIDEO
                  </div>
                )}
                {slide.media_type === 'youtube' && (
                  <div className="absolute top-2 left-2 bg-red-600 text-white text-xs px-2 py-0.5 rounded flex items-center gap-1">
                    <MonitorPlay className="w-3 h-3" /> YOUTUBE
                  </div>
                )}
              </div>
              <CardContent className="p-3 space-y-2">
                <Input
                  value={slide.title || ''}
                  onChange={e => updateMutation.mutate({ id: slide.id, data: { title: e.target.value } })}
                  placeholder="Başlık"
                  className="text-sm h-8"
                />
                <div className="flex gap-2 items-center">
                  <Select value={slide.fit_mode || 'cover'} onValueChange={val => updateMutation.mutate({ id: slide.id, data: { fit_mode: val } })}>
                    <SelectTrigger className="h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cover">Doldur</SelectItem>
                      <SelectItem value="contain">Sığdır</SelectItem>
                      <SelectItem value="fill">Genişlet</SelectItem>
                      <SelectItem value="center">Ortala</SelectItem>
                    </SelectContent>
                  </Select>
                  <Switch
                    checked={slide.is_active !== false}
                    onCheckedChange={val => updateMutation.mutate({ id: slide.id, data: { is_active: val } })}
                  />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
