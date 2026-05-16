import React, { useState } from 'react';
import { panoApi } from '@/api/localClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Trash2, Plus, ArrowUp, ArrowDown } from 'lucide-react';
import { toast } from 'sonner';
import { reportError } from '@/lib/logger';

function getYouTubeVideoId(url) {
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

export default function YouTubeSettings() {
  const queryClient = useQueryClient();
  const [newUrl, setNewUrl] = useState('');
  const [newTitle, setNewTitle] = useState('');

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
      toast.success('Video eklendi');
    },
    onError: onMutationError,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => panoApi.entities.YouTube.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['youtube'] }),
    onError: onMutationError,
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => panoApi.entities.YouTube.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['youtube'] });
      toast.success('Video silindi');
    },
    onError: onMutationError,
  });

  const handleAdd = () => {
    if (!newUrl.trim()) {
      toast.error('YouTube URL giriniz');
      return;
    }
    if (!getYouTubeVideoId(newUrl)) {
      toast.error('Geçersiz YouTube URL');
      return;
    }
    createMutation.mutate({
      url: newUrl,
      title: newTitle.trim() || `Video ${videos.length + 1}`,
      order: videos.length,
      is_active: true,
      autoplay: true,
      muted: true,
      loop: true,
      controls: true,
    });
  };

  const moveUp = (index) => {
    if (index <= 0) return;
    const prev = videos[index - 1];
    const curr = videos[index];
    updateMutation.mutate({ id: curr.id, data: { order: prev.order } });
    updateMutation.mutate({ id: prev.id, data: { order: curr.order } });
  };

  const moveDown = (index) => {
    if (index >= videos.length - 1) return;
    const next = videos[index + 1];
    const curr = videos[index];
    updateMutation.mutate({ id: curr.id, data: { order: next.order } });
    updateMutation.mutate({ id: next.id, data: { order: curr.order } });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-heading font-bold">YouTube Alanı</h2>
        <p className="text-sm text-muted-foreground mt-1">Video, canlı yayın ve playlist yönetimi</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Yeni Video Ekle</CardTitle>
          <CardDescription>YouTube video, canlı yayın veya playlist linki giriniz</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Input
            placeholder="Başlık (isteğe bağlı)"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
          />
          <Input
            placeholder="https://www.youtube.com/watch?v=..."
            value={newUrl}
            onChange={(e) => setNewUrl(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleAdd()}
          />
          <Button onClick={handleAdd} className="w-full">
            <Plus className="w-4 h-4 mr-2" /> Video Ekle
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-3">
        {videos.map((video, index) => (
          <Card key={video.id} className="overflow-hidden">
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center gap-2">
                <div className="flex flex-col gap-0.5">
                  <button
                    onClick={() => moveUp(index)}
                    disabled={index === 0}
                    className="p-0.5 hover:bg-slate-100 rounded disabled:opacity-30"
                  >
                    <ArrowUp className="w-3.5 h-3.5 text-slate-500" />
                  </button>
                  <button
                    onClick={() => moveDown(index)}
                    disabled={index === videos.length - 1}
                    className="p-0.5 hover:bg-slate-100 rounded disabled:opacity-30"
                  >
                    <ArrowDown className="w-3.5 h-3.5 text-slate-500" />
                  </button>
                </div>
                <Input
                  value={video.title || ''}
                  onChange={(e) => updateMutation.mutate({ id: video.id, data: { title: e.target.value } })}
                  placeholder="Başlık"
                  className="text-sm font-semibold flex-1"
                />
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Switch
                    checked={video.is_active !== false}
                    onCheckedChange={(val) => updateMutation.mutate({ id: video.id, data: { is_active: val } })}
                  />
                  <label className="text-xs font-medium text-slate-600">Aktif</label>
                </div>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    if (confirm('Bu videoyu silmek istediğinizden emin misiniz?')) {
                      deleteMutation.mutate(video.id);
                    }
                  }}
                  className="flex-shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>

              <Input
                value={video.url}
                onChange={(e) => updateMutation.mutate({ id: video.id, data: { url: e.target.value } })}
                placeholder="URL"
                className="text-sm h-9"
              />

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="flex items-center gap-2">
                  <Switch
                    checked={video.autoplay !== false}
                    onCheckedChange={(val) => updateMutation.mutate({ id: video.id, data: { autoplay: val } })}
                  />
                  <label className="text-xs font-medium text-slate-600">Otomatik Oynat</label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={video.muted !== false}
                    onCheckedChange={(val) => updateMutation.mutate({ id: video.id, data: { muted: val } })}
                  />
                  <label className="text-xs font-medium text-slate-600">Sessiz</label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={video.loop !== false}
                    onCheckedChange={(val) => updateMutation.mutate({ id: video.id, data: { loop: val } })}
                  />
                  <label className="text-xs font-medium text-slate-600">Tekrar</label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={video.controls !== false}
                    onCheckedChange={(val) => updateMutation.mutate({ id: video.id, data: { controls: val } })}
                  />
                  <label className="text-xs font-medium text-slate-600">Kontroller</label>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {videos.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <p className="text-sm">Henüz video eklenmedi</p>
          </div>
        )}
      </div>
    </div>
  );
}
