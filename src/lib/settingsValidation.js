import { LESSON_DAY_OPTIONS } from './lessonSchedule.js';
import { parseCountdownDate } from './widgetContent.js';

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/u;

export const MAX_LOGO_BYTES = 5 * 1024 * 1024;
export const MAX_BIRTHDAY_PHOTO_BYTES = 5 * 1024 * 1024;
export const SETTINGS_IMAGE_TYPES = Object.freeze([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/svg+xml',
]);

function timeToMinutes(value) {
  if (!TIME_PATTERN.test(value || '')) return Number.NaN;
  const [hour, minute] = value.split(':').map(Number);
  return hour * 60 + minute;
}

export function validateImageFile(file, { maxBytes, allowedTypes = SETTINGS_IMAGE_TYPES } = {}) {
  if (!file) return 'Dosya seçilmedi.';
  if (!allowedTypes.includes(file.type)) return 'Desteklenmeyen görsel formatı.';
  if (Number.isFinite(maxBytes) && file.size > maxBytes) {
    return `Dosya en fazla ${(maxBytes / (1024 * 1024)).toFixed(0)} MB olabilir.`;
  }
  return '';
}

export function validateGeneralSettings(form) {
  const errors = [];
  if (!String(form?.school_name || '').trim()) errors.push('Okul adı boş bırakılamaz.');
  const exams = Array.isArray(form?.exams) ? form.exams : [];
  exams.forEach((exam, index) => {
    const name = String(exam?.name || '').trim();
    const date = String(exam?.date || '').trim();
    if (!name && !date && !String(exam?.finished_message || '').trim()) return;
    if (!name) errors.push(`${index + 1}. geri sayım için başlık girin.`);
    if (!date || !Number.isFinite(parseCountdownDate(date).getTime())) errors.push(`${index + 1}. geri sayım için geçerli tarih ve saat seçin.`);
  });
  return errors;
}

export function normalizeGeneralSettings(form) {
  return {
    ...form,
    school_name: String(form?.school_name || '').trim(),
    header_subtitle: String(form?.header_subtitle || '').trim(),
    marquee_text: String(form?.marquee_text || '')
      .split('\n')
      .map(line => line.trim())
      .filter(Boolean)
      .join('\n'),
    exams: (Array.isArray(form?.exams) ? form.exams : [])
      .map(exam => ({
        name: String(exam?.name || '').trim(),
        date: String(exam?.date || '').trim(),
        finished_message: String(exam?.finished_message || '').trim(),
      }))
      .filter(exam => exam.name || exam.date || exam.finished_message),
  };
}

export function validateAndNormalizeLessonTimes(lessonTimes) {
  const errors = [];
  const normalized = [];
  let previousEnd = Number.NEGATIVE_INFINITY;

  for (const [index, lesson] of (lessonTimes || []).entries()) {
    const startTime = String(lesson?.start_time || '').trim();
    const endTime = String(lesson?.end_time || '').trim();
    if (!startTime && !endTime) continue;
    if (!startTime || !endTime) {
      errors.push(`${index + 1}. dersin başlangıç ve bitiş saatini birlikte girin.`);
      continue;
    }
    const start = timeToMinutes(startTime);
    const end = timeToMinutes(endTime);
    if (!Number.isFinite(start) || !Number.isFinite(end)) {
      errors.push(`${index + 1}. derste geçerli saat kullanın.`);
      continue;
    }
    if (end <= start) {
      errors.push(`${index + 1}. dersin bitişi başlangıçtan sonra olmalı.`);
      continue;
    }
    if (start < previousEnd) {
      errors.push(`${index + 1}. ders önceki dersle çakışıyor.`);
      continue;
    }
    normalized.push({ lesson_number: normalized.length + 1, start_time: startTime, end_time: endTime });
    previousEnd = end;
  }

  return { valid: errors.length === 0, errors, lessonTimes: normalized };
}

export function validateAndNormalizeLessonSchedule({ sameEveryDay, includeWeekend, sharedLessonTimes, lessonTimesByDay }) {
  if (sameEveryDay) {
    const result = validateAndNormalizeLessonTimes(sharedLessonTimes);
    const normalizedByDay = Object.fromEntries(
      LESSON_DAY_OPTIONS.map(day => {
        const isWeekend = [0, 6].includes(day.dayIndex);
        const lessons = isWeekend && !includeWeekend ? [] : result.lessonTimes.map(lesson => ({ ...lesson }));
        return [day.key, lessons];
      }),
    );
    return {
      valid: result.valid,
      errors: result.errors,
      sameEveryDay: true,
      includeWeekend: includeWeekend === true,
      lessonTimes: result.lessonTimes,
      lessonTimesByDay: normalizedByDay,
    };
  }

  const errors = [];
  const normalizedByDay = {};
  for (const day of LESSON_DAY_OPTIONS) {
    const result = validateAndNormalizeLessonTimes(lessonTimesByDay?.[day.key]);
    normalizedByDay[day.key] = result.lessonTimes;
    errors.push(...result.errors.map(error => `${day.label}: ${error}`));
  }
  return {
    valid: errors.length === 0,
    errors,
    sameEveryDay: false,
    includeWeekend: false,
    lessonTimes: normalizedByDay.monday || [],
    lessonTimesByDay: normalizedByDay,
  };
}
