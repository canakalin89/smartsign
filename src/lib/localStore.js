const STORAGE_PREFIX = 'pano_';

function getKey(entityName) {
  return `${STORAGE_PREFIX}${entityName.toLowerCase()}`;
}

function load(entityName) {
  try {
    const raw = localStorage.getItem(getKey(entityName));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function save(entityName, records) {
  localStorage.setItem(getKey(entityName), JSON.stringify(records));
}

function generateId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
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
    list: (sortField, limit, skip) => {
      const records = sortRecords(load(entityName), sortField);
      return Promise.resolve(paginate(records, limit, skip));
    },

    filter: (filterObj, sortField, limit, skip) => {
      // filterObj şu an kullanılmıyor — tüm kayıtları döndür
      const records = sortRecords(load(entityName), sortField);
      return Promise.resolve(paginate(records, limit, skip));
    },

    create: (data) => {
      const records = load(entityName);
      const now = new Date().toISOString();
      const newRecord = { ...data, id: generateId(), created_date: now, updated_date: now };
      records.push(newRecord);
      save(entityName, records);
      return Promise.resolve(newRecord);
    },

    update: (id, data) => {
      const records = load(entityName);
      const idx = records.findIndex(r => r.id === id);
      if (idx === -1) return Promise.reject(new Error('Record not found'));
      records[idx] = { ...records[idx], ...data, updated_date: new Date().toISOString() };
      save(entityName, records);
      return Promise.resolve(records[idx]);
    },

    delete: (id) => {
      const records = load(entityName);
      const filtered = records.filter(r => r.id !== id);
      save(entityName, filtered);
      return Promise.resolve({ success: true });
    },

    bulkCreate: (recordsToCreate) => {
      const existing = load(entityName);
      const now = new Date().toISOString();
      const newRecords = recordsToCreate.map(r => ({
        ...r,
        id: generateId(),
        created_date: now,
        updated_date: now,
      }));
      save(entityName, [...existing, ...newRecords]);
      return Promise.resolve({ created: newRecords.length });
    },
  };
}
