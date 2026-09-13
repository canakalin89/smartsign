import assert from 'node:assert/strict';
import test from 'node:test';

import { isRecentNewsDate, NEWS_MAX_AGE_DAYS } from '../src/lib/trtNewsFeed.js';

const NOW = Date.parse('2026-09-13T12:00:00.000Z');
const DAY_MS = 24 * 60 * 60 * 1000;

test('son yedi gündeki haber tarihlerini kabul eder', () => {
  assert.equal(NEWS_MAX_AGE_DAYS, 7);
  assert.equal(isRecentNewsDate(new Date(NOW).toUTCString(), NOW), true);
  assert.equal(isRecentNewsDate(new Date(NOW - 7 * DAY_MS).toUTCString(), NOW), true);
});

test('eski, gelecekteki ve tarihsiz haberleri eler', () => {
  assert.equal(isRecentNewsDate(new Date(NOW - 7 * DAY_MS - 1).toUTCString(), NOW), false);
  assert.equal(isRecentNewsDate(new Date(NOW + 1000).toUTCString(), NOW), false);
  assert.equal(isRecentNewsDate('', NOW), false);
  assert.equal(isRecentNewsDate('geçersiz tarih', NOW), false);
});
