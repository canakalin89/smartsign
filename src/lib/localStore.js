import { reportError, reportWarning } from './logger.js';

const DB_NAME = 'pano_db';
const DB_VERSION = 1;
const STORE_NAME = 'entities';
const STORAGE_PREFIX = 'pikselpano_entity_';

let dbPromise = null;
const memoryCache = new Map();

function getKey(entityName) {
  return `pano_${entityName.toLowerCase()}`;
}

function getStorageKey(entityName) {
  return `${STORAGE_PREFIX}${entityName}`;
}

function openDB() {
  if (dbPromise) return dbPromise;
  if (typeof indexedDB === 'undefined') {
    dbPromise = Promise.resolve(null);
    return dbPromise;
  }

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => {
      dbPromise = null;
      reject(request.error);
    };
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
  });

  return dbPromise;
}

function readLocal(entityName) {
  if (memoryCache.has(entityName)) return memoryCache.get(entityName);

  try {
    const raw = localStorage.getItem(getStorageKey(entityName));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const records = Array.isArray(parsed) ? parsed : [];
    memoryCache.set(entityName, records);
    return records;
  } catch (err) {
    reportWarning('[localStore] localStorage okuma hatası', { entityName, error: err });
    return null;
  }
}

function writeLocal(entityName, records) {
  memoryCache.set(entityName, records);
  try {
    localStorage.setItem(getStorageKey(entityName), JSON.stringify(records));
    return true;
  } catch (err) {
    // Büyük slayt/görsel verileri localStorage kotasını aşabilir; IndexedDB yedek olarak devam eder.
    // Eski bir localStorage kopyasını bırakmak sonraki açılışta güncel IndexedDB
    // verisinin önüne geçer. Kaldırarak yeniden açılışta IndexedDB'ye düşmesini sağla.
    try {
      localStorage.removeItem(getStorageKey(entityName));
    } catch {
      // Depolama tamamen kullanılamıyorsa bellek + IndexedDB akışı devam eder.
    }
    reportWarning('[localStore] localStorage yazımı atlandı', { entityName, error: err });
    return false;
  }
}

async function loadIndexed(entityName) {
  return new Promise((resolve, reject) => {
    openDB()
      .then((db) => {
        if (!db) {
          resolve([]);
          return;
        }
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const request = store.get(getKey(entityName));
        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => reject(request.error);
      })
      .catch(reject);
  });
}

async function load(entityName) {
  const localRecords = readLocal(entityName);
  if (localRecords) {
    return localRecords;
  }

  try {
    const records = await loadIndexed(entityName);
    writeLocal(entityName, records);
    return records;
  } catch (err) {
    reportError('[localStore] kayıtlar yüklenemedi', { entityName, error: err });
    return [];
  }
}

async function saveIndexed(entityName, records) {
  const db = await openDB();
  if (!db) return;
  await new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const request = store.put(records, getKey(entityName));
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

async function save(entityName, records) {
  const savedLocal = writeLocal(entityName, records);
  try {
    await saveIndexed(entityName, records);
  } catch (err) {
    reportError('[localStore] kayıtlar kaydedilemedi', { entityName, error: err });
    if (!savedLocal) throw err;
  }
}

function generateId() {
  try {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }
  } catch {
    // ignore
  }
  return `${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
}

function sortRecords(records, sortField) {
  if (!sortField) return records;
  const desc = sortField.startsWith('-');
  const field = desc ? sortField.slice(1) : sortField;
  return [...records].sort((a, b) => {
    const va = a[field];
    const vb = b[field];
    if (va === vb) return 0;
    if (va === undefined || va === null) return desc ? -1 : 1;
    if (vb === undefined || vb === null) return desc ? 1 : -1;
    if (typeof va === 'string' && typeof vb === 'string') {
      return desc ? vb.localeCompare(va) : va.localeCompare(vb);
    }
    return desc ? (vb > va ? 1 : -1) : (va > vb ? 1 : -1);
  });
}

function paginate(records, limit, skip) {
  const start = skip || 0;
  const end = limit ? start + limit : records.length;
  return records.slice(start, end);
}

export function createLocalEntity(entityName) {
  return {
    listSync: (sortField, limit, skip) => {
      const records = sortRecords(readLocal(entityName) || [], sortField);
      return paginate(records, limit, skip);
    },

    list: async (sortField, limit, skip) => {
      const records = sortRecords(await load(entityName), sortField);
      return paginate(records, limit, skip);
    },

    filter: async (filterObj, sortField, limit, skip) => {
      const records = sortRecords(await load(entityName), sortField);
      return paginate(records, limit, skip);
    },

    create: async (data) => {
      const records = await load(entityName);
      const now = new Date().toISOString();
      const newRecord = { ...data, id: generateId(), created_date: now, updated_date: now };
      records.push(newRecord);
      await save(entityName, records);
      return newRecord;
    },

    update: async (id, data) => {
      const records = await load(entityName);
      const idx = records.findIndex(r => r.id === id);
      if (idx === -1) throw new Error('Record not found');
      records[idx] = { ...records[idx], ...data, updated_date: new Date().toISOString() };
      await save(entityName, records);
      return records[idx];
    },

    delete: async (id) => {
      const records = await load(entityName);
      const filtered = records.filter(r => r.id !== id);
      await save(entityName, filtered);
      return { success: true };
    },

    bulkDelete: async (ids) => {
      if (!Array.isArray(ids) || ids.length === 0) return { deleted: 0 };
      const set = new Set(ids);
      const records = await load(entityName);
      const filtered = records.filter(r => !set.has(r.id));
      await save(entityName, filtered);
      return { deleted: records.length - filtered.length };
    },

    deleteAll: async () => {
      await save(entityName, []);
      return { deleted: true };
    },

    bulkCreate: async (recordsToCreate) => {
      const existing = await load(entityName);
      const now = new Date().toISOString();
      const newRecords = recordsToCreate.map(r => ({
        ...r,
        id: generateId(),
        created_date: now,
        updated_date: now,
      }));
      await save(entityName, [...existing, ...newRecords]);
      return { created: newRecords.length };
    },

    // Yedek geri yükleme gibi tam veri değişimlerinde önce silip sonra eklemek
    // veri kaybı riski oluşturur. Tüm kayıtları tek yazımda değiştir ve yedekteki
    // kimlikleri koru; özel modül widget anahtarları bu kimliklere bağlıdır.
    replaceAll: async (recordsToReplace) => {
      if (!Array.isArray(recordsToReplace)) {
        throw new TypeError('Records must be an array');
      }
      const now = new Date().toISOString();
      const seenIds = new Set();
      const normalizedRecords = recordsToReplace.map(record => {
        const source = record && typeof record === 'object' ? record : {};
        let id = typeof source.id === 'string' && source.id.trim() ? source.id : generateId();
        while (seenIds.has(id)) id = generateId();
        seenIds.add(id);
        return {
          ...source,
          id,
          created_date: source.created_date || now,
          updated_date: source.updated_date || now,
        };
      });
      await save(entityName, normalizedRecords);
      return { replaced: normalizedRecords.length };
    },
  };
}
