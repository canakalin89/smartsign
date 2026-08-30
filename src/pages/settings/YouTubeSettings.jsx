import React, { useCallback, useEffect, useState } from 'react';
import { panoApi } from '@/api/localClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Trash2, Plus, ArrowUp, ArrowDown, Save, MonitorPlay, PlayCircle, LoaderCircle } from 'lucide-react';
import { toast } from 'sonner';
import { reportError } from '@/lib/logger';
import { isSupportedYouTubeUrl, testYouTubeSource } from '@/lib/youtube';
import { useUnsavedChanges } from '@/hooks/useUnsavedChanges.jsx';

function YouTubeVideoCard({ video, index, total, onSave, onOptionChange, onMove, onDelete, onDirtyChange }) {
  const [title, setTitle] = useState(video.title || '');
  const [url, setUrl] = useState(video.url || '');
  const [testing, setTesting] = useState(false);
  useEffect(() => {
    setTitle(video.title || '');
    setUrl(video.url || '');
  }, [video.id, video.title, video.url]);
  const dirty = title !== (video.title || '') || url !== (video.url || '');
  useEffect(() => {
    onDirtyChange(video.id, dirty);
    return () => onDirtyChange(video.id, false);
  }, [dirty, onDirtyChange, video.id]);

  const handleTest = async () => {
    if (!isSupportedYouTubeUrl(url.trim())) {
      toast.error('Geçerli bir video veya oynatma listesi bağlantısı girin');
      return;
    }
    setTesting(true);
    try {
      const result = await testYouTubeSource(url.trim());
      toast.success(result.kind === 'playlist' ? 'Oynatma listesi kullanılabilir' : 'Video oynatılabilir');
    } catch (error) {
      toast.error(error?.message || 'YouTube içeriği oynatılamıyor');
    } finally {
      setTesting(false);
    }
  };

  return (
    <Card className="overflow-hidden">
      <CardContent className="space-y-4 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex gap-1">
            <Button variant="ghost" size="icon" aria-label="Videoyu yukarı taşı" disabled={index === 0} onClick={() => onMove(index, -1)}><ArrowUp className="h-4 w-4" /></Button>
            <Button variant="ghost" size="icon" aria-label="Videoyu aşağı taşı" disabled={index === total - 1} onClick={() => onMove(index, 1)}><ArrowDown className="h-4 w-4" /></Button>
          </div>
          <Input value={title} onChange={event => setTitle(event.target.value)} aria-label="YouTube widget video başlığı" placeholder="Başlık" className="min-w-[180px] flex-1 font-semibold" />
          <Button variant={dirty ? 'default' : 'outline'} disabled={!dirty} onClick={() => onSave(video.id, { title, url })}><Save className="mr-2 h-4 w-4" /> Kaydet</Button>
          <Button variant="destructive" size="icon" aria-label="YouTube widget videosunu sil" onClick={() => onDelete(video)}><Trash2 className="h-4 w-4" /></Button>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <Input value={url} onChange={event => setUrl(event.target.value)} aria-label="YouTube widget video adresi" placeholder="https://www.youtube.com/watch?v=..." className="h-9 flex-1 text-sm" />
          <Button type="button" variant="outline" size="sm" onClick={handleTest} disabled={testing}>
            {testing ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <PlayCircle className="mr-2 h-4 w-4" />} Bağlantıyı Test Et
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <div className="flex items-center gap-2">
            <Switch aria-label="YouTube widget videosunu panoda göster" checked={video.is_active !== false} onCheckedChange={value => onOptionChange(video.id, { is_active: value })} />
            <span className="text-xs font-medium text-slate-600">Aktif</span>
          </div>
          <div className="flex items-center gap-2">
            <Switch aria-label="YouTube widget videosunu otomatik oynat" checked={video.autoplay !== false} onCheckedChange={value => onOptionChange(video.id, { autoplay: value })} />
            <span className="text-xs font-medium text-slate-600">Otomatik Oynat</span>
          </div>
          <div className="flex items-center gap-2">
            <Switch aria-label="YouTube widget videosunu sessiz oynat" checked={video.muted !== false} onCheckedChange={value => onOptionChange(video.id, { muted: value })} />
            <span className="text-xs font-medium text-slate-600">Sessiz</span>
          </div>
          <div className="flex items-center gap-2">
            <Switch aria-label="YouTube widget videosunu tekrarla" checked={video.loop !== false} onCheckedChange={value => onOptionChange(video.id, { loop: value })} />
            <span className="text-xs font-medium text-slate-600">Tekrar</span>
          </div>
          <div className="flex items-center gap-2">
            <Switch aria-label="YouTube widget video kontrollerini göster" checked={video.controls !== false} onCheckedChange={value => onOptionChange(video.id, { controls: value })} />
            <span className="text-xs font-medium text-slate-600">Kontroller</span>
          </div>
        </div>
        {video.muted === false ? <p className="text-xs font-medium text-amber-700">Bu video sesli oynatılır. Slayt alanındaki başka bir video da sesliyse iki ses aynı anda duyulabilir.</p> : null}
      </CardContent>
    </Card>
  );
}

