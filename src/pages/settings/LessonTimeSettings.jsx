import React, { useState, useEffect } from 'react';
import { panoApi } from '@/api/localClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Save, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { reportError } from '@/lib/logger';

export default function LessonTimeSettings() {
  const queryClient = useQueryClient();
  const [lessonTimes, setLessonTimes] = useState([]);

  const { data: settingsArr } = useQuery({
    queryKey: ['settings'],
    queryFn: () => panoApi.entities.SchoolSettings.list(),
    initialData: () => panoApi.entities.SchoolSettings.listSync(),
  });
  const settings = settingsArr?.[0];

  useEffect(() => {
    if (settings?.lesson_times?.length) {
      setLessonTimes(settings.lesson_times);
    } else {
      // Default 8 lessons
      setLessonTimes(
        Array.from({ length: 8 }, (_, i) => ({
          lesson_number: i + 1,
          start_time: '',
          end_time: '',
        }))
      );
    }
  }, [settings]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (settings?.id) {
        return panoApi.entities.SchoolSettings.update(settings.id, { lesson_times: lessonTimes });
      }
      return panoApi.entities.SchoolSettings.create({ school_name: 'Okul', lesson_times: lessonTimes });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-heading font-bold">Ders Saatleri</h2>
          <p className="text-sm text-muted-foreground mt-1">Derslerin başlangıç ve bitiş saatlerini ayarlayın</p>
        </div>
        <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending}>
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
              <div key={index} className="flex items-center gap-3 bg-muted/50 rounded-lg p-3">
                <div className="w-24 text-center">
                  <span className="text-sm font-bold text-primary">{lt.lesson_number}. Ders</span>
                </div>
                <div className="flex-1 flex items-center gap-2">
                  <Input
                    type="time"
                    value={lt.start_time || ''}
                    onChange={e => updateLesson(index, 'start_time', e.target.value)}
                    className="w-32"
                  />
                  <span className="text-muted-foreground">—</span>
                  <Input
                    type="time"
                    value={lt.end_time || ''}
                    onChange={e => updateLesson(index, 'end_time', e.target.value)}
                    className="w-32"
                  />
                </div>
                <Button variant="ghost" size="icon" onClick={() => removeLesson(index)}>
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
    </div>
  );
}
