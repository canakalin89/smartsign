import { BACKUP_ENTITY_MAP, createBackupPayload } from './backup.js';
import { LAYOUT_STORAGE_KEY, TEMPLATE_STORAGE_KEY } from './panoLayoutStorage.js';

export const IS_LAN = typeof document !== 'undefined' && document.querySelector('meta[name="pikselpano-mode"]')?.content === 'lan';
let snapshot = { entities: {}, versions: {}, layout: { layout: null, templateId: null } };
let role = null;
let activeWrites = 0;
const listeners = new Set();
export const getLanRole = () => role;
export const getLanLayout = () => snapshot.layout;
export const subscribeLan = listener => { listeners.add(listener); return () => listeners.delete(listener); };

export async function lanRequest(endpoint, body, revision) {
  const response = await fetch(`/api/lan/${endpoint}`, {
    method: body === undefined ? 'GET' : 'POST', credentials: 'same-origin', cache: 'no-store',
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json', ...(revision === undefined ? {} : { 'If-Match': String(revision) }) },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(60000),
  });
  const result = await response.json();
  if (!response.ok) throw Object.assign(new Error(result.message || 'Pano bağlantısı kurulamadı'), { status: response.status });
  return result;
}
export async function loadLanSession() {
  const status = await lanRequest('status');
  role = status.role;
  if (role) await refreshLanSnapshot();
  return status;
}
export async function refreshLanSnapshot() {
  const incoming = await lanRequest('snapshot');
  applySnapshot(incoming);
  return incoming;
}
function applySnapshot(incoming) {
  const changed = Object.keys(incoming.versions).filter(key => incoming.versions[key] !== snapshot.versions[key]);
  snapshot = incoming;
  for (const listener of listeners) listener(changed);
}
export async function saveLanLayout(value) {
  activeWrites++;
  try {
    const doc = await lanRequest('layout', { value }, snapshot.versions.layout);
    snapshot = { ...snapshot, layout: doc.value, versions: { ...snapshot.versions, layout: doc.revision } };
  } finally { activeWrites--; }
}
export async function buildLanBackup() {
  // İçerik ve yerleşim aynı sunucu anlık görüntüsünden alınır.
  const current = await lanRequest('snapshot');
  const local = {};
  if (current.layout.layout !== null) local[LAYOUT_STORAGE_KEY] = JSON.stringify(current.layout.layout);
  if (current.layout.templateId) local[TEMPLATE_STORAGE_KEY] = current.layout.templateId;
  return createBackupPayload({ entities: Object.fromEntries(Object.entries(BACKUP_ENTITY_MAP).map(([name, key]) => [key, current.entities[name]])), local });
}
export async function restoreLanBackup(payload) {
  activeWrites++;
  try { applySnapshot(await lanRequest('restore', { backup: payload, versions: snapshot.versions })); }
  finally { activeWrites--; }
}
export function connectLanEvents(onError, onRemoteEdit, liveDisplay = false, onSessionChanged = () => {}) {
  const stream = new EventSource('/api/lan/events');
  let refreshing = false, pending = false, closed = false, timer;
  const check = async () => {
    if (closed) return;
    if (refreshing || activeWrites) { pending = true; timer = setTimeout(check, 100); return; }
    pending = false;
    refreshing = true;
    try {
      const incoming = await lanRequest('snapshot');
      const differs = Object.keys(incoming.versions).some(key => incoming.versions[key] !== snapshot.versions[key]);
      if (activeWrites) pending = true;
      else if (differs && role === 'admin' && !liveDisplay) onRemoteEdit();
      else if (differs) applySnapshot(incoming);
      onError('');
    } catch { onError('Pano bilgisayarına bağlantı kesildi. Kayıtlı görüntü korunuyor; yeniden bağlanılıyor.'); }
    finally { refreshing = false; if (pending) timer = setTimeout(check, 100); }
  };
  stream.onmessage = () => { pending = true; clearTimeout(timer); timer = setTimeout(check, 50); };
  stream.onerror = async () => {
    onError('Pano bilgisayarına bağlantı kesildi. Yeniden bağlanılıyor.');
    try {
      const status = await lanRequest('status');
      if (!closed && status.role !== role) {
        role = status.role;
        if (role) await refreshLanSnapshot();
        onSessionChanged(status);
      }
    } catch { /* EventSource sunucu döndüğünde yeniden bağlanır. */ }
  };
  return () => { closed = true; clearTimeout(timer); stream.close(); };
}
function page(name, sortField, limit, skip = 0) {
  let rows = [...(snapshot.entities[name] || [])];
  if (sortField) {
    const descending = sortField.startsWith('-');
    const field = descending ? sortField.slice(1) : sortField;
    rows.sort((a, b) => {
      const x = a[field], y = b[field];
      const comparison = x === y ? 0 : x == null ? -1 : y == null ? 1 : typeof x === 'string' && typeof y === 'string' ? x.localeCompare(y) : x > y ? 1 : -1;
      return descending ? -comparison : comparison;
    });
  }
  return rows.slice(skip, limit ? skip + limit : undefined);
}
export function createLanEntity(name) {
  let queue = Promise.resolve();
  const mutate = async (action, payload) => {
    const pending = queue.then(async () => {
      activeWrites++;
      try {
        const doc = await lanRequest(name, { action, payload }, snapshot.versions[name]);
        snapshot = { ...snapshot, entities: { ...snapshot.entities, [name]: doc.value }, versions: { ...snapshot.versions, [name]: doc.revision } };
        return doc.result;
      } finally { activeWrites--; }
    });
    queue = pending.catch(() => {});
    return pending;
  };
  return {
    listSync: (...args) => page(name, ...args),
    list: async (...args) => page(name, ...args),
    filter: async (_filter, ...args) => page(name, ...args),
    create: data => mutate('create', data), update: (id, data) => mutate('update', { id, data }),
    delete: id => mutate('delete', id), bulkDelete: ids => mutate('bulkDelete', ids),
    deleteAll: () => mutate('deleteAll'), bulkCreate: rows => mutate('bulkCreate', rows), replaceAll: rows => mutate('replaceAll', rows),
  };
}
