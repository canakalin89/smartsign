import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import https from 'node:https';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { LanStore } from '../lan/store.mjs';
import { createLanServer, isLanAddress } from '../lan/server.mjs';
import { browserArguments, startupContents } from '../lan/launcher.mjs';
import { BACKUP_ENTITY_MAP, createBackupPayload } from '../src/lib/backup.js';

const layout = { layout: [{ i: 'announcements', x: 0, y: 0, w: 12, h: 10 }], templateId: 'custom' };
const backup = () => createBackupPayload({ entities: Object.fromEntries(Object.values(BACKUP_ENTITY_MAP).map(key => [key, key === 'announcements' ? [{ id: 'kept-id', title: 'Yeni duyuru' }] : []])), local: { pano_grid_layout_v8: JSON.stringify(layout.layout), pano_active_template: 'custom' } });

test('LAN: süreç zorla sonlandırılsa da onaylanmış medya ve yerleşim WAL üzerinden geri gelir', async () => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'pano-lan-crash-'));
  const filename = path.join(directory, 'pano.sqlite');
  const child = spawn(process.execPath, ['tests/fixtures/lan-crash-child.mjs', filename], { stdio: ['ignore', 'pipe', 'pipe'] });
  const deadline = setTimeout(() => child.kill('SIGKILL'), 5000);
  try {
    const [output] = await Promise.race([once(child.stdout, 'data'), once(child, 'exit').then(() => { throw new Error('Kayıt onayı gelmeden süreç kapandı'); })]);
    assert.match(output.toString(), /saved/);
    child.kill('SIGKILL'); await once(child, 'exit');
    const reopened = new LanStore(filename);
    try { assert.equal(reopened.read('Slide').value[0].image_url.length, 65558); assert.equal(reopened.read('layout').value.layout[0].i, 'slideshow'); }
    finally { reopened.close(); }
  } finally { clearTimeout(deadline); if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL'); await fs.rm(directory, { recursive: true }); }
});

test('LAN: kayıt, medya, yerleşim, şifre ve görüntüleme oturumu yeniden açılışta korunur', async () => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'pano-lan-store-'));
  const filename = path.join(directory, 'pano.sqlite');
  let store = new LanStore(filename);
  try {
    store.setPassword('Okul-panosi-123!');
    assert.equal(store.checkPassword('yanlış'), false);
    const session = store.newSession('viewer');
    const record = store.mutate('Slide', 'create', { title: 'Okul', media_url: 'data:image/png;base64,YQ==' }, 0).result;
    store.write('layout', layout, 0);
    store.close(); store = new LanStore(filename);
    assert.equal(store.read('Slide').value[0].id, record.id);
    assert.equal(store.read('Slide').value[0].media_url, 'data:image/png;base64,YQ==');
    assert.deepEqual(store.read('layout').value, layout);
    assert.equal(store.checkPassword('Okul-panosi-123!'), true);
    assert.equal(store.session(session.token).role, 'viewer');
    assert.throws(() => store.mutate('Slide', 'update', { id: record.id, data: { title: 'Eski form' } }, 0), { status: 409 });
    assert.equal(store.read('Slide').value[0].title, 'Okul');
  } finally { store.close(); await fs.rm(directory, { recursive: true }); }
});

test('LAN: geri yükleme doğrulanır, eşzamanlı kayıt ezilmez ve tüm bölümler atomik kalır', async () => {
  const store = new LanStore(':memory:');
  try {
    const current = store.snapshot();
    assert.throws(() => store.restore(backup(), {}), { status: 409 });
    assert.deepEqual(store.snapshot(), current);
    const malformed = backup(); malformed.local.pano_grid_layout_v8 = '{';
    assert.throws(() => store.restore(malformed, current.versions), { status: 400 });
    const invalid = backup(); invalid.entities.slides = [null];
    assert.throws(() => store.restore(invalid, current.versions), { status: 400 });
    const originalWrite = store.write.bind(store);
    store.write = (key, ...args) => { if (key === 'Slide') throw new Error('Disk hatası'); return originalWrite(key, ...args); };
    assert.throws(() => store.restore(backup(), current.versions), /Disk hatası/);
    assert.deepEqual(store.snapshot(), current);
    store.write = originalWrite;
    const restored = store.restore(backup(), current.versions);
    assert.equal(restored.entities.Announcement[0].id, 'kept-id');
    assert.deepEqual(restored.layout, layout);
    assert.throws(() => store.restore(backup(), current.versions), { status: 409 });
  } finally { store.close(); }
});

