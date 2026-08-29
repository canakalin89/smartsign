import React, { useState } from 'react';
import { panoApi } from '@/api/localClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trash2, Pencil, X, Save } from 'lucide-react';
import { toast } from 'sonner';
import { reportError } from '@/lib/logger';

export default function AnnouncementSettings() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ content: '', is_active: true });

  const { data: announcements, isLoading } = useQuery({
    queryKey: ['announcements'],
    queryFn: () => panoApi.entities.Announcement.list('-created_date'),
    initialData: () => panoApi.entities.Announcement.listSync('-created_date'),
  });

  const onMutationError = (err) => {
    reportError('[announcement-settings] işlem başarısız', err);
    toast.error('İşlem başarısız');
  };

  const createMutation = useMutation({
    mutationFn: (data) => panoApi.entities.Announcement.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['announcements'] });
      resetForm();
      toast.success('Duyuru eklendi');
    },
    onError: onMutationError,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => panoApi.entities.Announcement.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['announcements'] });
      resetForm();
      toast.success('Duyuru güncellendi');
    },
    onError: onMutationError,
  });

  const restoreMutation = useMutation({
    mutationFn: (announcement) => {
      const { id, created_date, updated_date, created_by, updated_by, ...data } = announcement;
      return panoApi.entities.Announcement.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['announcements'] });
      toast.success('Duyuru geri getirildi');
    },
    onError: onMutationError,
  });

  const deleteMutation = useMutation({
    mutationFn: (announcement) => panoApi.entities.Announcement.delete(announcement.id),
    onSuccess: (_, announcement) => {
      queryClient.invalidateQueries({ queryKey: ['announcements'] });
      toast.success('Duyuru silindi', {
        action: { label: 'Geri Al', onClick: () => restoreMutation.mutate(announcement) },
      });
    },
    onError: onMutationError,
  });

  const resetForm = () => {
    setForm({ content: '', is_active: true });
    setEditing(null);
  };

  const handleSave = () => {
    const content = form.content.trim();
    if (!content) {
      toast.error('İçerik zorunludur');
      return;
    }
    const data = { content, is_active: form.is_active, title: 'Duyuru' };
    if (editing) {
      updateMutation.mutate({ id: editing, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const startEdit = (ann) => {
    setForm({ content: ann.content, is_active: ann.is_active });
    setEditing(ann.id);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-heading font-bold">Duyurular</h2>
        <p className="text-sm text-muted-foreground mt-1">Panoda gösterilecek duyuruları yönetin</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{editing ? 'Duyuru Düzenle' : 'Yeni Duyuru'}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Textarea
              aria-label="Duyuru metni"
              value={form.content}
              onChange={e => {
                if (e.target.value.length > 140) {
                  toast.warning('Duyuru en fazla 140 karakter olabilir');
                }
                const content = e.target.value.slice(0, 140);
                setForm(prev => ({ ...prev, content }));
              }}
              placeholder="Duyuru yazısı (Max 140 karakter)"
              rows={3}
              maxLength={140}
            />
            <p className={`text-xs text-right ${form.content.length >= 140 ? 'text-destructive font-bold' : 'text-muted-foreground'}`}>
              {form.content.length}/140
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Switch
                aria-label="Duyuruyu panoda göster"
                checked={form.is_active}
                onCheckedChange={val => setForm(prev => ({ ...prev, is_active: val }))}
              />
              <label className="text-xs font-medium">Aktif</label>
            </div>
            <div className="ml-auto flex gap-2">
              {editing && (
                <Button variant="outline" onClick={resetForm}><X className="w-4 h-4 mr-1" /> İptal</Button>
              )}
              <Button onClick={handleSave}>
                <Save className="w-4 h-4 mr-1" /> {editing ? 'Güncelle' : 'Ekle'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {announcements.map(ann => (
          <Card key={ann.id} className={`transition-all ${!ann.is_active ? 'opacity-50' : ''}`}>
            <CardContent className="py-4 flex items-start gap-4">
              <div className="flex-1">
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{ann.content}</p>
                <div className="flex gap-2 mt-2">
                  {!ann.is_active && <Badge variant="secondary">Pasif</Badge>}
                </div>
              </div>
              <div className="flex gap-1 flex-shrink-0">
                <Button variant="ghost" size="icon" aria-label="Duyuruyu düzenle" onClick={() => startEdit(ann)}><Pencil className="w-4 h-4" /></Button>
                <Button variant="ghost" size="icon" aria-label="Duyuruyu sil" onClick={() => deleteMutation.mutate(ann)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      {!isLoading && announcements.length === 0 ? <p className="py-6 text-center text-sm text-muted-foreground">Henüz duyuru eklenmedi</p> : null}
    </div>
  );
}
