import test from 'node:test';
import assert from 'node:assert/strict';
import {
  nextPwaAutoUpdateAt,
  pwaAutoUpdateDelay,
} from '../src/lib/pwaUpdate.js';

test('04.00 öncesinde güncelleme aynı geceye planlanır', () => {
  const now = new Date(2026, 7, 29, 3, 30, 0);
  assert.equal(nextPwaAutoUpdateAt(now).getTime(), new Date(2026, 7, 29, 4, 0, 0).getTime());
  assert.equal(pwaAutoUpdateDelay(now), 30 * 60 * 1000);
});

test('04.00 ve sonrasında güncelleme ertesi geceye planlanır', () => {
  const now = new Date(2026, 7, 29, 4, 0, 0);
  assert.equal(nextPwaAutoUpdateAt(now).getTime(), new Date(2026, 7, 30, 4, 0, 0).getTime());
});
