import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeGeneralSettings,
  validateAndNormalizeLessonSchedule,
  validateAndNormalizeLessonTimes,
  validateGeneralSettings,
  validateImageFile,
} from '../src/lib/settingsValidation.js';

test('genel ayarlarda okul adı ve geri sayım alanları doğrulanır', () => {
  assert.match(validateGeneralSettings({ school_name: '  ', exams: [] }).join(' '), /Okul adı/u);
  const errors = validateGeneralSettings({ school_name: 'Okul', exams: [{ name: 'LGS', date: '' }] });
  assert.match(errors.join(' '), /geçerli tarih/u);
});

test('genel ayarlar boş satırları temizleyerek normalize edilir', () => {
  const normalized = normalizeGeneralSettings({
    school_name: '  Okul  ',
    marquee_text: ' Birinci \n\n İkinci ',
    exams: [{ name: '', date: '', finished_message: '' }, { name: ' LGS ', date: '2027-06-01T09:00', finished_message: ' Başladı ' }],
  });
  assert.equal(normalized.school_name, 'Okul');
  assert.equal(normalized.marquee_text, 'Birinci\nİkinci');
  assert.deepEqual(normalized.exams, [{ name: 'LGS', date: '2027-06-01T09:00', finished_message: 'Başladı' }]);
});

test('ders saatleri boş satırları atar ve çakışmaları reddeder', () => {
  const valid = validateAndNormalizeLessonTimes([
    { start_time: '08:40', end_time: '09:20' },
    { start_time: '', end_time: '' },
    { start_time: '09:30', end_time: '10:10' },
  ]);
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.lessonTimes.map(item => item.lesson_number), [1, 2]);

  const overlap = validateAndNormalizeLessonTimes([
    { start_time: '08:40', end_time: '09:20' },
    { start_time: '09:00', end_time: '09:40' },
  ]);
  assert.equal(overlap.valid, false);
  assert.match(overlap.errors.join(' '), /çakışıyor/u);
});

test('aynı ders programı varsayılan olarak yalnızca hafta içine kopyalanır', () => {
  const result = validateAndNormalizeLessonSchedule({
    sameEveryDay: true,
    includeWeekend: false,
    sharedLessonTimes: [{ start_time: '09:00', end_time: '09:40' }],
    lessonTimesByDay: {},
  });
  assert.equal(result.valid, true);
  assert.equal(result.lessonTimesByDay.friday[0].start_time, '09:00');
  assert.deepEqual(result.lessonTimesByDay.saturday, []);
  assert.deepEqual(result.lessonTimesByDay.sunday, []);
});

test('ayrı hafta sonu seçeneği aynı programı yedi güne kopyalar', () => {
  const result = validateAndNormalizeLessonSchedule({
    sameEveryDay: true,
    includeWeekend: true,
    sharedLessonTimes: [{ start_time: '09:00', end_time: '09:40' }],
    lessonTimesByDay: {},
  });
  assert.equal(result.valid, true);
  assert.equal(result.lessonTimesByDay.saturday[0].start_time, '09:00');
  assert.equal(result.lessonTimesByDay.sunday[0].end_time, '09:40');
});

test('günlere özel programda hafta sonu ayrı doğrulanır', () => {
  const result = validateAndNormalizeLessonSchedule({
    sameEveryDay: false,
    sharedLessonTimes: [],
    lessonTimesByDay: {
      monday: [{ start_time: '08:40', end_time: '09:20' }],
      saturday: [{ start_time: '10:00', end_time: '10:40' }],
      sunday: [],
    },
  });
  assert.equal(result.valid, true);
  assert.equal(result.lessonTimesByDay.monday.length, 1);
  assert.equal(result.lessonTimesByDay.saturday[0].lesson_number, 1);
  assert.deepEqual(result.lessonTimesByDay.sunday, []);
});

test('görsel türü ve boyutu doğrulanır', () => {
  assert.equal(validateImageFile({ type: 'image/png', size: 100 }, { maxBytes: 200 }), '');
  assert.match(validateImageFile({ type: 'image/gif', size: 100 }, { maxBytes: 200 }), /format/u);
  assert.match(validateImageFile({ type: 'image/png', size: 300 }, { maxBytes: 200 }), /en fazla/u);
});
