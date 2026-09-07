import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PWA_AUTO_UPDATE_DELAY_MS,
  PWA_AUTO_UPDATE_DELAY_SECONDS,
} from '../src/lib/pwaUpdate.js';

test('yeni sürüm 17 saniye sonra otomatik uygulanır', () => {
  assert.equal(PWA_AUTO_UPDATE_DELAY_SECONDS, 17);
  assert.equal(PWA_AUTO_UPDATE_DELAY_MS, 17_000);
});