test('LAN: özel ağ sınırı ve işletim sistemi tam ekran komutları', () => {
  for (const ip of ['127.0.0.1', '::1', '::ffff:192.168.1.1', '10.1.2.3', '172.16.0.2', '172.31.9.1', 'fd00::123', 'fe80::123']) assert.equal(isLanAddress(ip), true, ip);
  for (const ip of ['8.8.8.8', '172.32.0.1', '1.1.1.1', '2001:4860:4860::8888', 'fd.example', '']) assert.equal(isLanAddress(ip), false, ip);
  const windows = startupContents('C:\\Okul Pano', 'win32');
  assert.match(windows, /shell.Run .*launcher.mjs.*0, False/);
  const linux = startupContents('/tmp/Okul Pano', 'linux');
  assert.match(linux, /Type=Application/); assert.match(linux, /Terminal=false/); assert.match(linux, /"\/tmp\/Okul Pano\/node"/);
});

test('LAN HTTPS: kurulum, yetki, CSRF, kayıt sürümü, statik pano ve sertifika kalıcılığı', async () => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'pano-lan-api-'));
  const webDirectory = path.join(directory, 'web');
  await fs.mkdir(webDirectory);
  await fs.writeFile(path.join(webDirectory, 'index.html'), '<html><head></head><body>Pano</body></html>');
  let app = await createLanServer({ directory, webDirectory });
  await new Promise(resolve => app.server.listen(0, '127.0.0.1', resolve));
  const origin = `https://127.0.0.1:${app.server.address().port}`;
  let cookie = '';
  const request = (endpoint, body, extra = {}) => new Promise((resolve, reject) => {
    const req = https.request(`${origin}${endpoint}`, { ca: app.tls.cert, servername: 'localhost', method: body === undefined ? 'GET' : 'POST', headers: { Cookie: cookie, ...(body === undefined ? {} : { Origin: origin, 'Content-Type': 'application/json' }), ...extra } }, response => {
      const chunks = []; response.on('data', chunk => chunks.push(chunk));
      response.on('end', () => resolve({ status: response.statusCode, headers: response.headers, text: Buffer.concat(chunks).toString(), json: () => JSON.parse(Buffer.concat(chunks).toString()) }));
    });
    req.on('error', reject); req.end(body === undefined ? undefined : JSON.stringify(body));
  });
  try {
    assert.equal((await request('/api/lan/snapshot')).status, 401);
    assert.equal((await request('/api/lan/status', undefined, { Host: 'evil.example' })).status, 403);
    assert.equal((await request('/api/lan/setup', { password: 'password-too-short' }, { Origin: 'https://evil.example' })).status, 403);
    assert.equal((await request('/api/lan/setup', { password: 'short' })).status, 400);
    const setup = await request('/api/lan/setup', { password: 'Okul-panosi-123!' });
    assert.equal(setup.status, 200);
    assert.match(setup.headers['set-cookie'][0], /HttpOnly; Secure; SameSite=Strict/);
    cookie = setup.headers['set-cookie'][0].split(';')[0];
    assert.equal((await request('/api/lan/setup', { password: 'Okul-panosi-123!' })).status, 403);
    const created = await request('/api/lan/Announcement', { action: 'create', payload: { title: 'Duyuru' } }, { 'If-Match': '0' });
    assert.equal(created.status, 200); assert.equal(created.json().revision, 1);
    assert.equal((await request('/api/lan/Announcement', { action: 'deleteAll' }, { 'If-Match': '0' })).status, 409);
    assert.equal((await request('/api/lan/layout', { value: { ...layout, layout: [{ i: 'x', x: -1, y: 0, w: 4, h: 4 }] } }, { 'If-Match': '0' })).status, 400);
    assert.equal((await request('/api/lan/layout', { value: layout }, { 'If-Match': '0' })).status, 200);
    const cert = app.tls.cert;
    const args = browserArguments(directory, cert);
    assert.ok(args.includes('--kiosk')); assert.ok(args.includes('https://localhost:9443/display'));
    assert.ok(args.some(arg => arg.startsWith('--ignore-certificate-errors-spki-list=')));
    assert.ok(!args.includes('--ignore-certificate-errors'));
    const display = await request('/display');
    assert.equal(display.status, 200); assert.match(display.text, /pikselpano-mode/);
    assert.match(display.headers['content-security-policy'], /object-src 'none'/);
    cookie = '';
    const localViewer = await request('/api/lan/status');
    assert.equal(localViewer.json().role, 'viewer');
    cookie = localViewer.headers['set-cookie'][0].split(';')[0];
    assert.equal((await request('/api/lan/snapshot')).status, 200);
    assert.ok((await request('/api/lan/health')).json().storageBytes > 0);
    assert.equal((await request('/api/lan/Announcement', { action: 'deleteAll' }, { 'If-Match': '1' })).status, 403);
    const persisted = app.store.snapshot();
    await app.close();
    app = await createLanServer({ directory, webDirectory });
    await new Promise(resolve => app.server.listen(0, '127.0.0.1', resolve));
    assert.equal(app.tls.cert, cert);
    assert.deepEqual(app.store.snapshot(), persisted);
  } finally { await app.close(); await fs.rm(directory, { recursive: true }); }
});
