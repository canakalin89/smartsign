import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import https from 'node:https';
import { isIP } from 'node:net';
import { X509Certificate } from 'node:crypto';
import { generate } from 'selfsigned';
import { LanStore, ENTITY_NAMES } from './store.mjs';
import weather from '../api/hava-durumu.js';
import location from '../api/hava-konum.js';
import news from '../api/trt-egitim-news.js';
import { isValidLayout } from '../src/lib/widgetPlacement.js';

export const DEFAULT_PORT = 9443;
export function dataDirectory() {
  return process.env.PIKSELPANO_LAN_DATA_DIR || path.join(process.platform === 'win32' ? process.env.LOCALAPPDATA || os.homedir() : process.env.XDG_DATA_HOME || path.join(os.homedir(), '.local', 'share'), 'PikselPano', 'OkulAgi');
}
export function localAddresses() {
  return [...new Set(['127.0.0.1', '::1', ...Object.values(os.networkInterfaces()).flat().filter(item => item && !item.internal).map(item => item.address.split('%')[0])])];
}
export async function loadTls(directory) {
  const filename = path.join(directory, 'tls.json');
  let existing;
  try { existing = JSON.parse(await fs.readFile(filename, 'utf8')); } catch (error) { if (error.code !== 'ENOENT') throw error; }
  const ips = localAddresses();
  if (existing) {
    const cert = new X509Certificate(existing.cert);
    if (Date.parse(cert.validTo) > Date.now() + 30 * 86400000 && ips.every(ip => cert.checkIP(ip))) return existing;
  }
  const notAfterDate = new Date();
  notAfterDate.setFullYear(notAfterDate.getFullYear() + 5);
  const pems = await generate([{ name: 'commonName', value: 'localhost' }], {
    algorithm: 'sha256', keyType: 'ec', curve: 'P-256', notAfterDate,
    ...(existing ? { keyPair: { privateKey: existing.key, publicKey: new X509Certificate(existing.cert).publicKey.export({ type: 'spki', format: 'pem' }) } } : {}),
    extensions: [
      { name: 'basicConstraints', cA: false, critical: true },
      { name: 'keyUsage', digitalSignature: true, critical: true },
      { name: 'extKeyUsage', serverAuth: true },
      { name: 'subjectAltName', altNames: [{ type: 2, value: 'localhost' }, ...ips.map(ip => ({ type: 7, ip }))] },
    ],
  });
  const tls = { key: pems.private, cert: pems.cert };
  await fs.writeFile(`${filename}.tmp`, JSON.stringify(tls), { mode: 0o600, flush: true });
  await fs.rename(`${filename}.tmp`, filename);
  return tls;
}
const COOKIE = '__Host-pikselpano';
const MIME = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', '.woff2': 'font/woff2' };
const error = (message, status) => Object.assign(new Error(message), { status });
const isLocal = request => ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(request.socket.remoteAddress);
function cookieToken(request) { return (request.headers.cookie || '').split(';').map(s => s.trim()).find(s => s.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1); }
function setCookie(response, session) { response.setHeader('Set-Cookie', `${COOKIE}=${session.token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${session.lifetime}`); }
export function isLanAddress(address = '') {
  const ip = address.replace(/^::ffff:/, '').toLowerCase();
  if (!isIP(ip)) return false;
  return ip === '::1' || ip.startsWith('fc') || ip.startsWith('fd') || ip.startsWith('fe80:')
    || /^(127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip);
}
async function jsonBody(request, maximum = 512 * 1024 * 1024) {
  if (!request.headers['content-type']?.startsWith('application/json')) throw error('JSON içeriği gerekli', 415);
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > maximum) throw error('İstek boyutu sınırı aşıldı', 413);
    chunks.push(chunk);
  }
  let body;
  try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { throw error('Geçersiz JSON', 400); }
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw error('JSON nesnesi gerekli', 400);
  return body;
}
export async function createLanServer({ directory = dataDirectory(), webDirectory = path.resolve('dist'), tls, port = DEFAULT_PORT } = {}) {
  await fs.mkdir(directory, { recursive: true, mode: 0o700 });
  tls ||= await loadTls(directory);
  const store = new LanStore(path.join(directory, 'pano.sqlite'));
  const clients = new Set();
  const attempts = new Map();
  const notify = () => { for (const client of clients) client.write('data: changed\n\n'); };
  const server = https.createServer(tls, async (request, response) => {
    const send = (data, status = 200) => { response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); response.end(JSON.stringify(data)); };
    try {
      if (!isLanAddress(request.socket.remoteAddress)) throw error('Yalnızca yerel okul ağından bağlanılabilir', 403);
      const host = request.headers.host || '';
      const url = new URL(request.url, `https://${host}`);
      const hostname = url.hostname.replace(/^\[|\]$/g, '');
      if (!['localhost', ...localAddresses()].includes(hostname)) throw error('Geçersiz pano adresi', 403);
      response.setHeader('X-Content-Type-Options', 'nosniff');
      response.setHeader('X-Frame-Options', 'SAMEORIGIN');
      response.setHeader('Referrer-Policy', 'same-origin');
      response.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
      response.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self' 'unsafe-inline' https://www.youtube.com https://www.youtube-nocookie.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; font-src 'self' data:; connect-src 'self' https://www.youtube.com https://www.youtube-nocookie.com; media-src 'self' data: blob: https:; frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com; object-src 'none'; base-uri 'self'; frame-ancestors 'self'; form-action 'self'");
      if (!['GET', 'HEAD'].includes(request.method) && request.headers.origin !== url.origin) throw error('Başka bir siteden değişiklik yapılamaz', 403);
      const token = cookieToken(request);
      let session = store.session(token);
      if (url.pathname === '/api/lan/status' && request.method === 'GET') {
        if (!session && store.configured && isLocal(request)) {
          setCookie(response, store.newSession('viewer'));
          session = { role: 'viewer' };
        }
        send({ configured: store.configured, local: isLocal(request), role: session?.role || null, addresses: localAddresses().filter(ip => ip !== '::1').map(ip => `https://${ip.includes(':') ? `[${ip}]` : ip}:${server.address()?.port || port}/settings`), fingerprint: new X509Certificate(tls.cert).fingerprint256 });
        return;
      }
      if (['/api/lan/setup', '/api/lan/login'].includes(url.pathname) && request.method === 'POST') {
        const ip = request.socket.remoteAddress;
        const recent = attempts.get(ip) || { count: 0, until: Date.now() + 60000 };
        if (recent.until < Date.now()) { recent.count = 0; recent.until = Date.now() + 60000; }
        if (++recent.count > 10) throw error('Çok fazla deneme. Bir dakika bekleyin.', 429);
        if (attempts.size > 512) attempts.clear();
        attempts.set(ip, recent);
        const { password } = await jsonBody(request, 4096);
        if (url.pathname.endsWith('/setup')) {
          if (!isLocal(request) || store.configured) throw error('İlk kurulum yalnızca pano bilgisayarında yapılabilir', 403);
          store.setPassword(password);
        } else if (!store.checkPassword(password)) throw error('Yönetim şifresi yanlış', 401);
        setCookie(response, store.newSession('admin'));
        send({ ok: true });
        return;
      }
      if (url.pathname.startsWith('/api/lan/')) {
        if (!session) throw error('Yönetim paneline giriş yapın', 401);
        if (request.method !== 'GET' && session.role !== 'admin') throw error('Düzenleme için yönetim şifresi gerekli', 403);
        if (url.pathname === '/api/lan/logout' && request.method === 'POST') {
          store.logout(token); setCookie(response, { token: '', lifetime: 0 }); send({ ok: true }); return;
        }
        if (url.pathname === '/api/lan/snapshot' && request.method === 'GET') { send(store.snapshot()); return; }
        if (url.pathname === '/api/lan/health' && request.method === 'GET') {
          store.db.prepare('SELECT 1').get();
          const sizes = await Promise.all(['pano.sqlite', 'pano.sqlite-wal', 'pano.sqlite-shm'].map(async file => {
            try { return (await fs.stat(path.join(directory, file))).size; } catch (e) { if (e.code === 'ENOENT') return 0; throw e; }
          }));
          send({ storageBytes: sizes.reduce((sum, size) => sum + size, 0) }); return;
        }
        if (url.pathname === '/api/lan/events' && request.method === 'GET') {
          if (clients.size >= 64) throw error('Pano bağlantı sınırına ulaştı', 429);
          response.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' });
          response.write('data: changed\n\n'); clients.add(response);
          const heartbeat = setInterval(() => {
            if (!store.session(token)) response.end(); else response.write(': heartbeat\n\n');
          }, 20000);
          response.on('close', () => { clearInterval(heartbeat); clients.delete(response); }); return;
        }
        if (url.pathname === '/api/lan/restore' && request.method === 'POST') {
          const { backup, versions } = await jsonBody(request);
          send(store.restore(backup, versions)); notify(); return;
        }
        const key = decodeURIComponent(url.pathname.split('/')[3] || '');
        if (key !== 'layout' && !ENTITY_NAMES.includes(key)) throw error('Veri bölümü bulunamadı', 404);
        if (request.method === 'GET') { send(store.read(key)); return; }
        if (request.method !== 'POST') throw error('Geçersiz istek yöntemi', 405);
        const body = await jsonBody(request);
        if (key === 'layout') {
          if (!isValidLayout(body?.value?.layout) || typeof body.value.templateId !== 'string') throw error('Geçersiz pano düzeni', 400);
          send(store.write(key, body.value, request.headers['if-match']));
        } else send(store.mutate(key, body.action, body.payload, request.headers['if-match']));
        notify(); return;
      }
      if (!['GET', 'HEAD'].includes(request.method)) throw error('Geçersiz istek yöntemi', 405);
      const upstream = { '/api/hava-durumu': weather, '/api/hava-konum': location, '/api/trt-egitim-news': news }[url.pathname];
      if (upstream && request.method === 'GET') {
        if (!session) throw error('Giriş gerekli', 401);
        const adapter = { setHeader: (...args) => response.setHeader(...args), status: code => { response.statusCode = code; return adapter; }, send: body => response.end(body) };
        await upstream(request, adapter); return;
      }
      const relative = decodeURIComponent(url.pathname).replace(/^\/+/, '');
      let filename = path.resolve(webDirectory, relative || 'index.html');
      if (!filename.startsWith(`${path.resolve(webDirectory)}${path.sep}`)) throw error('Geçersiz dosya yolu', 403);
      let contents;
      try { contents = await fs.readFile(filename); } catch (e) {
        if (e.code !== 'ENOENT' || path.extname(filename)) throw error('Dosya bulunamadı', 404);
        filename = path.join(webDirectory, 'index.html'); contents = await fs.readFile(filename);
      }
      if (path.basename(filename) === 'index.html') contents = Buffer.from(contents.toString().replace('<head>', '<head><meta name="pikselpano-mode" content="lan">'));
      response.writeHead(200, { 'Content-Type': `${MIME[path.extname(filename)] || 'application/octet-stream'}; charset=utf-8`, 'Cache-Control': 'no-cache' });
      response.end(request.method === 'HEAD' ? undefined : contents);
    } catch (e) {
      if (!response.headersSent) send({ message: e.status ? e.message : 'İşlem tamamlanamadı. Pano bilgisayarının kayıtlarını kontrol edin.' }, e.status || 500);
      else response.end();
      if (!e.status) console.error(e);
    }
  });
  server.requestTimeout = 60000;
  server.headersTimeout = 15000;
  server.on('close', () => store.close());
  return { server, store, tls, close: () => { for (const client of clients) client.end(); server.closeAllConnections(); return new Promise(resolve => server.close(resolve)); } };
}
