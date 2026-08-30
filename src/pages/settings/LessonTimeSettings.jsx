import React, { useState, useEffect } from 'react';
import { panoApi } from '@/api/localClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Save, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { reportError } from '@/lib/logger';
import SettingsSaveBar from '@/components/settings/SettingsSaveBar';
import { useUnsavedChanges } from '@/hooks/useUnsavedChanges.jsx';
import { validateAndNormalizeLessonSchedule } from '@/lib/settingsValidation';
import {
  LESSON_DAY_OPTIONS,
  hasConfiguredLessonTimes,
  lessonTimesForEditor,
  readLessonSchedule,
} from '@/lib/lessonSchedule';

function configuredLessonCount(times) {
  return (times || []).filter(lesson => lesson?.start_time && lesson?.end_time).length;
}

export default function LessonTimeSettings() {
  const queryClient = useQueryClient();
  const [schedule, setSchedule] = useState(() => readLessonSchedule());
  const [savedSchedule, setSavedSchedule] = useState(() => readLessonSchedule());
  const [selectedDay, setSelectedDay] = useState('monday');

  const { data: settingsArr } = useQuery({
    queryKey: ['settings'],
    queryFn: () => panoApi.entities.SchoolSettings.list(),
    initialData: () => panoApi.entities.SchoolSettings.listSync(),
  });
  const settings = settingsArr?.[0];

  useEffect(() => {
    const nextSchedule = readLessonSchedule(settings);
    setSchedule(nextSchedule);
    setSavedSchedule(nextSchedule);
  }, [settings]);

  const isDirty = JSON.stringify(schedule) !== JSON.stringify(savedSchedule);
  useUnsavedChanges(isDirty);

  const saveMutation = useMutation({
    mutationFn: async (nextSchedule) => {
      const payload = {
        lesson_schedule_same_every_day: nextSchedule.sameEveryDay,
        lesson_schedule_include_weekend: nextSchedule.includeWeekend,
        lesson_times: nextSchedule.lessonTimes,
        lesson_times_by_day: nextSchedule.lessonTimesByDay,
      };
      if (settings?.id) {
        return panoApi.entities.SchoolSettings.update(settings.id, payload);
      }
      return panoApi.entities.SchoolSettings.create({ school_name: 'Okul', ...payload });
    },
    onSuccess: (_, nextSchedule) => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      const nextForm = readLessonSchedule({
        lesson_schedule_same_every_day: nextSchedule.sameEveryDay,
        lesson_schedule_include_weekend: nextSchedule.includeWeekend,
        lesson_times: nextSchedule.lessonTimes,
        lesson_times_by_day: nextSchedule.lessonTimesByDay,
      });
      setSchedule(nextForm);
      setSavedSchedule(nextForm);
      toast.success('Ders saatleri kaydedildi');
    },
    onError: (err) => {
      reportError('[lesson-time-settings] ders saatleri kaydedilemedi', err);
      toast.error('Ders saatleri kaydedilemedi');
    },
  });

  const activeLessonTimes = schedule.sameEveryDay
    ? schedule.sharedLessonTimes
    : schedule.lessonTimesByDay[selectedDay];
  const selectedDayOption = LESSON_DAY_OPTIONS.find(day => day.key === selectedDay) || LESSON_DAY_OPTIONS[0];

  const updateActiveLessonTimes = (updater) => {
    setSchedule(previous => {
      if (previous.sameEveryDay) {
        return { ...previous, sharedLessonTimes: updater(previous.sharedLessonTimes) };
      }
      return {
        ...previous,
        lessonTimesByDay: {
          ...previous.lessonTimesByDay,
          [selectedDay]: updater(previous.lessonTimesByDay[selectedDay]),
        },
      };
    });
  };

  const updateLesson = (index, field, value) => {
    updateActiveLessonTimes(previous => previous.map((lesson, lessonIndex) => (
      lessonIndex === index ? { ...lesson, [field]: value } : lesson
    )));
  };

  const addLesson = () => {
    updateActiveLessonTimes(previous => [
      ...previous,
      { lesson_number: previous.length + 1, start_time: '', end_time: '' },
    ]);
  };

  const removeLesson = (index) => {
    updateActiveLessonTimes(previous => previous
      .filter((_, lessonIndex) => lessonIndex !== index)
      .map((lesson, lessonIndex) => ({ ...lesson, lesson_number: lessonIndex + 1 })));
  };

  const handleSameEveryDayChange = (checked) => {
    setSchedule(previous => {
      if (!checked || hasConfiguredLessonTimes(previous.sharedLessonTimes)) {
        return { ...previous, sameEveryDay: checked };
      }
      const firstConfiguredDay = LESSON_DAY_OPTIONS.find(day => (
        hasConfiguredLessonTimes(previous.lessonTimesByDay[day.key])
      ));
      return {
        ...previous,
        sameEveryDay: true,
        sharedLessonTimes: firstConfiguredDay
          ? lessonTimesForEditor(previous.lessonTimesByDay[firstConfiguredDay.key])
          : previous.sharedLessonTimes,
      };
    });
  };

  const handleSave = () => {
    const result = validateAndNormalizeLessonSchedule(schedule);
    if (!result.valid) {
      toast.error(result.errors[0]);
      return;
    }
    saveMutation.mutate(result);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-heading font-bold">Ders Saatleri</h2>
          <p className="text-sm text-muted-foreground mt-1">Hafta içi, DYK ve hafta sonu ders saatlerini ayarlayın</p>
        </div>
        <Button onClick={handleSave} disabled={saveMutation.isPending || !isDirty}>
          <Save className="w-4 h-4 mr-2" />
          Kaydet
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <Switch
              id="same-lesson-schedule-every-day"
              aria-label="Hafta içi her gün aynı programı uygula"
              checked={schedule.sameEveryDay}
              onCheckedChange={handleSameEveryDayChange}
            />
            <label htmlFor="same-lesson-schedule-every-day" className="min-w-0 cursor-pointer">
              <span className="block text-sm font-semibold">Hafta içi her gün aynı programı uygula</span>
              <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                Açıkken aşağıdaki tek çizelge Pazartesi’den Cuma’ya uygulanır.
              </span>
            </label>
          </div>
          {schedule.sameEveryDay && (
            <div className="mt-5 flex items-start gap-3 border-t pt-5">
              <Switch
                id="include-weekend-in-lesson-schedule"
                aria-label="Aynı programı hafta sonuna da uygula"
                checked={schedule.includeWeekend}
                onCheckedChange={checked => setSchedule(previous => ({ ...previous, includeWeekend: checked }))}
              />
              <label htmlFor="include-weekend-in-lesson-schedule" className="min-w-0 cursor-pointer">
                <span className="block text-sm font-semibold">Aynı programı hafta sonuna da uygula</span>
                <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                  Açıkken aynı ders saatleri Cumartesi ve Pazar günlerinde de kullanılır.
                </span>
              </label>
            </div>
          )}
        </CardContent>
      </Card>

      {!schedule.sameEveryDay && (
        <Card>
          <CardHeader>
            <CardTitle>Günlere Özel Program</CardTitle>
            <CardDescription>DYK veya özel okul programı için Cumartesi ve Pazar saatlerini ayrı girebilirsiniz.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-7" role="tablist" aria-label="Ders programı günü">
              {LESSON_DAY_OPTIONS.map(day => {
                const count = configuredLessonCount(schedule.lessonTimesByDay[day.key]);
                const selected = selectedDay === day.key;
                return (
                  <Button
                    key={day.key}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    variant={selected ? 'default' : 'outline'}
                    className="h-auto min-h-14 flex-col gap-0.5 px-2 py-2"
                    onClick={() => setSelectedDay(day.key)}
                  >
                    <span>{day.label}</span>
                    <span className={selected ? 'text-primary-foreground/75 text-[11px]' : 'text-muted-foreground text-[11px]'}>
                      {count ? `${count} ders` : 'Program yok'}
                    </span>
                  </Button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>
            {schedule.sameEveryDay
              ? (schedule.includeWeekend ? 'Tüm Hafta' : 'Hafta İçi')
              : selectedDayOption.label} Ders Zaman Çizelgesi
          </CardTitle>
          <CardDescription>
            {schedule.sameEveryDay
              ? `${schedule.includeWeekend ? 'Haftanın her günü' : 'Pazartesi-Cuma günleri'} kullanılacak başlangıç ve bitiş saatlerini girin.`
              : 'Bu gün ders yapılmıyorsa saatleri boş bırakın.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {activeLessonTimes.map((lt, index) => (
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
