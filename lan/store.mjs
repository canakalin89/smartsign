import { DatabaseSync } from 'node:sqlite';
import { randomBytes, randomUUID, scryptSync, timingSafeEqual, createHash } from 'node:crypto';
import { BACKUP_ENTITY_MAP, validateBackupPayload } from '../src/lib/backup.js';
import { isValidLayout } from '../src/lib/widgetPlacement.js';

export const ENTITY_NAMES = Object.keys(BACKUP_ENTITY_MAP);
const EMPTY_LAYOUT = { layout: null, templateId: null };
export class LanStore {
  constructor(filename) {
    this.db = new DatabaseSync(filename);
    this.db.exec(`PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL;
      CREATE TABLE IF NOT EXISTS documents (key TEXT PRIMARY KEY, value TEXT NOT NULL, revision INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS auth (id INTEGER PRIMARY KEY CHECK(id=1), salt TEXT NOT NULL, hash TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS sessions (hash TEXT PRIMARY KEY, role TEXT NOT NULL, expires INTEGER NOT NULL);`);
    const insert = this.db.prepare('INSERT OR IGNORE INTO documents VALUES (?, ?, 0)');
    for (const name of ENTITY_NAMES) insert.run(name, '[]');
    insert.run('layout', JSON.stringify(EMPTY_LAYOUT));
  }
  read(key) {
    const row = this.db.prepare('SELECT value, revision FROM documents WHERE key=?').get(key);
    if (!row) throw Object.assign(new Error('Veri bölümü bulunamadı'), { status: 404 });
    return { value: JSON.parse(row.value), revision: row.revision };
  }
  write(key, value, expected) {
    const current = this.read(key);
    if (String(expected) !== String(current.revision)) {
      throw Object.assign(new Error('Pano başka bir bilgisayarda değişti. Sayfayı yenileyip tekrar deneyin.'), { status: 409 });
    }
    this.db.prepare('UPDATE documents SET value=?, revision=revision+1 WHERE key=?').run(JSON.stringify(value), key);
    return this.read(key);
  }
  mutate(name, action, payload, expected) {
    if (!ENTITY_NAMES.includes(name)) throw Object.assign(new Error('Geçersiz veri bölümü'), { status: 404 });
    const records = this.read(name).value;
    const now = new Date().toISOString();
    let result;
    let next;
    const checkRecord = record => {
      if (!record || typeof record !== 'object' || Array.isArray(record)) throw Object.assign(new Error('Geçersiz kayıt'), { status: 400 });
    };
    if (action === 'create' || action === 'bulkCreate' || action === 'replaceAll') {
      const incoming = action === 'create' ? [payload] : payload;
      if (!Array.isArray(incoming)) throw Object.assign(new Error('Kayıt listesi gerekli'), { status: 400 });
      const seen = new Set(action === 'replaceAll' ? [] : records.map(row => row.id));
      const created = incoming.map(row => {
        checkRecord(row);
        let id = action === 'replaceAll' && typeof row.id === 'string' && row.id ? row.id : randomUUID();
        if (seen.has(id)) id = randomUUID();
        seen.add(id);
        return { ...row, id, created_date: action === 'replaceAll' ? row.created_date || now : now, updated_date: now };
      });
      next = action === 'replaceAll' ? created : [...records, ...created];
      result = action === 'create' ? created[0] : { [action === 'replaceAll' ? 'replaced' : 'created']: created.length };
    } else if (action === 'update') {
      checkRecord(payload?.data);
      const index = records.findIndex(row => row.id === payload.id);
      if (index < 0) throw Object.assign(new Error('Kayıt bulunamadı'), { status: 404 });
      result = { ...records[index], ...payload.data, id: records[index].id, updated_date: now };
      next = records.map((row, i) => i === index ? result : row);
    } else if (action === 'delete' || action === 'bulkDelete' || action === 'deleteAll') {
      if (action === 'bulkDelete' && !Array.isArray(payload)) throw Object.assign(new Error('Kimlik listesi gerekli'), { status: 400 });
      const ids = new Set(action === 'deleteAll' ? records.map(row => row.id) : action === 'delete' ? [payload] : payload);
      next = records.filter(row => !ids.has(row.id));
      result = { success: true, deleted: records.length - next.length };
    } else throw Object.assign(new Error('Geçersiz işlem'), { status: 400 });
    const saved = this.write(name, next, expected);
    return { result, ...saved };
  }
  snapshot() {
    const entities = {};
    const versions = {};
    for (const name of ENTITY_NAMES) {
      const doc = this.read(name);
      entities[name] = doc.value;
      versions[name] = doc.revision;
    }
    const layout = this.read('layout');
    versions.layout = layout.revision;
    return { entities, layout: layout.value, versions };
  }
  restore(payload, versions) {
    const validation = validateBackupPayload(payload);
    if (!validation.valid) throw Object.assign(new Error(validation.errors[0]), { status: 400 });
    const layoutText = payload.local?.pano_grid_layout_v8;
    let layout;
    try { layout = layoutText ? JSON.parse(layoutText) : null; } catch { throw Object.assign(new Error('Geçersiz pano düzeni'), { status: 400 }); }
    if (layout !== null && !isValidLayout(layout)) throw Object.assign(new Error('Geçersiz pano düzeni'), { status: 400 });
    const templateId = payload.local?.pano_active_template || null;
    if (templateId !== null && typeof templateId !== 'string') throw Object.assign(new Error('Geçersiz şablon kimliği'), { status: 400 });
    this.db.exec('BEGIN IMMEDIATE');
    try {
      for (const key of [...ENTITY_NAMES, 'layout']) {
        if (versions?.[key] !== this.read(key).revision) throw Object.assign(new Error('Pano değişti. Sayfayı yenileyip yeni güvenlik yedeğiyle tekrar deneyin.'), { status: 409 });
      }
      for (const [name, key] of Object.entries(BACKUP_ENTITY_MAP)) this.mutate(name, 'replaceAll', payload.entities[key], this.read(name).revision);
      this.write('layout', { layout, templateId }, this.read('layout').revision);
      this.db.exec('COMMIT');
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    }
    return this.snapshot();
  }
  get configured() { return Boolean(this.db.prepare('SELECT id FROM auth').get()); }
  setPassword(password) {
    if (typeof password !== 'string' || password.length < 12 || password.length > 128) throw Object.assign(new Error('Yönetim şifresi 12–128 karakter olmalı'), { status: 400 });
    const salt = randomBytes(32).toString('hex');
    this.db.prepare('INSERT INTO auth VALUES (1, ?, ?)').run(salt, scryptSync(password, salt, 64).toString('hex'));
  }
  checkPassword(password) {
    if (typeof password !== 'string' || password.length > 128) return false;
    const auth = this.db.prepare('SELECT salt, hash FROM auth').get();
    return Boolean(auth && timingSafeEqual(Buffer.from(auth.hash, 'hex'), scryptSync(password, auth.salt, 64)));
  }
  session(token) {
    if (!token) return null;
    return this.db.prepare('SELECT role FROM sessions WHERE hash=? AND expires>?').get(createHash('sha256').update(token).digest('hex'), Date.now()) || null;
  }
  newSession(role) {
    this.db.prepare('DELETE FROM sessions WHERE expires<?').run(Date.now());
    this.db.exec('DELETE FROM sessions WHERE hash IN (SELECT hash FROM sessions ORDER BY expires DESC LIMIT -1 OFFSET 1000)');
    const token = randomBytes(32).toString('hex');
    const lifetime = role === 'admin' ? 12 * 3600 : 365 * 86400;
    this.db.prepare('INSERT INTO sessions VALUES (?, ?, ?)').run(createHash('sha256').update(token).digest('hex'), role, Date.now() + lifetime * 1000);
    return { token, lifetime };
  }
  logout(token) { if (token) this.db.prepare('DELETE FROM sessions WHERE hash=?').run(createHash('sha256').update(token).digest('hex')); }
  close() { this.db.close(); }
}
