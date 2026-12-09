import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countdownDateInputValue, countdownItems, countdownLayout, parseCountdownDate, remainingTime } from '../src/lib/widgetContent.js';
import { normalizeGeneralSettings, validateGeneralSettings } from '../src/lib/settingsValidation.js';

test('saatsiz tarih yerel gece yarısı sayılır (UTC değil)', () => {
  const parsed = parseCountdownDate('2027-06-20');
  assert.equal(parsed.getTime(), new Date(2027, 5, 20, 0, 0, 0, 0).getTime());
  assert.deepEqual([parsed.getFullYear(), parsed.getMonth(), parsed.getDate(), parsed.getHours(), parsed.getMinutes()], [2027, 5, 20, 0, 0]);
});

test('geçersiz saatsiz tarih reddedilir, boşluk ve bozuk değer NaN kalır', () => {
  for (const bad of ['2027-02-30', '2027-13-01', 'bozuk', '', undefined]) {
    assert.ok(Number.isNaN(parseCountdownDate(bad).getTime()), String(bad));
  }
  assert.equal(parseCountdownDate(' 2027-06-20 ').getTime(), new Date(2027, 5, 20).getTime());
});

test('saatli tarihlerin davranışı değişmez', () => {
  for (const value of ['2027-06-20T09:30', '2027-06-20T09:30:15', '2027-06-20T09:30:00Z', '2027-06-20T09:30:00+03:00']) {
    assert.equal(parseCountdownDate(value).getTime(), new Date(value).getTime(), value);
  }
  const stamp = Date.UTC(2027, 5, 20, 6, 30);
  assert.equal(parseCountdownDate(stamp).getTime(), stamp);
  assert.equal(parseCountdownDate(new Date(stamp)).getTime(), stamp);
});

test('remainingTime saatsiz tarihte gece yarısına kadar sayar', () => {
  const eve = new Date(2027, 5, 19, 22, 30, 0).getTime();
  assert.deepEqual(remainingTime('2027-06-20', eve), { days: 0, hours: 1, minutes: 30, seconds: 0 });
  const fiveDays = new Date(2027, 5, 15, 0, 0, 0).getTime();
  assert.deepEqual(remainingTime('2027-06-20', fiveDays), { days: 5, hours: 0, minutes: 0, seconds: 0 });
  assert.equal(remainingTime('2027-06-20T09:30', new Date(2027, 5, 20, 9, 29, 59).getTime()).seconds, 1);
});

test('bitmiş etkinlik: saatsiz tarihte gece yarısından sonra sayaç biter, gün sonuna kadar listede kalır', () => {
  const settings = { exams: [{ name: 'Bugün', date: '2026-08-28' }, { name: 'Dün', date: '2026-08-27' }, { name: 'Yarın', date: '2026-08-29' }] };
  const noon = new Date(2026, 7, 28, 12);
  assert.deepEqual(countdownItems(settings, noon).map(item => item.name), ['Bugün', 'Yarın']);
  assert.equal(remainingTime('2026-08-28', noon.getTime()), null);
  assert.equal(remainingTime('2026-08-28', new Date(2026, 7, 28, 0, 0, 0).getTime()), null);
  assert.equal(remainingTime('2026-08-28', new Date(2026, 7, 27, 23, 59, 59).getTime()).seconds, 1);
  assert.deepEqual(countdownItems(settings, new Date(2026, 7, 29)).map(item => item.name), ['Yarın']);
});

test('ayar kutusu değeri: saatsiz tarihe T00:00 eklenir, saatli değer eskisi gibi', () => {
  assert.equal(countdownDateInputValue('2027-06-20'), '2027-06-20T00:00');
  assert.equal(countdownDateInputValue('2027-06-20T09:30'), '2027-06-20T09:30');
  assert.equal(countdownDateInputValue('2027-06-20T09:30:45'), '2027-06-20T09:30');
  assert.equal(countdownDateInputValue('2027-06-20T09:30:00.000Z'), '2027-06-20T09:30');
  assert.equal(countdownDateInputValue(''), '');
  assert.equal(countdownDateInputValue(undefined), '');
});

