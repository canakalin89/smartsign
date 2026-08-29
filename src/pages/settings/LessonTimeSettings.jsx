import React, { useState, useEffect } from 'react';
import { panoApi } from '@/api/localClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Save, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { reportError } from '@/lib/logger';
import SettingsSaveBar from '@/components/settings/SettingsSaveBar';
import { useUnsavedChanges } from '@/hooks/useUnsavedChanges.jsx';
import { validateAndNormalizeLessonTimes } from '@/lib/settingsValidation';

export default function LessonTimeSettings() {
  const queryClient = useQueryClient();
  const [lessonTimes, setLessonTimes] = useState([]);
  const [savedLessonTimes, setSavedLessonTimes] = useState([]);

  const { data: settingsArr } = useQuery({
    queryKey: ['settings'],
    queryFn: () => panoApi.entities.SchoolSettings.list(),
    initialData: () => panoApi.entities.SchoolSettings.listSync(),
  });
  const settings = settingsArr?.[0];

  useEffect(() => {
    if (settings?.lesson_times?.length) {
      setLessonTimes(settings.lesson_times);
      setSavedLessonTimes(settings.lesson_times);
    } else {
      // Default 8 lessons
      const defaults = Array.from({ length: 8 }, (_, i) => ({
        lesson_number: i + 1,
        start_time: '',
        end_time: '',
      }));
      setLessonTimes(defaults);
      setSavedLessonTimes(defaults);
    }
  }, [settings]);

  const isDirty = JSON.stringify(lessonTimes) !== JSON.stringify(savedLessonTimes);
  useUnsavedChanges(isDirty);

  const saveMutation = useMutation({
    mutationFn: async (nextLessonTimes) => {
      if (settings?.id) {
        return panoApi.entities.SchoolSettings.update(settings.id, { lesson_times: nextLessonTimes });
      }
      return panoApi.entities.SchoolSettings.create({ school_name: 'Okul', lesson_times: nextLessonTimes });
    },
    onSuccess: (_, nextLessonTimes) => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      setLessonTimes(nextLessonTimes);
      setSavedLessonTimes(nextLessonTimes);
      toast.success('Ders saatleri kaydedildi');
    },
    onError: (err) => {
      reportError('[lesson-time-settings] ders saatleri kaydedilemedi', err);
      toast.error('Ders saatleri kaydedilemedi');
    },
  });

  const updateLesson = (index, field, value) => {
    setLessonTimes(prev => prev.map((lt, i) => i === index ? { ...lt, [field]: value } : lt));
  };

  const addLesson = () => {
    setLessonTimes(prev => [...prev, { lesson_number: prev.length + 1, start_time: '', end_time: '' }]);
  };

  const removeLesson = (index) => {
    setLessonTimes(prev => prev.filter((_, i) => i !== index).map((lt, i) => ({ ...lt, lesson_number: i + 1 })));
  };

  const handleSave = () => {
    const result = validateAndNormalizeLessonTimes(lessonTimes);
    if (!result.valid) {
      toast.error(result.errors[0]);
      return;
    }
    saveMutation.mutate(result.lessonTimes);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-heading font-bold">Ders Saatleri</h2>
          <p className="text-sm text-muted-foreground mt-1">Derslerin başlangıç ve bitiş saatlerini ayarlayın</p>
        </div>
        <Button onClick={handleSave} disabled={saveMutation.isPending || !isDirty}>
          <Save className="w-4 h-4 mr-2" />
          Kaydet
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Ders Zaman Çizelgesi</CardTitle>
          <CardDescription>Her ders için başlangıç ve bitiş saatlerini girin</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {lessonTimes.map((lt, index) => (
              <div key={index} className="flex flex-wrap items-center gap-3 rounded-lg bg-muted/50 p-3 sm:flex-nowrap">
                <div className="order-1 w-24 text-center">
                  <span className="text-sm font-bold text-primary">{lt.lesson_number}. Ders</span>
                </div>
                <div className="order-3 grid w-full min-w-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:order-2 sm:flex sm:w-auto sm:flex-1">
                  <Input
                    aria-label={`${lt.lesson_number}. ders başlangıç saati`}
                    type="time"
                    value={lt.start_time || ''}
                    onChange={e => updateLesson(index, 'start_time', e.target.value)}
                    className="w-full min-w-0 sm:w-32"
                  />
                  <span className="text-muted-foreground">—</span>
                  <Input
                    aria-label={`${lt.lesson_number}. ders bitiş saati`}
                    type="time"
                    value={lt.end_time || ''}
                    onChange={e => updateLesson(index, 'end_time', e.target.value)}
                    className="w-full min-w-0 sm:w-32"
                  />
                </div>
                <Button className="order-2 ml-auto sm:order-3 sm:ml-0" variant="ghost" size="icon" aria-label={`${lt.lesson_number}. dersi kaldır`} onClick={() => removeLesson(index)}>
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </div>
            ))}
          </div>
          <Button variant="outline" className="mt-4 w-full" onClick={addLesson}>
            <Plus className="w-4 h-4 mr-2" /> Ders Ekle
          </Button>
        </CardContent>
      </Card>
      <SettingsSaveBar dirty={isDirty} saving={saveMutation.isPending} onSave={handleSave} label="Ders Saatlerini Kaydet" />
    </div>
  );
}
