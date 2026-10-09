import test from 'node:test';
import assert from 'node:assert/strict';
import { LanStore } from '../lan/store.mjs';

test('LAN istemcisi: paralel kayıtlar sıralanır, pano canlı güncellenir, eski yönetim formu reddedilir', async () => {
  const store = new LanStore(':memory:');
  const originalFetch = globalThis.fetch;
  const originalEvents = globalThis.EventSource;
  let stream;
  let sessionRole = 'admin';
  globalThis.EventSource = class { constructor() { stream = this; } close() {} };
  globalThis.fetch = async (url, options) => {
    const endpoint = url.replace('/api/lan/', '');
    let value, status = 200;
    try {
      if (endpoint === 'status') value = { configured: true, role: sessionRole, local: false };
      else if (endpoint === 'snapshot') value = store.snapshot();
      else {
        const body = JSON.parse(options.body);
        if (endpoint === 'layout') value = store.write('layout', body.value, options.headers['If-Match']);
        else if (endpoint === 'restore') value = store.restore(body.backup, body.versions);
        else value = store.mutate(endpoint, body.action, body.payload, options.headers['If-Match']);
        stream?.onmessage?.();
      }
    } catch (error) { status = error.status || 500; value = { message: error.message }; }
    return { ok: status === 200, status, json: async () => value };
  };
  const client = await import('../src/lib/lanClient.js');
  let disconnect = () => {};
  try {
    await client.loadLanSession();
    const entity = client.createLanEntity('Announcement');
    let conflicts = 0;
    disconnect = client.connectLanEvents(() => {}, () => { conflicts++; });
    const records = await Promise.all([entity.create({ title: 'A' }), entity.create({ title: 'B' }), entity.create({ title: 'C' })]);
    assert.equal((await entity.list()).length, 3);
    assert.deepEqual(store.read('Announcement').value.map(row => row.title), ['A', 'B', 'C']);
    await new Promise(resolve => setTimeout(resolve, 150));
    assert.equal(conflicts, 0, 'Kendi kaydını başka yöneticinin değişikliği sanmamalı');
    store.mutate('Announcement', 'update', { id: records[0].id, data: { title: 'Uzak yönetici' } }, 3);
    stream.onmessage();
    await new Promise(resolve => setTimeout(resolve, 150));
    assert.equal(conflicts, 1);
    await assert.rejects(entity.update(records[0].id, { title: 'Eski açık form' }), { status: 409 });
    assert.equal(store.read('Announcement').value[0].title, 'Uzak yönetici');
    disconnect();
    disconnect = client.connectLanEvents(() => {}, () => { conflicts++; }, true);
    stream.onmessage();
    await new Promise(resolve => setTimeout(resolve, 150));
    assert.equal(entity.listSync()[0].title, 'Uzak yönetici', 'Yerel pano giriş yapılmış olsa da canlı değişmeli');
    const layout = { layout: [], templateId: 'custom' };
    await client.saveLanLayout(layout);
    assert.deepEqual(client.getLanLayout(), layout);
    const backup = await client.buildLanBackup();
    assert.equal(backup.entities.announcements.length, 3);
    assert.equal(backup.local.pano_grid_layout_v8, '[]');
    await client.restoreLanBackup(backup);
    assert.equal(store.read('Announcement').value.length, 3);
    disconnect();
    let refreshedSession;
    disconnect = client.connectLanEvents(() => {}, () => {}, true, value => { refreshedSession = value; });
    sessionRole = 'viewer';
    await stream.onerror();
    assert.equal(client.getLanRole(), 'viewer');
    assert.equal(refreshedSession.role, 'viewer', 'Yönetim süresi bitince yerel pano görüntüleme devam eder');
    sessionRole = null;
    await stream.onerror();
    assert.equal(client.getLanRole(), null);
    assert.equal(refreshedSession.role, null, 'Uzak yönetici yeniden giriş yapmalıdır');
  } finally { disconnect(); globalThis.fetch = originalFetch; globalThis.EventSource = originalEvents; store.close(); }
});
