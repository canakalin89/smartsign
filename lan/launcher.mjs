import fs from 'node:fs/promises';
import { createWriteStream } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import https from 'node:https';
import net from 'node:net';
import { spawn, spawnSync } from 'node:child_process';
import { createHash, X509Certificate } from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const applicationDirectory = () => path.join(process.platform === 'win32' ? process.env.LOCALAPPDATA || os.homedir() : process.env.XDG_DATA_HOME || path.join(os.homedir(), '.local', 'share'), 'PikselPano', 'App');
const dataDirectory = () => process.env.PIKSELPANO_LAN_DATA_DIR || path.join(path.dirname(applicationDirectory()), 'OkulAgi');
export function browserArguments(directory, cert) {
  const spki = createHash('sha256').update(new X509Certificate(cert).publicKey.export({ type: 'spki', format: 'der' })).digest('base64');
  return ['--kiosk', '--no-first-run', '--no-default-browser-check', `--user-data-dir=${path.join(directory, 'browser')}`, `--ignore-certificate-errors-spki-list=${spki}`, 'https://localhost:9443/display'];
}
export function startupContents(root, platform = process.platform) {
  const paths = platform === 'win32' ? path.win32 : path.posix;
  if (platform === 'win32') {
    const quote = value => `"${value}"`;
    const command = `${quote(paths.join(root, 'node.exe'))} ${quote(paths.join(root, 'launcher.mjs'))}`;
    return `Set shell = CreateObject("WScript.Shell")\nshell.Run "${command.replaceAll('"', '""')}", 0, False\n`;
  }
  const quote = value => `"${value.replaceAll('\\', '\\\\').replaceAll('"', '\\"').replaceAll('`', '\\`').replaceAll('$', '\\$').replaceAll('%', '%%')}"`;
  return `[Desktop Entry]\nType=Application\nName=PikselPano Okul Ağı\nExec=${quote(paths.join(root, 'node'))} ${quote(paths.join(root, 'launcher.mjs'))}\nTerminal=false\nX-GNOME-Autostart-enabled=true\n`;
}
async function install(source) {
  await findBrowser();
  const root = applicationDirectory();
  await fs.mkdir(root, { recursive: true });
  if (path.resolve(source) !== path.resolve(root)) await fs.cp(source, root, { recursive: true });
  if (process.platform !== 'win32') await fs.chmod(path.join(root, 'node'), 0o755);
  const startup = process.platform === 'win32'
    ? path.join(process.env.APPDATA, 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Startup', 'PikselPano.vbs')
    : path.join(process.env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config'), 'autostart', 'pikselpano.desktop');
  await fs.mkdir(path.dirname(startup), { recursive: true });
  const contents = startupContents(root);
  await fs.writeFile(startup, process.platform === 'win32' ? Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(contents, 'utf16le')]) : contents, { mode: 0o600 });
  console.log(`Kurulum tamamlandı. Uygulama: ${root}\nİçerikler: ${dataDirectory()}\nKullanıcı oturumu açıldığında pano otomatik başlayacak.`);
  spawn(path.join(root, process.platform === 'win32' ? 'node.exe' : 'node'), [path.join(root, 'launcher.mjs')], { detached: true, windowsHide: true, stdio: 'ignore' }).unref();
}
async function findBrowser() {
  if (process.platform === 'win32') {
    const candidates = [
      path.join(process.env.PROGRAMFILES || '', 'Google', 'Chrome', 'Application', 'chrome.exe'),
      path.join(process.env.LOCALAPPDATA || '', 'Google', 'Chrome', 'Application', 'chrome.exe'),
      path.join(process.env['PROGRAMFILES(X86)'] || '', 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
      path.join(process.env.PROGRAMFILES || '', 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
    ];
    for (const candidate of candidates) { try { await fs.access(candidate); return candidate; } catch { /* Sonraki tarayıcı. */ } }
  } else {
    try { await fs.access('/opt/helium/helium'); return '/opt/helium/helium'; } catch { /* Dağıtım tarayıcısına bak. */ }
    for (const name of ['helium', 'google-chrome', 'chromium', 'chromium-browser', 'microsoft-edge']) {
      const result = spawnSync('which', [name], { encoding: 'utf8' });
      if (result.status === 0) return result.stdout.trim();
    }
  }
  throw new Error('Chrome, Edge, Chromium veya Helium bulunamadı. Tarayıcıyı kurup Başlat dosyasını yeniden çalıştırın.');
}
async function probe(cert) {
  return new Promise(resolve => {
    const request = https.get('https://localhost:9443/api/lan/status', { ca: cert, timeout: 2000 }, response => {
      response.resume(); resolve(response.statusCode === 200);
    });
    request.on('error', () => resolve(false)); request.on('timeout', () => { request.destroy(); resolve(false); });
  });
}
async function start(root) {
  const directory = dataDirectory();
  await fs.mkdir(directory, { recursive: true, mode: 0o700 });
  const lock = net.createServer(socket => socket.destroy());
  const acquired = await new Promise((resolve, reject) => {
    lock.once('error', error => error.code === 'EADDRINUSE' ? resolve(false) : reject(error));
    lock.listen(9444, '127.0.0.1', () => resolve(true));
  });
  if (!acquired) return;
  let service, browser, timer;
  const logPath = path.join(directory, 'baslangic.log');
  try { if ((await fs.stat(logPath)).size > 5 * 1024 * 1024) await fs.rename(logPath, `${logPath}.onceki`); } catch (error) { if (error.code !== 'ENOENT') throw error; }
  const log = createWriteStream(logPath, { flags: 'a', mode: 0o600 });
  const launchService = () => {
    service = spawn(process.execPath, [path.join(root, 'server.mjs')], { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
    service.stdout.pipe(log, { end: false }); service.stderr.pipe(log, { end: false });
    service.on('exit', () => { timer = setTimeout(launchService, 3000); });
  };
  launchService();
  const launchBrowser = async () => {
    const command = await findBrowser();
    let cert;
    for (let attempts = 0; attempts < 60; attempts++) {
      try {
        cert = JSON.parse(await fs.readFile(path.join(directory, 'tls.json'), 'utf8')).cert;
        if (await probe(cert)) break;
        cert = null;
      } catch { cert = null; }
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    if (!cert) throw new Error('Pano sunucusu başlatılamadı; baslangic.log dosyasını kontrol edin.');
    browser = spawn(command, browserArguments(directory, cert), { stdio: 'ignore', windowsHide: false });
    browser.on('error', error => log.write(`${error.message}\n`));
    browser.on('exit', code => { if (code) setTimeout(() => launchBrowser().catch(error => log.write(`${error.message}\n`)), 5000); });
  };
  launchBrowser().catch(error => log.write(`${error.message}\n`));
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, async () => {
    clearTimeout(timer); service?.removeAllListeners('exit'); service?.kill(); browser?.kill();
    lock.close(); log.end(); process.exit(0);
  });
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = path.dirname(fileURLToPath(import.meta.url));
  (process.argv.includes('--install') ? install(root) : start(root)).catch(error => { console.error(error.message); process.exit(1); });
}
