import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatHeaderTime, millisecondsUntilNextMinute } from '../src/lib/headerClock.js';

test('pano saati saniye göstermeden saat ve dakika kullanır', () => {
  const value = formatHeaderTime(new Date(2026, 7, 29, 18, 7, 42));
  assert.equal(value, '18:07');
  assert.doesNotMatch(value, /:\d{2}:\d{2}$/u);
});

test('saat bir sonraki dakika sınırında güncellenir', () => {
  assert.equal(millisecondsUntilNextMinute(0), 60000);
  assert.equal(millisecondsUntilNextMinute(1234), 58766);
  assert.equal(millisecondsUntilNextMinute(59999), 1);
  assert.equal(millisecondsUntilNextMinute(Number.NaN), 60000);
});
