import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  CALENDAR_EVENTS,
  CALENDAR_EVENT_MESSAGES,
  getCalendarDateText,
  getCalendarMessage,
  getCalendarStatusText,
  getRelevantCalendarEvents,
} from '../src/lib/calendarEvents.js';

test('aynı anda aktif olan gün ve haftalar eşit biçimde listelenir', () => {
  const items = getRelevantCalendarEvents(new Date(2026, 2, 22, 12));
  assert.deepEqual(items.map(item => item.title), [
    'Yaşlılara Saygı Haftası',
    'Orman Haftası',
    'Dünya Su Günü',
  ]);
  assert.ok(items.every(item => item.isActive));
});

test('aktif kayıt yoksa yalnızca en yakın başlangıç gösterilir', () => {
  const items = getRelevantCalendarEvents(new Date(2026, 7, 29, 12));
  assert.deepEqual(items.map(item => item.title), ['Uluslararası Temiz Hava Günü']);
  assert.equal(items[0].startsIn, 9);
});

test('haftanın son günü de hafta olarak, tek günlük kayıt bugün olarak adlandırılır', () => {
  const week = getRelevantCalendarEvents(new Date(2026, 2, 24, 12))
    .find(item => item.title === 'Yaşlılara Saygı Haftası');
  const day = getRelevantCalendarEvents(new Date(2026, 2, 22, 12))
    .find(item => item.title === 'Dünya Su Günü');
  assert.equal(getCalendarStatusText(week), 'Bu hafta');
  assert.equal(getCalendarStatusText(day), 'Bugün');
  assert.equal(getCalendarDateText(week), '18–24 Mart');
});

test('her etkinliğin öğrenciye dönük eylem mesajı vardır', () => {
  assert.equal(Object.keys(CALENDAR_EVENT_MESSAGES).length, CALENDAR_EVENTS.length);
  for (const event of CALENDAR_EVENTS) {
    const message = getCalendarMessage(event);
    assert.ok(message.length >= 55, `${event.title}: mesaj çok kısa`);
    assert.doesNotMatch(message, /hatırlatılır|vurgulanır|desteklenir|öne çıkarılır|anlatılır/u, event.title);
    assert.match(message, /(?:alım|elim)\b/u, event.title);
  }
});
