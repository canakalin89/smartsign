import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import net from 'node:net';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { registerStartup, startupFile, stopLauncher } from '../lan/launcher.mjs';

test('kurucu başlangıcı kaydeder; kayıt dosyalarına dokunmaz', async () => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'pano-startup-'));
  const key = process.platform === 'win32' ? 'APPDATA' : 'XDG_CONFIG_HOME';
  const previous = process.env[key];
  process.env[key] = directory;
  try {
    const data = path.join(directory, 'pano.sqlite');
    await fs.writeFile(data, 'korunacak pano');
    await registerStartup(path.join(directory, 'App'));
    const content = await fs.readFile(startupFile());
    assert.match(content.toString(process.platform === 'win32' ? 'utf16le' : 'utf8'), /launcher.mjs/);
    assert.equal(await fs.readFile(data, 'utf8'), 'korunacak pano');
  } finally {
    if (previous === undefined) delete process.env[key]; else process.env[key] = previous;
    await fs.rm(directory, { recursive: true });
  }
});

test('kaldırma kontrolü yalnızca yerel gizli anahtarla durdurur ve yeniden başlatmaz', async t => {
  const probe = net.createServer();
  const available = await new Promise(resolve => {
    probe.once('error', () => resolve(false));
    probe.listen(9444, '127.0.0.1', () => probe.close(() => resolve(true)));
  });
  if (!available) return t.skip('9444 başka uygulama tarafından kullanılıyor');
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'pano-control-'));
  await fs.copyFile(new URL('../lan/launcher.mjs', import.meta.url), path.join(directory, 'launcher.mjs'));
  await fs.copyFile(new URL('./fixtures/lan-launcher-child.mjs', import.meta.url), path.join(directory, 'server.mjs'));
  const marker = path.join(directory, 'kept.txt');
  await fs.writeFile(marker, 'pano verisi');
  const child = spawn(process.execPath, [path.join(directory, 'launcher.mjs')], {
    env: { ...process.env, PIKSELPANO_LAN_DATA_DIR: directory }, stdio: ['ignore', 'pipe', 'pipe'],
  });
  const exited = once(child, 'exit');
  const waitFor = async file => {
    for (let attempt = 0; attempt < 100; attempt++) {
      try { await fs.access(file); return; } catch { await new Promise(resolve => setTimeout(resolve, 30)); }
    }
    throw new Error(`Başlatıcı dosyası oluşmadı: ${file}`);
  };
  try {
    await waitFor(path.join(directory, 'control.token'));
    await waitFor(path.join(directory, 'running'));
    await new Promise((resolve, reject) => {
      const socket = net.connect(9444, '127.0.0.1', () => socket.write('yanlis-anahtar\n'));
      socket.on('close', resolve); socket.on('error', reject);
    });
    assert.equal(child.exitCode, null);
    await stopLauncher(directory);
    assert.deepEqual(await exited, [0, null]);
    assert.equal(await fs.readFile(marker, 'utf8'), 'pano verisi');
    await assert.rejects(fs.access(path.join(directory, 'control.token')), { code: 'ENOENT' });
    if (process.platform !== 'win32') assert.equal(await fs.readFile(path.join(directory, 'stopped'), 'utf8'), 'SIGTERM');
    await stopLauncher(directory);
  } finally {
    if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL');
    await fs.rm(directory, { recursive: true });
  }
});

test('işletim sistemi kaldırıcıları veri klasörünü hedeflemez', async () => {
  const windows = await fs.readFile(new URL('../lan/installer/windows.nsi', import.meta.url), 'utf8');
  const linux = await fs.readFile(new URL('../lan/installer/linux-remove.sh', import.meta.url), 'utf8');
  assert.match(windows, /RequestExecutionLevel user/);
  assert.match(windows, /WriteUninstaller/);
  assert.match(windows, /Uninstall\\PikselPanoOkulAgi/);
  assert.match(windows, /\$INSTDIR != "\$LOCALAPPDATA\\PikselPano\\App"/);
  assert.match(windows, /RMDir \/r "\$INSTDIR"/);
  assert.doesNotMatch(windows, /^\s*(?:RMDir|Delete) .*OkulAgi/m);
  assert.doesNotMatch(linux, /rm .*OkulAgi/);
  assert.match(linux, /grep -Fq '\/opt\/pikselpano-okul-agi\/launcher.mjs'/);
  assert.doesNotMatch(linux, /rm -r/);
});
