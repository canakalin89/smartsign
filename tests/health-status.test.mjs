import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getStorageUsagePercent,
  readHealthSuccess,
  readLastBackupAt,
  recordBackupCreated,
  recordHealthSuccess,
} from '../src/lib/healthStatus.js';

function memoryStorage() {
  const values = new Map();
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
  };
}

test('son başarılı servis zamanı tarayıcı depolamasına yazılır', () => {
  const storage = memoryStorage();
  assert.equal(recordHealthSuccess('weather', 12345, storage), true);
  assert.equal(readHealthSuccess('weather', storage), 12345);
  assert.equal(recordHealthSuccess('bilinmeyen', 1, storage), false);
});

test('son yedek zamanı okunabilir biçimde saklanır', () => {
  const storage = memoryStorage();
  assert.equal(recordBackupCreated(67890, storage), true);
  assert.equal(readLastBackupAt(storage), 67890);
});

test('depolama yüzdesi güvenli sınırlarda hesaplanır', () => {
  assert.equal(getStorageUsagePercent(25, 100), 25);
  assert.equal(getStorageUsagePercent(150, 100), 100);
  assert.equal(getStorageUsagePercent(10, 0), null);
});