test('eski biçimdeki kayıtlar widget ve ayarlara sorunsuz yüklenir; şema ve anahtarlar değişmez', () => {
  const legacy = {
    school_name: 'Örnek Okul',
    exams: [
      { name: 'Saatsiz eski kayıt', date: '2099-06-20', finished_message: 'Başladı' },
      { name: 'Saatli kayıt', date: '2099-06-21T09:30' },
      { name: 'Saniyeli kayıt', date: '2099-06-22T09:30:00' },
    ],
  };
  assert.deepEqual(validateGeneralSettings(legacy), []);
  const normalized = normalizeGeneralSettings(legacy);
  assert.deepEqual(normalized.exams.map(exam => exam.date), ['2099-06-20', '2099-06-21T09:30', '2099-06-22T09:30:00']);
  normalized.exams.forEach(exam => assert.deepEqual(Object.keys(exam), ['name', 'date', 'finished_message']));
  assert.equal('countdown_show_seconds' in normalized, false);
  const items = countdownItems(normalized, new Date(2026, 7, 28, 12));
  assert.equal(items.length, 3);
  items.forEach(item => assert.ok(remainingTime(item.date, new Date(2026, 7, 28, 12).getTime()).days > 0));
  normalized.exams.forEach(exam => assert.match(countdownDateInputValue(exam.date), /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/u));
  // çok eski tek alanlı kayıt
  const single = countdownItems({ exam_name: 'Eski', exam_date: '2099-01-01' }, new Date(2026, 7, 28, 12));
  assert.equal(single[0].name, 'Eski');
  assert.equal(remainingTime(single[0].date, new Date(2098, 11, 31, 23, 0, 0).getTime()).hours, 1);
});

test('saatsiz tarih ayar doğrulamasından geçer, geçersiz tarih geçmez', () => {
  assert.deepEqual(validateGeneralSettings({ school_name: 'O', exams: [{ name: 'A', date: '2027-06-20' }] }), []);
  assert.equal(validateGeneralSettings({ school_name: 'O', exams: [{ name: 'A', date: '2027-02-30' }] }).length, 1);
});

test('geri sayım yerleşimi her boyutta alana sığar ve saniye rozeti varsayılan görünür', () => {
  const sizes = [[589, 208], [560, 200], [300, 150], [250, 400], [1200, 500], [400, 120], [320, 60], [120, 70], [60, 40]];
  for (const days of [0, 5, 28, 128, 26423]) {
    for (const [width, height] of sizes) {
      const layout = countdownLayout(width, height, days);
      assert.ok(['row2', 'stack3', 'line'].includes(layout.variant));
      for (const key of ['size', 'small', 'dayLabel', 'smallLabel', 'badge']) assert.ok(Number.isFinite(layout[key]) && layout[key] > 0, key);
      const digits = String(days).length;
      const inner = width - 2 * (3 + layout.pad);
      const label = layout.short ? 2 : 4;
      const dayWidth = layout.size * (digits * 0.62 + 0.14 + 3 * 0.8 * 0.38);
      if (layout.size > 6) assert.ok(dayWidth <= inner + 0.5, `gün genişliği ${width}x${height} ${days}: ${dayWidth} > ${inner}`);
      const rows = layout.variant === 'line' ? 1.1 * layout.size : layout.size * 1.05 + layout.small * (layout.variant === 'row2' ? 1.1 : 2.2) + (layout.variant === 'row2' ? 11 : 15);
      if (layout.size > 6) assert.ok(rows <= height - 2 * (3 + layout.pad) + 0.5, `yükseklik ${width}x${height} ${days}`);
      assert.ok(label >= 2);
    }
  }
  const wide = countdownLayout(589, 208, 128);
  assert.equal(wide.variant, 'row2');
  assert.equal(wide.showSeconds, true);
  assert.ok(wide.dayLabel >= 30 && wide.smallLabel >= 20, 'etiketler pano ekranında büyük olmalı');
  assert.equal(countdownLayout(320, 60, 128).showSeconds, false);
  assert.ok(countdownLayout(589, 208, 5).size >= countdownLayout(589, 208, 128).size);
});
