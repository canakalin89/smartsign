import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Save, Upload, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { TURKEY_CITIES } from '@/lib/turkey-locations';

export default function GeneralSettings() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({});

  const { data: settingsArr, isLoading, error: queryError } = useQuery({
    queryKey: ['settings'],
    queryFn: async () => {
      try {
        const res = await base44.entities.SchoolSettings.list();
        console.log('[Settings] list response:', res);
        return res;
      } catch (err) {
        console.error('[Settings] list error:', err);
        throw err;
      }
    },
    initialData: [],
  });
  const settings = settingsArr?.[0];

  useEffect(() => {
    if (settings) {
      const { id, created_date, updated_date, created_by, updated_by, ...rest } = settings;
      setForm(rest);
    }
  }, [settings]);

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      console.log('[Settings] saving, has id?', !!settings?.id, 'data:', data);
      try {
        if (settings?.id) {
          const res = await base44.entities.SchoolSettings.update(settings.id, data);
          console.log('[Settings] update response:', res);
          return res;
        }
        const res = await base44.entities.SchoolSettings.create(data);
        console.log('[Settings] create response:', res);
        return res;
      } catch (err) {
        console.error('[Settings] save error:', err);
        throw err;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      toast.success('Ayarlar kaydedildi');
    },
    onError: (err) => {
      console.error('[Settings] mutation error:', err);
      toast.error('Ayarlar kaydedilemedi: ' + (err?.message || err?.response?.data?.message || 'Bilinmeyen hata'));
    },
  });

  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setForm(prev => ({ ...prev, logo_url: file_url }));
    } catch (err) {
      console.error(err);
      toast.error('Logo yüklenemedi');
    } finally {
      e.target.value = '';
    }
  };

  const handleSave = () => {
    const { id, created_date, updated_date, created_by, updated_by, ...cleanData } = form;
    console.log('[Settings] handleSave cleanData:', cleanData);
    saveMutation.mutate(cleanData);
  };

  if (isLoading) return <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" /></div>;

  if (queryError) return (
    <div className="p-6 border border-red-200 bg-red-50 rounded-lg text-red-700">
      <h3 className="font-bold mb-2">Veri yüklenirken hata oluştu</h3>
      <p className="text-sm">{queryError?.message || 'Bilinmeyen hata'}</p>
      <p className="text-xs mt-2">Console&apos;u (F12) kontrol edin.</p>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-heading font-bold">Genel Ayarlar</h2>
          <p className="text-sm text-muted-foreground mt-1">Okul bilgilerini ve pano ayarlarını düzenleyin</p>
        </div>
        <Button onClick={handleSave} disabled={saveMutation.isPending}>
          <Save className="w-4 h-4 mr-2" />
          {saveMutation.isPending ? 'Kaydediliyor...' : 'Kaydet'}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Okul Bilgileri</CardTitle>
          <CardDescription>Panoda görüntülenecek okul bilgileri</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Okul Adı</Label>
            <Input
              value={form.school_name || ''}
              onChange={e => setForm(prev => ({ ...prev, school_name: e.target.value }))}
              placeholder="Okulunuzun adını girin"
            />
          </div>
          <div className="space-y-2">
            <Label>Başlık Altı Yazı</Label>
            <Input
              value={form.header_subtitle || ''}
              onChange={e => setForm(prev => ({ ...prev, header_subtitle: e.target.value }))}
              placeholder="Örn: 2024-2025 Eğitim Öğretim Yılı"
            />
          </div>
          <div className="space-y-2">
            <Label>Okul Logosu</Label>
            <div className="flex items-center gap-4">
              {form.logo_url && (
                <img src={form.logo_url} alt="Logo" className="w-16 h-16 rounded-xl object-cover border" />
              )}
              <div>
                <label className="cursor-pointer">
                  <div className="flex items-center gap-2 px-4 py-2 border rounded-lg hover:bg-muted transition-colors text-sm">
                    <Upload className="w-4 h-4" />
                    Logo Yükle
                  </div>
                  <input type="file" accept="image/png, image/jpeg, image/webp, image/svg+xml" onChange={handleLogoUpload} className="hidden" />
                </label>
                <p className="text-xs text-muted-foreground mt-1.5">PNG, JPG, WebP veya SVG · Maks. 5 MB · Kare format önerilir (ör. 256×256 px)</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Kayan Yazı</CardTitle>
          <CardDescription>Panonun altında görüntülenecek kayan metin</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Metinler (Her satır ayrı bir kayan yazı olarak gösterilir)</Label>
            <Textarea
              value={form.marquee_text || ''}
              onChange={e => setForm(prev => ({ ...prev, marquee_text: e.target.value }))}
              placeholder={"1. Kayan yazı metni\n2. Kayan yazı metni\n3. Kayan yazı metni"}
              rows={4}
            />
          </div>
          <div className="space-y-2">
            <Label>Hız: {form.marquee_speed || 5}</Label>
            <Slider
              value={[form.marquee_speed || 5]}
              onValueChange={([val]) => setForm(prev => ({ ...prev, marquee_speed: val }))}
              min={1} max={10} step={1}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Arka Plan Rengi</Label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={form.marquee_bg_color || '#1e3a5f'}
                  onChange={e => setForm(prev => ({ ...prev, marquee_bg_color: e.target.value }))}
                  className="w-10 h-10 rounded-lg border cursor-pointer"
                />
                <span className="text-sm text-muted-foreground font-mono">{form.marquee_bg_color || '#1e3a5f'}</span>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Yazı Rengi</Label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={form.marquee_text_color || '#ffffff'}
                  onChange={e => setForm(prev => ({ ...prev, marquee_text_color: e.target.value }))}
                  className="w-10 h-10 rounded-lg border cursor-pointer"
                />
                <span className="text-sm text-muted-foreground font-mono">{form.marquee_text_color || '#ffffff'}</span>
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Kalınlık: {form.marquee_padding_y || 16}px</Label>
            <Slider
              value={[form.marquee_padding_y || 16]}
              onValueChange={([val]) => setForm(prev => ({ ...prev, marquee_padding_y: val }))}
              min={8} max={64} step={4}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Hava Durumu</CardTitle>
          <CardDescription>Panoda gösterilecek il ve ilçe</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>İl</Label>
              <Select
                value={form.weather_city?.split(' - ')[0] || ''}
                onValueChange={val => setForm(prev => ({ ...prev, weather_city: val }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="İl seçin..." />
                </SelectTrigger>
                <SelectContent>
                  {TURKEY_CITIES.map(c => (
                    <SelectItem key={c.name} value={c.name}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>İlçe</Label>
              <Select
                value={form.weather_city?.includes(' - ') ? form.weather_city.split(' - ')[1] : ''}
                onValueChange={val => {
                  const city = form.weather_city?.split(' - ')[0] || '';
                  setForm(prev => ({ ...prev, weather_city: `${city} - ${val}` }));
                }}
                disabled={!form.weather_city?.split(' - ')[0]}
              >
                <SelectTrigger>
                  <SelectValue placeholder="İlçe seçin..." />
                </SelectTrigger>
                <SelectContent>
                  {(TURKEY_CITIES.find(c => c.name === form.weather_city?.split(' - ')[0])?.districts || []).map(d => (
                    <SelectItem key={d} value={d}>{d}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Sınav Geri Sayımları</CardTitle>
          <CardDescription>Birden fazla sınav ekleyebilirsiniz, widget'ta sırayla dönerler</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {(form.exams || []).map((exam, i) => (
            <div key={i} className="flex items-center gap-3">
              <Input
                value={exam.name || ''}
                onChange={e => {
                  const exams = [...(form.exams || [])];
                  exams[i] = { ...exams[i], name: e.target.value };
                  setForm(prev => ({ ...prev, exams }));
                }}
                placeholder="Sınav adı (Örn: YKS)"
                className="flex-1"
              />
              <Input
                type="datetime-local"
                value={exam.date ? exam.date.slice(0, 16) : ''}
                onChange={e => {
                  const exams = [...(form.exams || [])];
                  exams[i] = { ...exams[i], date: e.target.value };
                  setForm(prev => ({ ...prev, exams }));
                }}
                className="flex-1"
              />
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  const exams = (form.exams || []).filter((_, idx) => idx !== i);
                  setForm(prev => ({ ...prev, exams }));
                }}
              >
                <Trash2 className="w-4 h-4 text-red-500" />
              </Button>
            </div>
          ))}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setForm(prev => ({ ...prev, exams: [...(prev.exams || []), { name: '', date: '' }] }))}
          >
            <Plus className="w-4 h-4 mr-2" />
            Sınav Ekle
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Slayt Ayarları</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label>Slayt Değişim Süresi: {form.slide_interval || 5} saniye</Label>
            <Slider
              value={[form.slide_interval || 5]}
              onValueChange={([val]) => setForm(prev => ({ ...prev, slide_interval: val }))}
              min={3} max={30} step={1}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}