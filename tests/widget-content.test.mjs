import { test } from 'node:test';
import assert from 'node:assert/strict';
import { birthdaysForDay, countdownItems, dutyAreasForDay, getWidgetFrame, localDayKey, readingDuration, remainingTime, safePosition } from '../src/lib/widgetContent.js';
import { formatLessonDuration, getLessonStatus } from '../src/lib/lessonStatus.js';

const day = '2026-08-28';
const noon = new Date(2026, 7, 28, 12);
test('yerel tarih ve gün değişimi', () => {
  assert.equal(localDayKey(noon), day);
  assert.equal(localDayKey(new Date(2026, 7, 29)), '2026-08-29');
});
test('doğum gününde tarih, boş kayıt ve ISO saat eki', () => {
  assert.deepEqual(birthdaysForDay([{ name: 'A', birth_date: '2010-08-28' }, { name: 'B', birth_date: '2010-08-28T00:00:00' },
    { name: 'C', birth_date: '2010-08-29' }, { name: '', birth_date: '2010-08-28' }, null], day).map(x => x.name), ['A', 'B']);
});
test('nöbet alanları güvenli gruplama; özel nesne anahtarları da geçerli', () => {
  const areas = dutyAreasForDay([{ date: day, area: '__proto__', teacher_name: 'A' },
    { date: day, area: '__proto__', teacher_name: 'B' }, { date: day, area: '', teacher_name: 'C' },
    { date: '2026-08-29', area: 'X', teacher_name: 'D' }], day);
  assert.equal(areas[0].teachers.length, 2);
  assert.equal(areas[1].area, 'Nöbet alanı');
});
test('liste kısalınca ve boşalınca güvenli konum', () => {
  for (const index of [-1, 1, 9, NaN, Infinity]) assert.equal(safePosition(index, 1), 0);
  assert.equal(safePosition(5, 0), 0);
  assert.equal(safePosition(1, 3), 1);
});
test('yatay ve dikey alanlar boyuta göre seçilir', () => {
  assert.equal(getWidgetFrame(900, 120).horizontal, true);
  assert.equal(getWidgetFrame(309, 664).horizontal, false);
  assert.equal(getWidgetFrame(80, 48).header, false);
  assert.ok(getWidgetFrame(80, 48).bodyHeight > 30);
  assert.equal(getWidgetFrame(320,159).horizontal, getWidgetFrame(320,160).horizontal);
});
test('tüm boyutlarda pozitif içerik alanı ve sınırlı boşluk', () => {
  for (const [w,h] of [[80,48],[160,100],[900,64],[309,664],[900,600]]) {
    const f = getWidgetFrame(w,h);
    assert.ok(f.bodyHeight > 0 && f.bodyWidth > 0);
    assert.ok(f.paddingY <= 18 && f.paddingX <= 24);
  }
});
test('normal ve uzun okuma süreleri', () => {
  assert.equal(readingDuration(0), 7000);
  assert.equal(readingDuration(0, 17000), 17000);
  assert.ok(readingDuration(300) > 22000);
});
test('geri sayım bitiş mesajı gün sonuna kadar yeniden yüklemede korunur', () => {
  const settings = { exams: [{ name: 'Bugün bitti', date: '2026-08-28T09:00:00', finished_message: 'Başladı' },
    { name: 'Dün', date: '2026-08-27T20:00:00' }, { name: 'Yarın', date: '2026-08-29T09:00:00' }] };
  assert.deepEqual(countdownItems(settings, noon).map(x => x.name), ['Bugün bitti','Yarın']);
  assert.deepEqual(countdownItems(settings, new Date(2026,7,29)).map(x => x.name), ['Yarın']);
});
test('bozuk etkinlikler elenir; eski tek tarih ayarı korunur', () => {
  assert.deepEqual(countdownItems({ exams: [{ name: 'X', date: 'bozuk' }] }, noon), []);
  assert.equal(countdownItems({ exam_name: 'Eski', exam_date: '2026-09-01T09:00:00' }, noon)[0].name, 'Eski');
});
test('kalan zaman: saniye, gün devri ve bitiş', () => {
  const now = noon.getTime();
  assert.deepEqual(remainingTime(now + 86401000, now), {days:1,hours:0,minutes:0,seconds:1});
  assert.equal(remainingTime(now, now), null);
  assert.equal(remainingTime('bozuk', now), null);
});
const times = [{ lesson_number: 2, start_time: '09:50', end_time: '10:30' }, { lesson_number: 1, start_time: '09:00', end_time: '09:40' }];
for (const [name, day, hour, minute, expected] of [['önce',28,8,0,'before'],['ders',28,9,0,'lesson'],
  ['teneffüs',28,9,40,'break'],['ikinci ders',28,9,50,'lesson'],['gün sonu',28,10,30,'next'],['hafta sonu',29,9,0,'noclass']]) {
  test(`ders durumu: ${name}`, () => assert.equal(getLessonStatus(times, new Date(2026,7,day,hour,minute)).type, expected));
}
test('cuma sonrası pazartesiye sayar', () => {
  const status = getLessonStatus(times, new Date(2026,7,28,11));
  assert.equal(status.remaining, 70 * 3600);
  assert.equal(status.sublabel, 'Pazartesi 1. derse kalan');
});
test('aynı hafta içi programı hafta sonunu dışarıda bırakır', () => {
  const schedule = {
    lesson_schedule_same_every_day: true,
    lesson_schedule_include_weekend: false,
    lesson_times: times,
  };
  assert.equal(getLessonStatus(schedule, new Date(2026, 7, 29, 9)).type, 'noclass');
  const fridayAfterClass = getLessonStatus(schedule, new Date(2026, 7, 28, 11));
  assert.equal(fridayAfterClass.sublabel, 'Pazartesi 1. derse kalan');
});
test('ayrı hafta sonu seçeneği aynı programı Cumartesi ve Pazar da çalıştırır', () => {
  const schedule = {
    lesson_schedule_same_every_day: true,
    lesson_schedule_include_weekend: true,
    lesson_times: times,
  };
  assert.equal(getLessonStatus(schedule, new Date(2026, 7, 29, 9)).type, 'lesson');
  assert.equal(getLessonStatus(schedule, new Date(2026, 7, 28, 11)).sublabel, 'Yarın 1. derse kalan');
});
test('önceki sürümde yedi güne kaydedilmiş ortak program korunur', () => {
  const schedule = {
    lesson_schedule_same_every_day: true,
    lesson_times: times,
    lesson_times_by_day: { saturday: times, sunday: times },
  };
  assert.equal(getLessonStatus(schedule, new Date(2026, 7, 29, 9)).type, 'lesson');
});
test('günlere özel program Cumartesi DYK saatini kullanır', () => {
  const schedule = {
    lesson_schedule_same_every_day: false,
    lesson_times: times,
    lesson_times_by_day: {
      monday: times,
      tuesday: times,
      wednesday: times,
      thursday: times,
      friday: times,
      saturday: [{ lesson_number: 1, start_time: '10:00', end_time: '10:40' }],
      sunday: [],
    },
  };
  assert.equal(getLessonStatus(schedule, new Date(2026, 7, 29, 10, 10)).type, 'lesson');
  assert.equal(getLessonStatus(schedule, new Date(2026, 7, 30, 10)).type, 'noclass');
  assert.equal(getLessonStatus(schedule, new Date(2026, 7, 28, 11)).sublabel, 'Yarın 1. derse kalan');
});
test('geçersiz saatler ve ters aralıklar boş duruma düşer', () => {
  assert.equal(getLessonStatus([{ start_time:'25:99', end_time:'09:00' }], noon).type, 'empty');
  assert.equal(getLessonStatus([{ start_time:'10:00', end_time:'09:00' }], noon).type, 'empty');
});
test('sayaç biçimi, sıfır ve uzun saatler', () => {
  assert.equal(formatLessonDuration(65), '01:05');
  assert.equal(formatLessonDuration(-1), '00:00');
  assert.equal(formatLessonDuration(252000, true), '70:00:00');
});
