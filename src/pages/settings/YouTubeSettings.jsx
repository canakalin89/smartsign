import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Trash2, Plus, Volume2, VolumeX, Grid3x3 } from 'lucide-react';
import { toast } from 'sonner';

export default function YouTubeSettings() {
  const queryClient = useQueryClient();
  const [newUrl, setNewUrl] = useState('');

  const { data: videos = [] } = useQuery({
    queryKey: ['youtube'],
    queryFn: () => base44.entities.YouTube.list('order'),
    initialData: [],
  });

  const onMutationError = (err) => {
    console.error(err);
    toast.error('İşlem başarısız');
  };

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.YouTube.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['youtube'] });
      setNewUrl('');
      toast.success('Video eklendi');
    },
    onError: onMutationError,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.YouTube.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['youtube'] }),
    onError: onMutationError,
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.YouTube.delete(id),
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
    createMutation.mutate({
      url: newUrl,
      order: videos.length,
      is_active: true,
      autoplay: true,
      muted: true,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-heading font-bold">YouTube Alanı</h2>
        <p className="text-sm text-muted-foreground mt-1">Video, canlı yayın ve playlist ekleyin</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Yeni Video Ekle</CardTitle>
          <CardDescription>YouTube video, canlı yayın veya playlist linki giriniz</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">YouTube URL</label>
            <Input
              placeholder="https://www.youtube.com/watch?v=... veya youtube.com/live/..."
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAdd()}
            />
            <p className="text-xs text-muted-foreground">Video, canlı yayın veya playlist linki otomatik olarak algılanır</p>
          </div>
          <Button onClick={handleAdd} className="w-full">
            <Plus className="w-4 h-4 mr-2" /> Video Ekle
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-3">
        {videos.map((video) => (
          <Card key={video.id} className="overflow-hidden">
            <CardContent className="p-4 space-y-3">
              <Input
                value={video.url}
                onChange={(e) => updateMutation.mutate({ id: video.id, data: { url: e.target.value } })}
                placeholder="URL"
                className="text-sm h-9"
              />
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 flex-1">
                  {video.autoplay ? (
                    <Volume2 className="w-4 h-4 text-slate-400" />
                  ) : (
                    <VolumeX className="w-4 h-4 text-slate-400" />
                  )}
                  <label className="text-xs font-medium text-slate-600 flex-1">
                    {video.autoplay ? 'Otomatik Oynat' : 'Durdur'}
                  </label>
                  <Switch
                    checked={video.autoplay !== false}
                    onCheckedChange={(val) => updateMutation.mutate({ id: video.id, data: { autoplay: val } })}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-xs font-medium text-slate-600">Sessize</label>
                  <Switch
                    checked={video.muted !== false}
                    onCheckedChange={(val) => updateMutation.mutate({ id: video.id, data: { muted: val } })}
                  />
                </div>

              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center">
                  <Switch
                    checked={video.is_widget !== false}
                    onCheckedChange={(val) => updateMutation.mutate({ id: video.id, data: { is_widget: val } })}
                  />
                  <label className="text-xs font-medium text-slate-600 ml-2 flex items-center gap-1">
                    <Grid3x3 className="w-3 h-3" />
                    Panoda Göster
                  </label>
                </div>
                <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => {
                      if (confirm('Bu videoyu silmek istediğinizden emin misiniz?')) {
                        if (video.is_widget) {
                          updateMutation.mutate({ id: video.id, data: { is_widget: false } });
                          setTimeout(() => deleteMutation.mutate(video.id), 200);
                        } else {
                          deleteMutation.mutate(video.id);
                        }
                      }
                    }}
                    className="flex-shrink-0"
                  >
                    <Trash2 className="w-4 h-4 mr-2" /> Sil
                  </Button>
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