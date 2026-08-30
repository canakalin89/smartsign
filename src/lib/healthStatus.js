const HEALTH_PREFIX = 'pikselpano_health_';

export const HEALTH_SERVICES = Object.freeze({
  weather: 'weather_last_success_at',
  news: 'news_last_success_at',
});

export const LAST_BACKUP_AT_KEY = 'pikselpano_last_backup_at';

function getStorage(storage) {
  if (storage) return storage;
  if (typeof window === 'undefined') return null;
  return window.localStorage;
}

export function recordHealthSuccess(service, timestamp = Date.now(), storage) {
  const key = HEALTH_SERVICES[service];
  if (!key) return false;
  try {
    getStorage(storage)?.setItem(`${HEALTH_PREFIX}${key}`, String(timestamp));
    return true;
  } catch {
    return false;
  }
}

export function readHealthSuccess(service, storage) {
  const key = HEALTH_SERVICES[service];
  if (!key) return 0;
  try {
    const value = Number(getStorage(storage)?.getItem(`${HEALTH_PREFIX}${key}`) || 0);
    return Number.isFinite(value) && value > 0 ? value : 0;
  } catch {
    return 0;
  }
}

export function recordBackupCreated(timestamp = Date.now(), storage) {
  try {
    getStorage(storage)?.setItem(LAST_BACKUP_AT_KEY, String(timestamp));
    return true;
  } catch {
    return false;
  }
}

export function readLastBackupAt(storage) {
  try {
    const value = Number(getStorage(storage)?.getItem(LAST_BACKUP_AT_KEY) || 0);
    return Number.isFinite(value) && value > 0 ? value : 0;
  } catch {
    return 0;
  }
}

export function getStorageUsagePercent(usage, quota) {
  if (!Number.isFinite(usage) || !Number.isFinite(quota) || quota <= 0) return null;
  return Math.min(100, Math.max(0, (usage / quota) * 100));
}
