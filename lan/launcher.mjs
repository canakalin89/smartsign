import fs from 'node:fs/promises';
import { createWriteStream } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import https from 'node:https';
import net from 'node:net';
import { spawn, spawnSync } from 'node:child_process';
import { createHash, randomBytes, X509Certificate } from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const applicationDirectory = () => path.join(process.platform === 'win32' ? process.env.LOCALAPPDATA || os.homedir() : process.env.XDG_DATA_HOME || path.join(os.homedir(), '.local', 'share'), 'PikselPano', 'App');
export const dataDirectory = () => process.env.PIKSELPANO_LAN_DATA_DIR || path.join(path.dirname(applicationDirectory()), 'OkulAgi');
export const startupFile = () => process.platform === 'win32'
  ? path.join(process.env.APPDATA, 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Startup', 'PikselPano.vbs')
  : path.join(process.env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config'), 'autostart', 'pikselpano.desktop');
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
  return `[Desktop Entry]\nType=Application\nName=PikselPano Okul Ağı\nTryExec=${paths.join(root, 'node')}\nExec=${quote(paths.join(root, 'node'))} ${quote(paths.join(root, 'launcher.mjs'))}\nTerminal=false\nX-GNOME-Autostart-enabled=true\n`;
}
export async function registerStartup(root) {
  const startup = startupFile();
  await fs.mkdir(path.dirname(startup), { recursive: true });
  const contents = startupContents(root);
  await fs.writeFile(startup, process.platform === 'win32' ? Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(contents, 'utf16le')]) : contents, { mode: 0o600 });
}
async function install(source) {
  await findBrowser();
  const root = applicationDirectory();
  await fs.mkdir(root, { recursive: true });
  if (path.resolve(source) !== path.resolve(root)) await fs.cp(source, root, { recursive: true });
  if (process.platform !== 'win32') await fs.chmod(path.join(root, 'node'), 0o755);
  await registerStartup(root);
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
  throw new Error('Chrome, Edge, Chromium veya Helium bulunamadı. Tarayıcıyı kurup PikselPano kısayolunu yeniden açın.');
}
export async function stopLauncher(directory = dataDirectory()) {
  let token;
  try { token = await fs.readFile(path.join(directory, 'control.token'), 'utf8'); }
  catch (error) { if (error.code === 'ENOENT') return; throw error; }
  await new Promise((resolve, reject) => {
    const socket = net.connect(9444, '127.0.0.1');
    let response = '';
    socket.setTimeout(10000, () => socket.destroy(new Error('Pano kapatılamadı. Bilgisayarı yeniden başlatıp tekrar deneyin.')));
    socket.on('connect', () => socket.write(`${token}\n`));
    socket.on('data', chunk => { response += chunk; });
    socket.on('end', () => response === 'stopped' ? resolve() : reject(new Error('Başlatıcı kimliği doğrulanamadı.')));
    socket.on('error', error => error.code === 'ECONNREFUSED' ? resolve() : reject(error));
  });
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
  const token = randomBytes(32).toString('hex');
  let shutdown;
  const lock = net.createServer(socket => {
    let input = '';
    socket.setTimeout(2000, () => socket.destroy());
    socket.on('error', () => {});
    socket.on('data', chunk => {
      input += chunk;
      if (input.length > 65) return socket.destroy();
      if (input.endsWith('\n')) {
        if (input !== `${token}\n` || !shutdown) return socket.destroy();
        socket.removeAllListeners('data');
        shutdown().then(() => socket.end('stopped')).catch(() => socket.destroy());
      }
    });
  });
  const acquired = await new Promise((resolve, reject) => {
    lock.once('error', error => error.code === 'EADDRINUSE' ? resolve(false) : reject(error));
    lock.listen(9444, '127.0.0.1', () => resolve(true));
  });
  if (!acquired) return;
  await fs.writeFile(path.join(directory, 'control.token'), token, { mode: 0o600 });
  let service, browser, timer, browserTimer, stopping = false;
  const logPath = path.join(directory, 'baslangic.log');
  try { if ((await fs.stat(logPath)).size > 5 * 1024 * 1024) await fs.rename(logPath, `${logPath}.onceki`); } catch (error) { if (error.code !== 'ENOENT') throw error; }
  const log = createWriteStream(logPath, { flags: 'a', mode: 0o600 });
  const launchService = () => {
    service = spawn(process.execPath, [path.join(root, 'server.mjs')], { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
    service.stdout.pipe(log, { end: false }); service.stderr.pipe(log, { end: false });
    service.on('exit', () => { if (!stopping) timer = setTimeout(launchService, 3000); });
  };
  launchService();
  const launchBrowser = async () => {
    const command = await findBrowser();
    let cert;
    for (let attempts = 0; attempts < 60 && !stopping; attempts++) {
      try {
        cert = JSON.parse(await fs.readFile(path.join(directory, 'tls.json'), 'utf8')).cert;
        if (await probe(cert)) break;
        cert = null;
      } catch { cert = null; }
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    if (stopping) return;
    if (!cert) throw new Error('Pano sunucusu başlatılamadı; baslangic.log dosyasını kontrol edin.');
    browser = spawn(command, browserArguments(directory, cert), { stdio: 'ignore', windowsHide: false });
    browser.on('error', error => log.write(`${error.message}\n`));
    browser.on('exit', code => { if (code && !stopping) browserTimer = setTimeout(() => launchBrowser().catch(error => log.write(`${error.message}\n`)), 5000); });
  };
  shutdown = async () => {
    if (stopping) return;
    stopping = true;
    clearTimeout(timer); clearTimeout(browserTimer);
    const jobs = [service, browser].filter(child => child && child.exitCode === null && child.signalCode === null);
    await Promise.all(jobs.map(child => new Promise(resolve => {
      child.once('exit', resolve);
      const deadline = setTimeout(() => { child.kill('SIGKILL'); resolve(); }, 5000);
      child.once('exit', () => clearTimeout(deadline));
      if (process.platform === 'win32' && child === browser) spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true });
      else child.kill('SIGTERM');
    })));
    await fs.rm(path.join(directory, 'control.token'), { force: true });
    log.end(); lock.close();
  };
  launchBrowser().catch(error => log.write(`${error.message}\n`));
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => shutdown().then(() => process.exit(0)));
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = path.dirname(fileURLToPath(import.meta.url));
  const run = async () => {
    if (process.argv.includes('--stop')) return stopLauncher();
    if (process.argv.includes('--register')) await registerStartup(root);
    return process.argv.includes('--install') ? install(root) : start(root);
  };
  run().catch(error => { console.error(error.message); process.exit(1); });
}
