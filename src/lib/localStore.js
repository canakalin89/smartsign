const STORAGE_PREFIX = 'pano_';

function getKey(entityName) {
  return `${STORAGE_PREFIX}${entityName.toLowerCase()}`;
}

function load(entityName) {
  try {
    const raw = localStorage.getItem(getKey(entityName));
    const val = raw ? JSON.parse(raw) : [];
    console.log('[localStore] load', entityName, val.length, 'records');
    return Promise.resolve(val);
  } catch (err) {
    console.error('[localStore] load error', entityName, err);
    return Promise.resolve([]);
  }
}

function save(entityName, records) {
  try {
    localStorage.setItem(getKey(entityName), JSON.stringify(records));
    console.log('[localStore] save', entityName, records.length, 'records');
  } catch (err) {
    console.error('[localStore] save error', entityName, err);
    throw err;
  }
  return Promise.resolve();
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
  };
}
