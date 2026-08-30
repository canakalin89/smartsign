export const LESSON_DAY_OPTIONS = Object.freeze([
  { key: 'monday', label: 'Pazartesi', shortLabel: 'Pzt', dayIndex: 1 },
  { key: 'tuesday', label: 'Salı', shortLabel: 'Sal', dayIndex: 2 },
  { key: 'wednesday', label: 'Çarşamba', shortLabel: 'Çar', dayIndex: 3 },
  { key: 'thursday', label: 'Perşembe', shortLabel: 'Per', dayIndex: 4 },
  { key: 'friday', label: 'Cuma', shortLabel: 'Cum', dayIndex: 5 },
  { key: 'saturday', label: 'Cumartesi', shortLabel: 'Cmt', dayIndex: 6 },
  { key: 'sunday', label: 'Pazar', shortLabel: 'Paz', dayIndex: 0 },
]);

const DAY_KEY_BY_INDEX = Object.freeze([
  'sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday',
]);

function copyLessonTimes(times) {
  return (Array.isArray(times) ? times : []).map((lesson, index) => ({
    lesson_number: Number.isFinite(Number(lesson?.lesson_number)) ? Number(lesson.lesson_number) : index + 1,
    start_time: String(lesson?.start_time || ''),
    end_time: String(lesson?.end_time || ''),
  }));
}

export function createEmptyLessonTimes(count = 8) {
  return Array.from({ length: count }, (_, index) => ({
    lesson_number: index + 1,
    start_time: '',
    end_time: '',
  }));
}

export function lessonTimesForEditor(times) {
  const copied = copyLessonTimes(times);
  return copied.length ? copied : createEmptyLessonTimes();
}

export function hasConfiguredLessonTimes(times) {
  return (Array.isArray(times) ? times : []).some(lesson => lesson?.start_time || lesson?.end_time);
}

function storedScheduleIncludesWeekend(settings, hasStoredByDay) {
  if (typeof settings?.lesson_schedule_include_weekend === 'boolean') {
    return settings.lesson_schedule_include_weekend;
  }
  if (settings?.lesson_schedule_same_every_day !== true || !hasStoredByDay) return false;
  return ['saturday', 'sunday'].some(day => hasConfiguredLessonTimes(settings.lesson_times_by_day?.[day]));
}

export function readLessonSchedule(settings = {}) {
  const legacyTimes = copyLessonTimes(settings?.lesson_times);
  const storedByDay = settings?.lesson_times_by_day;
  const hasStoredByDay = storedByDay && typeof storedByDay === 'object' && !Array.isArray(storedByDay);
  const lessonTimesByDay = {};

  for (const day of LESSON_DAY_OPTIONS) {
    const fallback = day.dayIndex >= 1 && day.dayIndex <= 5 ? legacyTimes : [];
    lessonTimesByDay[day.key] = lessonTimesForEditor(hasStoredByDay ? storedByDay[day.key] : fallback);
  }

  let sharedLessonTimes = lessonTimesForEditor(legacyTimes);
  if (!hasConfiguredLessonTimes(sharedLessonTimes)) {
    const firstConfiguredDay = LESSON_DAY_OPTIONS.find(day => hasConfiguredLessonTimes(lessonTimesByDay[day.key]));
    if (firstConfiguredDay) sharedLessonTimes = lessonTimesForEditor(lessonTimesByDay[firstConfiguredDay.key]);
  }

  return {
    sameEveryDay: settings?.lesson_schedule_same_every_day === true,
    includeWeekend: storedScheduleIncludesWeekend(settings, hasStoredByDay),
    sharedLessonTimes,
    lessonTimesByDay,
  };
}

export function dayKeyForDate(date) {
  return DAY_KEY_BY_INDEX[date.getDay()];
}

export function dayLabelForDate(date) {
  const key = dayKeyForDate(date);
  return LESSON_DAY_OPTIONS.find(day => day.key === key)?.label || '';
}

export function resolveLessonTimesForDate(scheduleOrTimes, date) {
  if (Array.isArray(scheduleOrTimes)) {
    return [0, 6].includes(date.getDay()) ? [] : scheduleOrTimes;
  }

  const settings = scheduleOrTimes || {};
  if (settings.lesson_schedule_same_every_day === true) {
    const weekend = [0, 6].includes(date.getDay());
    const hasStoredByDay = settings.lesson_times_by_day && typeof settings.lesson_times_by_day === 'object';
    const includeWeekend = storedScheduleIncludesWeekend(settings, hasStoredByDay);
    return weekend && !includeWeekend ? [] : (settings.lesson_times || []);
  }
  if (settings.lesson_times_by_day && typeof settings.lesson_times_by_day === 'object') {
    return settings.lesson_times_by_day[dayKeyForDate(date)] || [];
  }
  return [0, 6].includes(date.getDay()) ? [] : (settings.lesson_times || []);
}

export function hasAnyConfiguredSchedule(scheduleOrTimes) {
  if (Array.isArray(scheduleOrTimes)) return hasConfiguredLessonTimes(scheduleOrTimes);
  const settings = scheduleOrTimes || {};
  if (settings.lesson_schedule_same_every_day === true) return hasConfiguredLessonTimes(settings.lesson_times);
  if (settings.lesson_times_by_day && typeof settings.lesson_times_by_day === 'object') {
    return LESSON_DAY_OPTIONS.some(day => hasConfiguredLessonTimes(settings.lesson_times_by_day[day.key]));
  }
  return hasConfiguredLessonTimes(settings.lesson_times);
}