export default function YouTubeSettings() {
  const queryClient = useQueryClient();
  const [dirtyVideoIds, setDirtyVideoIds] = useState([]);
  const [newUrl, setNewUrl] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [testingNew, setTestingNew] = useState(false);
  const handleVideoDirtyChange = useCallback((id, dirty) => {
    setDirtyVideoIds(previous => {
      const next = new Set(previous);
      if (dirty) next.add(id); else next.delete(id);
      return [...next];
    });
  }, []);
  useUnsavedChanges(dirtyVideoIds.length > 0);

  const { data: videos = [] } = useQuery({
    queryKey: ['youtube'],
    queryFn: () => panoApi.entities.YouTube.list('order'),
    initialData: () => panoApi.entities.YouTube.listSync('order'),
  });

  const onMutationError = (err) => {
    reportError('[youtube-settings] işlem başarısız', err);
    toast.error('İşlem başarısız');
  };

  const createMutation = useMutation({
    mutationFn: (data) => panoApi.entities.YouTube.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['youtube'] });
      setNewUrl('');
      setNewTitle('');
      toast.success('YouTube widget videosu eklendi');
    },
    onError: onMutationError,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => panoApi.entities.YouTube.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['youtube'] }),
    onError: onMutationError,
  });

  const restoreMutation = useMutation({
    mutationFn: async (video) => {
      const current = await panoApi.entities.YouTube.list('order');
      await panoApi.entities.YouTube.replaceAll([...current, video].sort((a, b) => (a.order || 0) - (b.order || 0)));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['youtube'] });
      toast.success('Video geri getirildi');
    },
    onError: onMutationError,
  });

  const deleteMutation = useMutation({
    mutationFn: (video) => panoApi.entities.YouTube.delete(video.id),
    onSuccess: (_, video) => {
      queryClient.invalidateQueries({ queryKey: ['youtube'] });
      toast.success('Video silindi', { action: { label: 'Geri Al', onClick: () => restoreMutation.mutate(video) } });
    },
    onError: onMutationError,
  });

  const reorderMutation = useMutation({
    mutationFn: async ({ index, direction }) => {
      const target = index + direction;
      if (target < 0 || target >= videos.length) return;
      const reordered = [...videos];
      [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
      await panoApi.entities.YouTube.replaceAll(reordered.map((video, order) => ({ ...video, order })));
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['youtube'] }),
    onError: onMutationError,
  });

  const handleAdd = () => {
    const url = newUrl.trim();
    if (!url) {
      toast.error('YouTube URL giriniz');
      return;
    }
    if (!isSupportedYouTubeUrl(url)) {
      toast.error('Geçerli bir video veya oynatma listesi bağlantısı girin');
      return;
    }
    createMutation.mutate({
      url,
      title: newTitle.trim() || `Video ${videos.length + 1}`,
      order: videos.length,
      is_active: true,
      autoplay: true,
      muted: true,
      loop: true,
      controls: true,
    });
  };

  const handleSave = (id, draft) => {
    const url = draft.url.trim();
    if (!isSupportedYouTubeUrl(url)) {
      toast.error('Geçerli bir video veya oynatma listesi bağlantısı girin');
      return;
    }
    updateMutation.mutate({ id, data: { title: draft.title.trim() || 'YouTube Videosu', url } }, {
      onSuccess: () => toast.success('Video bilgileri kaydedildi'),
    });
  };

  const handleTestNew = async () => {
    const url = newUrl.trim();
    if (!isSupportedYouTubeUrl(url)) {
      toast.error('Geçerli bir video veya oynatma listesi bağlantısı girin');
      return;
    }
    setTestingNew(true);
    try {
      const result = await testYouTubeSource(url);
      toast.success(result.kind === 'playlist' ? 'Oynatma listesi kullanılabilir' : 'Video oynatılabilir');
    } catch (error) {
      toast.error(error?.message || 'YouTube içeriği oynatılamıyor');
    } finally {
      setTestingNew(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="flex items-center gap-2 text-2xl font-heading font-bold"><MonitorPlay className="h-6 w-6 text-red-600" /> Bağımsız YouTube Widgetı</h2>
        <p className="mt-1 text-sm text-muted-foreground">Bu listedeki videolar panodaki bağımsız YouTube widgetında oynatılır. Slayt alanındaki YouTube videoları bundan ayrıdır.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Widgeta Video Ekle</CardTitle>
          <CardDescription>Video, canlı yayın veya oynatma listesi bağlantısı ekleyin. Her kayıt panoya ayrı bir widget olarak yerleştirilir; oynatma listesi kendi içinde sırayla oynar.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Input aria-label="Yeni YouTube widget video başlığı" placeholder="Başlık (isteğe bağlı)" value={newTitle} onChange={event => setNewTitle(event.target.value)} />
          <Input aria-label="Yeni YouTube widget video adresi" placeholder="Video veya oynatma listesi bağlantısı" value={newUrl} onChange={event => setNewUrl(event.target.value)} onKeyDown={event => event.key === 'Enter' && handleAdd()} />
          <div className="grid gap-2 sm:grid-cols-2">
            <Button type="button" variant="outline" onClick={handleTestNew} disabled={testingNew}>
              {testingNew ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <PlayCircle className="mr-2 h-4 w-4" />} Bağlantıyı Test Et
            </Button>
            <Button onClick={handleAdd} disabled={createMutation.isPending}><Plus className="mr-2 h-4 w-4" /> Video Ekle</Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-3">
        {videos.map((video, index) => (
          <YouTubeVideoCard
            key={video.id}
            video={video}
            index={index}
            total={videos.length}
            onSave={handleSave}
            onOptionChange={(id, data) => updateMutation.mutate({ id, data })}
            onMove={(currentIndex, direction) => reorderMutation.mutate({ index: currentIndex, direction })}
            onDelete={videoToDelete => deleteMutation.mutate(videoToDelete)}
            onDirtyChange={handleVideoDirtyChange}
          />
        ))}
        {videos.length === 0 ? <div className="py-8 text-center text-muted-foreground"><p className="text-sm">Henüz bağımsız YouTube widget videosu eklenmedi</p></div> : null}
      </div>
    </div>
  );
}
