import test from 'node:test';
import assert from 'node:assert/strict';

const storage = new Map();
globalThis.localStorage = {
  getItem: key => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, String(value)),
  removeItem: key => storage.delete(key),
};

const { createLocalEntity } = await import('../src/lib/localStore.js');

test('tam veri değişimi kimlikleri korur, tekrar eden kimlikleri güvenle yeniler', async () => {
  const entity = createLocalEntity('ReplaceAllTest');
  await entity.replaceAll([
    { id: 'korunan-id', name: 'Birinci', created_date: '2026-01-01T00:00:00.000Z' },
    { id: 'korunan-id', name: 'İkinci' },
    { name: 'Üçüncü' },
  ]);

  const rows = entity.listSync();
  assert.equal(rows.length, 3);
  assert.equal(rows[0].id, 'korunan-id');
  assert.equal(rows[0].created_date, '2026-01-01T00:00:00.000Z');
  assert.equal(new Set(rows.map(row => row.id)).size, 3);
  assert.equal(rows.every(row => row.created_date && row.updated_date), true);
});

test('tam veri değişimi boş listeyi de eksiksiz uygular', async () => {
  const entity = createLocalEntity('ReplaceAllEmptyTest');
  await entity.replaceAll([{ id: 'gecici', name: 'Kayıt' }]);
  await entity.replaceAll([]);
  assert.deepEqual(entity.listSync(), []);
});
