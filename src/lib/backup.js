import { LAYOUT_STORAGE_KEY, TEMPLATE_STORAGE_KEY } from './panoLayoutStorage.js';

export const BACKUP_VERSION = 2;

export const BACKUP_ENTITY_MAP = Object.freeze({
  SchoolSettings: 'school_settings',
  Announcement: 'announcements',
  DutyStaff: 'duty_staff',
  Slide: 'slides',
  SchoolBirthday: 'birthdays',
  CustomModule: 'custom_modules',
  YouTube: 'youtube',
});

export const BACKUP_LOCAL_KEYS = Object.freeze([LAYOUT_STORAGE_KEY, TEMPLATE_STORAGE_KEY]);

const ENTITY_LABELS = Object.freeze({
  school_settings: 'Okul ayarları',
  announcements: 'Duyurular',
  duty_staff: 'Nöbet kayıtları',
  slides: 'Slaytlar',
  birthdays: 'Doğum günleri',
  custom_modules: 'Özel modüller',
  youtube: 'YouTube widgetı',
});

export function validateBackupPayload(data) {
  const errors = [];
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return { valid: false, errors: ['Yedek dosyasının kök yapısı geçersiz.'] };
  }
  if (data.app && data.app !== 'pikselpano') {
    errors.push('Bu dosya PikselPano yedeği değil.');
  }
  const version = Number(data.version || 1);
  if (!Number.isInteger(version) || version < 1) errors.push('Yedek sürümü geçersiz.');
  if (version > BACKUP_VERSION) errors.push(`Bu yedek daha yeni bir sürüme ait (${version}).`);
  if (!data.entities || typeof data.entities !== 'object' || Array.isArray(data.entities)) {
    errors.push('Yedekte veri bölümü bulunamadı.');
  } else {
    for (const key of Object.values(BACKUP_ENTITY_MAP)) {
      if (!Object.prototype.hasOwnProperty.call(data.entities, key)) {
        errors.push(`${ENTITY_LABELS[key]} bölümü yedekte bulunamadı.`);
        continue;
      }
      if (!Array.isArray(data.entities[key])) {
        errors.push(`${ENTITY_LABELS[key]} bölümü liste biçiminde değil.`);
      } else if (data.entities[key].some(row => !row || typeof row !== 'object' || Array.isArray(row))) {
        errors.push(`${ENTITY_LABELS[key]} bölümünde geçersiz kayıt var.`);
      }
    }
  }
  if (data.local !== undefined && (!data.local || typeof data.local !== 'object' || Array.isArray(data.local))) {
    errors.push('Yerel pano düzeni bölümü geçersiz.');
  }
  return { valid: errors.length === 0, errors };
}

export function summarizeBackup(data, fileSize = 0) {
  const entities = data?.entities || {};
  const counts = Object.values(BACKUP_ENTITY_MAP).map(key => ({
    key,
    label: ENTITY_LABELS[key],
    count: Array.isArray(entities[key]) ? entities[key].length : 0,
  }));
  return {
    counts,
    totalRecords: counts.reduce((sum, item) => sum + item.count, 0),
    hasLayout: typeof data?.local?.[LAYOUT_STORAGE_KEY] === 'string',
    hasTemplates: typeof data?.local?.[TEMPLATE_STORAGE_KEY] === 'string',
    fileSize,
    exportedAt: data?.exported_at || null,
    version: Number(data?.version || 1),
  };
}

export function formatBackupBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(bytes >= 10 * 1024 * 1024 ? 0 : 1)} MB`;
}

export function createBackupPayload({ entities, local, exportedAt = new Date().toISOString() }) {
  return {
    version: BACKUP_VERSION,
    exported_at: exportedAt,
    app: 'pikselpano',
    entities,
    local,
  };
}
