import * as XLSX from 'xlsx';

// Excel içe aktarma yardımcıları — doğum günü ve nöbet yüklemeleri ortak kullanır.

// Excel'de tarih yazılan hücreler gerçek tarih tipine dönüşür; cellDates olmadan
// seri numara (ör. 40252) olarak okunur ve satır sessizce atlanır.
async function readFirstSheet(file) {
  const data = await file.arrayBuffer();
  const workbook = XLSX.read(data, { type: 'array', cellDates: true });
  return workbook.Sheets[workbook.SheetNames[0]] || null;
}

export async function readFirstSheetRows(file) {
  const sheet = await readFirstSheet(file);
  if (!sheet) return [];
  return XLSX.utils.sheet_to_json(sheet);
}

// Sayfayı satır dizisi (AOA) olarak döndürür — tablo olmayan düzenler için gerekir.
export async function readSheetMatrix(file) {
  const sheet = await readFirstSheet(file);
  if (!sheet) return [];
  return XLSX.utils.sheet_to_json(sheet, {
    header: 1,
    cellDates: true,
    blankrows: false,
    defval: null,
  });
}

// Başlıklardaki boşluk/büyük-küçük harf farkları eşleşmeyi bozmasın.
// Türkçe'de "I/ı" ve "İ/i" ayrımı için toLocaleLowerCase('tr') gerekir.
// Önceden indirilen örneklerde Türkçe harfler soru işaretine dönüşmüştü.
const LEGACY_HEADERS = new Map([
  ['ad? soyad?', 'adı soyadı'],
  ['do?um tarihi', 'doğum tarihi'],
  ['g?n', 'gün'],
  ['n?bet yeri', 'nöbet yeri'],
  ['??retmen ad?', 'öğretmen adı'],
]);

function normalizeHeader(header) {
  const normalized = String(header).replace(/\s+/g, ' ').trim().toLocaleLowerCase('tr');
  return LEGACY_HEADERS.get(normalized) ?? normalized;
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

// e-Okul "Fotoğraflı Kimlikli Öğrenci Listesi" gibi raporlar tablo değil, her kayıt
// için alt alta "etiket : değer" bloğu üretir. Etiketler noktalarla doldurulur:
// "Adı Soyadı...............:" → "adı soyadı"
export function normalizeLabel(text) {
  return String(text)
    .replace(/[.:\s]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLocaleLowerCase('tr');
}

// Etiket hücresinin sağındaki ilk dolu hücre o alanın değeridir. Sütun indeksi
// sabitlenmez; farklı okulların çıktısında kolonlar kaysa da çalışır.
function valueRightOf(row, labelIndex) {
  for (let i = labelIndex + 1; i < row.length; i += 1) {
    const cell = row[i];
    if (cell !== null && cell !== undefined && String(cell).trim() !== '') return cell;
  }
  return null;
}

// fields: { alanAdı: [etiket takma adları] }
// Dolu bir alan tekrar geldiğinde mevcut kayıt kapatılır; alan sırasından bağımsızdır.
export function parseLabelValueBlocks(matrix, fields) {
  const lookup = new Map();
  for (const [field, aliases] of Object.entries(fields)) {
    for (const alias of aliases) lookup.set(normalizeLabel(alias), field);
  }

  const records = [];
  let current = {};
  const flush = () => {
    if (Object.keys(current).length > 0) records.push(current);
    current = {};
  };

  for (const row of matrix) {
    if (!Array.isArray(row)) continue;
    for (let i = 0; i < row.length; i += 1) {
      const cell = row[i];
      if (typeof cell !== 'string' || cell.trim() === '') continue;
      const field = lookup.get(normalizeLabel(cell));
      if (!field) continue;
      if (current[field] !== undefined) flush();
      current[field] = valueRightOf(row, i);
      break;
    }
  }
  flush();

  return records;
}
