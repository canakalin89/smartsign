import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BACKUP_ENTITY_MAP,
  BACKUP_VERSION,
  createBackupPayload,
  summarizeBackup,
  validateBackupPayload,
} from '../src/lib/backup.js';

function validPayload() {
  return createBackupPayload({
    exportedAt: '2026-08-29T18:00:00.000Z',
    entities: Object.fromEntries(Object.values(BACKUP_ENTITY_MAP).map(key => [key, []])),
    local: {},
  });
}

test('boş veri listeleri geçerli bir tam yedek olarak kabul edilir', () => {
  const payload = validPayload();
  assert.equal(validateBackupPayload(payload).valid, true);
  assert.equal(summarizeBackup(payload).totalRecords, 0);
});

test('eksik veri bölümü mevcut panoyu yanlışlıkla silmemek için reddedilir', () => {
  const payload = validPayload();
  delete payload.entities.announcements;
  const result = validateBackupPayload(payload);
  assert.equal(result.valid, false);
  assert.match(result.errors.join(' '), /Duyurular/u);
});

test('başka uygulama ve daha yeni sürüm yedekleri reddedilir', () => {
  const wrongApp = validPayload();
  wrongApp.app = 'baska-uygulama';
  assert.equal(validateBackupPayload(wrongApp).valid, false);

  const future = validPayload();
  future.version = BACKUP_VERSION + 1;
  assert.equal(validateBackupPayload(future).valid, false);
});

test('yedek özeti tüm kayıtları, düzeni ve şablonları sayar', () => {
  const payload = validPayload();
  payload.entities.announcements = [{ id: 'a1', content: 'Duyuru' }];
  payload.entities.slides = [{ id: 's1' }, { id: 's2' }];
  payload.local.pano_grid_layout_v8 = '[]';
  payload.local.pano_active_template = 'ferah';
  const summary = summarizeBackup(payload, 2048);
  assert.equal(summary.totalRecords, 3);
  assert.equal(summary.hasLayout, true);
  assert.equal(summary.hasTemplates, true);
  assert.equal(summary.fileSize, 2048);
});
