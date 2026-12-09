import React, { useState, useEffect } from 'react';
import { panoApi } from '@/api/localClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Save, Upload, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { TURKEY_CITIES } from '@/lib/turkey-locations';
import { reportError } from '@/lib/logger';
import { countdownDateInputValue } from '@/lib/widgetContent';
import GeneralSettingsPreview from '@/components/settings/GeneralSettingsPreview';
import SettingsSaveBar from '@/components/settings/SettingsSaveBar';
import { useUnsavedChanges } from '@/hooks/useUnsavedChanges.jsx';
import {
  MAX_LOGO_BYTES,
  normalizeGeneralSettings,
  validateGeneralSettings,
  validateImageFile,
} from '@/lib/settingsValidation';

export default function GeneralSettings() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({});
  const [savedForm, setSavedForm] = useState({});

  const { data: settingsArr, isLoading } = useQuery({
    queryKey: ['settings'],
    queryFn: () => panoApi.entities.SchoolSettings.list(),
    initialData: () => panoApi.entities.SchoolSettings.listSync(),
  });
  const settings = settingsArr?.[0];

  useEffect(() => {
    if (settings) {
      const { id, created_date, updated_date, created_by, updated_by, ...rest } = settings;
      setForm(rest);
      setSavedForm(rest);
    }
  }, [settings]);

  const isDirty = JSON.stringify(form) !== JSON.stringify(savedForm);
  useUnsavedChanges(isDirty);

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (settings?.id) {
        return panoApi.entities.SchoolSettings.update(settings.id, data);
      }
      return panoApi.entities.SchoolSettings.create(data);
    },
    onSuccess: (_, savedData) => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      setForm(savedData);
      setSavedForm(savedData);
      toast.success('Ayarlar kaydedildi');
    },
    onError: (err) => {
      reportError('[general-settings] ayarlar kaydedilemedi', err);
      toast.error('Ayarlar kaydedilemedi');
    },
  });

  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const validationError = validateImageFile(file, { maxBytes: MAX_LOGO_BYTES });
    if (validationError) {
      toast.error(validationError);
      e.target.value = '';
      return;
    }
    try {
      const { file_url } = await panoApi.integrations.Core.UploadFile({ file });
      setForm(prev => ({ ...prev, logo_url: file_url }));
    } catch (err) {
      reportError('[general-settings] logo yüklenemedi', err);
      toast.error('Logo yüklenemedi');
    } finally {
      e.target.value = '';
    }
  };

  const handleSave = () => {
    const { id, created_date, updated_date, created_by, updated_by, ...cleanData } = form;
    const normalized = normalizeGeneralSettings(cleanData);
    const errors = validateGeneralSettings(normalized);
    if (errors.length > 0) {
      toast.error(errors[0]);
      return;
    }
    saveMutation.mutate(normalized);
  };

  if (isLoading) return <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-heading font-bold">Genel Ayarlar</h2>
          <p className="text-sm text-muted-foreground mt-1">Okul bilgilerini ve pano ayarlarını düzenleyin</p>
        </div>
        <Button onClick={handleSave} disabled={saveMutation.isPending}>
          <Save className="w-4 h-4 mr-2" />
          {saveMutation.isPending ? 'Kaydediliyor...' : 'Kaydet'}
        </Button>
      </div>

      <GeneralSettingsPreview form={form} />

      <Card>
        <CardHeader>
          <CardTitle>Okul Bilgileri</CardTitle>
          <CardDescription>Panoda görüntülenecek okul bilgileri</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="school-name">Okul Adı</Label>
            <Input
              id="school-name"
              value={form.school_name || ''}
              onChange={e => setForm(prev => ({ ...prev, school_name: e.target.value }))}
              placeholder="Okulunuzun adını girin"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="header-subtitle">Başlık Altı Yazı</Label>
            <Input
              id="header-subtitle"
              value={form.header_subtitle || ''}
              onChange={e => setForm(prev => ({ ...prev, header_subtitle: e.target.value }))}
              placeholder="Örn: Dijital Bilgi Panosu"
            />
          </div>
          <div className="space-y-2">
            <Label>Okul Logosu</Label>
            <div className="flex items-center gap-4">
              {form.logo_url && (
                <img src={form.logo_url} alt="Logo" className="w-16 h-16 rounded-xl object-cover border" />
              )}
              <div>
                <label className="cursor-pointer" htmlFor="school-logo">
                  <div className="flex items-center gap-2 px-4 py-2 border rounded-lg hover:bg-muted transition-colors text-sm">
                    <Upload className="w-4 h-4" />
                    Logo Yükle
                  </div>
                  <input id="school-logo" type="file" accept="image/png, image/jpeg, image/webp, image/svg+xml" onChange={handleLogoUpload} className="hidden" />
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
            <Label htmlFor="marquee-text">Metinler (Her satır ayrı bir kayan yazı olarak gösterilir)</Label>
            <Textarea
              id="marquee-text"
              value={form.marquee_text || ''}
              onChange={e => setForm(prev => ({ ...prev, marquee_text: e.target.value }))}
              placeholder={"1. Kayan yazı metni\n2. Kayan yazı metni\n3. Kayan yazı metni"}
              rows={4}
            />
          </div>
          <div className="space-y-2">
            <Label>Hız: {form.marquee_speed || 5}</Label>
            <Slider
              aria-label="Kayan yazı hızı"
              value={[form.marquee_speed || 5]}
              onValueChange={([val]) => setForm(prev => ({ ...prev, marquee_speed: val }))}
              min={1} max={10} step={1}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Arka Plan Rengi</Label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  aria-label="Kayan yazı arka plan rengi"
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
                  aria-label="Kayan yazı rengi"
                  value={form.marquee_text_color || '#ffffff'}
                  onChange={e => setForm(prev => ({ ...prev, marquee_text_color: e.target.value }))}
                  className="w-10 h-10 rounded-lg border cursor-pointer"
                />
                <span className="text-sm text-muted-foreground font-mono">{form.marquee_text_color || '#ffffff'}</span>
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Şerit yüksekliği: {form.marquee_padding_y ?? 12}px</Label>
            <Slider
              aria-label="Kayan şerit yüksekliği"
              value={[form.marquee_padding_y ?? 12]}
              onValueChange={([val]) => setForm(prev => ({ ...prev, marquee_padding_y: val }))}
              min={8} max={64} step={4}
            />
          </div>
          <div className="space-y-2">
            <Label>Boyut: {form.marquee_font_size ?? 22}px</Label>
            <Slider
              aria-label="Kayan yazı boyutu"
              value={[form.marquee_font_size ?? 22]}
              onValueChange={([val]) => setForm(prev => ({ ...prev, marquee_font_size: val }))}
              min={12} max={48} step={1}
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>İl</Label>
              <Select
                value={form.weather_city?.split(' - ')[0] || ''}
                onValueChange={val => setForm(prev => ({ ...prev, weather_city: val }))}
              >
                <SelectTrigger aria-label="Hava durumu ili">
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
                <SelectTrigger aria-label="Hava durumu ilçesi">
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
          <div className="flex items-center gap-3 mt-4 pt-4 border-t">
            <Switch
              aria-label="Hava durumuna göre üst bilgi temasını kullan"
              checked={form.weather_theme_header !== false}
              onCheckedChange={val => setForm(prev => ({ ...prev, weather_theme_header: val }))}
            />
            <div>
              <p className="text-sm font-medium">Hava durumuna göre üst bilgi</p>
              <p className="text-xs text-muted-foreground">Açıkken hava durumuna göre header rengi ve animasyon değişir</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Geri Sayımlar</CardTitle>
          <CardDescription>Sınav, tören, toplantı veya etkinlik için birden fazla geri sayım ekleyebilirsiniz. Bitiş mesajı etkinlik gününün sonuna kadar gösterilir; ertesi gün listeden otomatik çıkar.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {(form.exams || []).map((exam, i) => (
            <div key={i} className="grid grid-cols-1 lg:grid-cols-[1fr_1fr_1fr_auto] gap-3 items-center">
              <Input
                aria-label={`${i + 1}. geri sayım başlığı`}
                value={exam.name || ''}
                onChange={e => {
                  const exams = [...(form.exams || [])];
                  exams[i] = { ...exams[i], name: e.target.value };
                  setForm(prev => ({ ...prev, exams }));
                }}
                placeholder="Başlık (Örn: LGS, Tören, Veli Toplantısı)"
              />
              <Input
                aria-label={`${i + 1}. geri sayım tarih ve saati`}
                type="datetime-local"
                value={countdownDateInputValue(exam.date)}
                onChange={e => {
                  const exams = [...(form.exams || [])];
                  exams[i] = { ...exams[i], date: e.target.value };
                  setForm(prev => ({ ...prev, exams }));
                }}
              />
              <Input
                aria-label={`${i + 1}. geri sayım bitiş mesajı`}
                value={exam.finished_message || ''}
                onChange={e => {
                  const exams = [...(form.exams || [])];
                  exams[i] = { ...exams[i], finished_message: e.target.value };
                  setForm(prev => ({ ...prev, exams }));
                }}
                placeholder="Bitiş mesajı (Örn: Tören başladı)"
              />
              <Button
                variant="ghost"
                size="icon"
                aria-label={`${i + 1}. geri sayımı kaldır`}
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
            onClick={() => setForm(prev => ({ ...prev, exams: [...(prev.exams || []), { name: '', date: '', finished_message: '' }] }))}
          >
            <Plus className="w-4 h-4 mr-2" />
            Geri Sayım Ekle
          </Button>
        </CardContent>
      </Card>

      <SettingsSaveBar dirty={isDirty} saving={saveMutation.isPending} onSave={handleSave} />

    </div>
  );
}
