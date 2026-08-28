import * as XLSX from 'xlsx';

// Excel içe aktarma yardımcıları — doğum günü ve nöbet yüklemeleri ortak kullanır.

// Excel'de tarih yazılan hücreler gerçek tarih tipine dönüşür; cellDates olmadan
// seri numara (ör. 40252) olarak okunur ve satır sessizce atlanır.
export async function readFirstSheetRows(file) {
  const data = await file.arrayBuffer();
  const workbook = XLSX.read(data, { type: 'array', cellDates: true });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  if (!sheet) return [];
  return XLSX.utils.sheet_to_json(sheet);
}

// Başlıklardaki boşluk/büyük-küçük harf farkları eşleşmeyi bozmasın.
// Türkçe'de "I/ı" ve "İ/i" ayrımı için toLocaleLowerCase('tr') gerekir.
function normalizeHeader(header) {
  return String(header).replace(/\s+/g, ' ').trim().toLocaleLowerCase('tr');
}

export function normalizeRow(row) {
  const normalized = {};
  for (const [key, value] of Object.entries(row)) {
    normalized[normalizeHeader(key)] = value;
  }
  return normalized;
}

// aliases: normalize edilmiş başlık adayları, ilk eşleşen kullanılır.
// Ham değer döner — tarih hücreleri Date nesnesi olduğu için metne çevrilmemeli.
export function pickRawColumn(normalizedRow, aliases) {
  for (const alias of aliases) {
    const value = normalizedRow[normalizeHeader(alias)];
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      return value;
    }
  }
  return null;
}

export function pickColumn(normalizedRow, aliases) {
  const value = pickRawColumn(normalizedRow, aliases);
  return value === null ? '' : String(value).trim();
}

// Satırlarda beklenen sütunlardan hiçbiri yoksa sorun tarih formatı değil,
// başlıklardır; hata mesajını doğru yönlendirebilmek için ayrıca kontrol edilir.
export function hasAnyColumn(normalizedRows, aliases) {
  const wanted = aliases.map(normalizeHeader);
  return normalizedRows.some(row => wanted.some(alias => alias in row));
}

function toIsoDate(year, month, day) {
  if (!Number.isFinite(day) || !Number.isFinite(month) || !Number.isFinite(year)) return null;
  if (day < 1 || day > 31 || month < 1 || month > 12 || year < 1900 || year > 2100) return null;
  // Takvimde gerçekten var mı (ör. 31.02.2008 geçersiz)
  const probe = new Date(year, month - 1, day);
  if (probe.getFullYear() !== year || probe.getMonth() !== month - 1 || probe.getDate() !== day) {
    return null;
  }
  // toISOString UTC'ye çevirip gün kaydırabilir; string birleştirme güvenli.
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

// Date nesnesi (cellDates), Excel seri numarası ve gg.aa.yyyy / gg/aa/yyyy /
// yyyy-aa-gg metinlerini kabul eder. Geçersizse null döner.
export function parseExcelDate(value) {
  if (value === undefined || value === null || value === '') return null;

  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    return toIsoDate(value.getFullYear(), value.getMonth() + 1, value.getDate());
  }

  if (typeof value === 'number') {
    const parsed = XLSX.SSF.parse_date_code(value);
    if (!parsed) return null;
    return toIsoDate(parsed.y, parsed.m, parsed.d);
  }

  const text = String(value).trim();
  if (!text) return null;

  // yyyy-aa-gg
  const isoMatch = text.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
  if (isoMatch) {
    return toIsoDate(Number(isoMatch[1]), Number(isoMatch[2]), Number(isoMatch[3]));
  }

  // gg.aa.yyyy — ayraç olarak nokta, tire veya eğik çizgi
  const trMatch = text.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
  if (trMatch) {
    return toIsoDate(Number(trMatch[3]), Number(trMatch[2]), Number(trMatch[1]));
  }

  return null;
}
