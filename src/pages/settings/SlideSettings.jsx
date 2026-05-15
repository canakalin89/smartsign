import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Upload, Trash2, Image as ImageIcon } from 'lucide-react';
import { toast } from 'sonner';

export default function SlideSettings() {
  const queryClient = useQueryClient();
  const [uploading, setUploading] = useState(false);

  const { data: slides, isLoading } = useQuery({
    queryKey: ['slides'],
    queryFn: () => base44.entities.Slide.list('order'),
    initialData: [],
  });

  const onMutationError = (err) => {
    console.error(err);
    toast.error('İşlem başarısız');
  };

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Slide.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['slides'] });
      toast.success('Slayt eklendi');
    },
    onError: onMutationError,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Slide.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['slides'] }),
    onError: onMutationError,
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Slide.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['slides'] });
      toast.success('Slayt silindi');
    },
    onError: onMutationError,
  });

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
    const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

    for (const file of files) {
      if (file.size > MAX_FILE_SIZE) {
        toast.error(`${file.name}: Dosya 10MB'den büyük olamaz`);
        continue;
      }
      if (!ALLOWED_TYPES.includes(file.type)) {
        toast.error(`${file.name}: Sadece PNG, JPG, GIF, WebP desteklenir`);
        continue;
      }
    }

    const validFiles = files.filter(f => f.size <= MAX_FILE_SIZE && ALLOWED_TYPES.includes(f.type));
    if (validFiles.length === 0) {
      e.target.value = '';
      return;
    }

    setUploading(true);
    let failed = 0;
    for (const file of validFiles) {
      try {
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        await createMutation.mutateAsync({
          title: file.name.split('.')[0],
          image_url: file_url,
          fit_mode: 'cover',
          order: slides.length,
          is_active: true,
        });
      } catch (err) {
        console.error(err);
        failed += 1;
      }
    }
    setUploading(false);
    if (failed > 0) {
      toast.error(`${failed} dosya yüklenemedi`);
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-heading font-bold">Slayt Alanı</h2>
        <p className="text-sm text-muted-foreground mt-1">Panoda gösterilecek görselleri yönetin</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Görsel Ekle</CardTitle>
          <CardDescription>Birden fazla görsel aynı anda yükleyebilirsiniz</CardDescription>
        </CardHeader>
        <CardContent>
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
                  <p className="text-sm font-medium">Görselleri sürükleyin veya tıklayın</p>
                  <p className="text-xs text-muted-foreground">PNG, JPG, GIF, WebP (Maksimum 10MB)</p>
                </div>
              )}
            </div>
            <input type="file" accept="image/*" multiple onChange={handleUpload} className="hidden" />
          </label>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {slides.map(slide => (
          <Card key={slide.id} className="overflow-hidden group">
            <div className="aspect-video relative bg-muted">
              {slide.image_url ? (
                <img src={slide.image_url} alt={slide.title} className="w-full h-full object-cover" />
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
        ))}
      </div>
    </div>
  );
}