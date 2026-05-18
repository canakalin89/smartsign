import { panoApi } from './localClient';
import { reportError } from '@/lib/logger';

// Merkezi entity erişimi. Tüm sayfalar bu modül üzerinden çalışır; ileride backend
// değişikliği veya wrapper eklenmesi gerekirse yalnızca burası güncellenir.
const ent = panoApi.entities;

export const Entities = {
  SchoolSettings: ent.SchoolSettings,
  Announcement: ent.Announcement,
  DutyStaff: ent.DutyStaff,
  Slide: ent.Slide,
  SchoolBirthday: ent.SchoolBirthday,
  CustomModule: ent.CustomModule,
  YouTube: ent.YouTube,
};

// Sunucuyu büyük tek istekle yormamak için bulkCreate'i parçalara böl
const DEFAULT_CHUNK_SIZE = 100;

/**
 * @param {any} entity
 * @param {any[]} records
 * @param {{chunkSize?: number, onProgress?: (progress: {done: number, total: number}) => void}} [options]
 * @returns {Promise<{created: number, failedChunks: number}>}
 */
export async function chunkedBulkCreate(entity, records, { chunkSize = DEFAULT_CHUNK_SIZE, onProgress } = {}) {
  if (!entity || typeof entity.bulkCreate !== 'function') {
    throw new Error('Entity does not support bulkCreate');
  }
  if (!Array.isArray(records) || records.length === 0) return { created: 0, failedChunks: 0 };

  let created = 0;
  let failedChunks = 0;
  for (let i = 0; i < records.length; i += chunkSize) {
    const chunk = records.slice(i, i + chunkSize);
    try {
      await entity.bulkCreate(chunk);
      created += chunk.length;
    } catch (err) {
      reportError('[entities] toplu kayıt parçası eklenemedi', err);
      failedChunks += 1;
      // Hata anında devam et — kısmi başarı kullanıcı için tamamen kaybetmekten iyi
    }
    if (typeof onProgress === 'function') {
      onProgress({ done: Math.min(i + chunkSize, records.length), total: records.length });
    }
  }
  return { created, failedChunks };
}

// Sayfalı tüm kayıtları getirme — birden çok yerde tekrarlanıyordu
/**
 * @param {any} entity
 * @param {{pageSize?: number, sort?: string}} [options]
 * @returns {Promise<any[]>}
 */
export async function fetchAllPaged(entity, { pageSize = 100, sort } = {}) {
  if (!entity || typeof entity.list !== 'function') return [];
  const all = [];
  let skip = 0;
  while (true) {
    const page = await entity.list(sort, pageSize, skip);
    if (!Array.isArray(page) || page.length === 0) break;
    all.push(...page);
    if (page.length < pageSize) break;
    skip += pageSize;
  }
  return all;
}
