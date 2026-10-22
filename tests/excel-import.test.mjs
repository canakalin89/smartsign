import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import XLSX from 'xlsx';
import {
  readFirstSheetRows, readSheetMatrix, parseLabelValueBlocks, normalizeRow,
  hasAnyColumn, pickColumn, pickRawColumn, parseExcelDate,
} from '../src/lib/excelImport.js';

const templates = [
  {
    file: 'ornek-ogrenci-dogum-gunleri.xlsx',
    headers: ['Adı Soyadı', 'Doğum Tarihi'],
    legacy: ['Ad? Soyad?', 'Do?um Tarihi'],
    record: ['Ayşe Yılmaz', '12.03.2010'],
    date: '2010-03-12',
  },
  {
    file: 'ornek-ogretmen-nobet.xlsx',
    headers: ['Gün', 'Nöbet Yeri', 'Öğretmen Adı'],
    legacy: ['G?n', 'N?bet Yeri', '??retmen Ad?'],
    record: ['09.10.2026', 'Bahçe', 'Can Akalın'],
    date: '2026-10-09',
  },
];

async function importWorkbook(workbook) {
  const buffer = XLSX.write(workbook, { type: 'array', bookType: 'xlsx' });
  return (await readFirstSheetRows({ arrayBuffer: async () => buffer })).map(normalizeRow);
}

for (const template of templates) {
  const dateIndex = template.headers.length === 2 ? 1 : 0;
  function checkRecord(rows) {
    assert.equal(rows.length, 1);
    template.headers.forEach((header, index) => {
      assert.ok(hasAnyColumn(rows, [header]), header);
      assert.equal(pickColumn(rows[0], [header]), template.record[index]);
    });
    assert.equal(parseExcelDate(pickRawColumn(rows[0], [template.headers[dateIndex]])), template.date);
  }

  test(`${template.file}: indirilen örneğe bir satır eklenip yüklenebilir`, async () => {
    const workbook = XLSX.read(readFileSync(new URL(`../public/${template.file}`, import.meta.url)), { type: 'buffer' });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    assert.deepEqual(XLSX.utils.sheet_to_json(sheet, { header: 1 }), [template.headers]);
    XLSX.utils.sheet_add_aoa(sheet, [template.record], { origin: 'A2' });
    checkRecord(await importWorkbook(workbook));
  });

  test(`${template.file}: eski bozuk başlıklar da kabul edilir`, async () => {
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([template.legacy, template.record]), 'Sheet1');
    checkRecord(await importWorkbook(workbook));
  });

  test(`${template.file}: gerçek Excel tarih hücresi gün kaydırmaz`, async () => {
    const workbook = XLSX.read(readFileSync(new URL(`../public/${template.file}`, import.meta.url)), { type: 'buffer' });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const record = [...template.record];
    record[dateIndex] = template.headers.length === 2 ? 40249 : 46304;
    XLSX.utils.sheet_add_aoa(sheet, [record], { origin: 'A2' });
    const dateCell = sheet[`${String.fromCharCode(65 + dateIndex)}2`];
    dateCell.z = 'dd.mm.yyyy';
    const rows = await importWorkbook(workbook);
    assert.equal(parseExcelDate(pickRawColumn(rows[0], [template.headers[dateIndex]])), template.date);
  });
}

test('e-Okul düzenindeki gerçek Excel tarih hücresi gün kaydırmaz', async () => {
  const workbook = XLSX.utils.book_new();
  const sheet = XLSX.utils.aoa_to_sheet([
    ['Adı Soyadı:', 'Ayşe Yılmaz'],
    ['Doğum Tarihi:', 40249],
  ]);
  sheet.B2.z = 'dd.mm.yyyy';
  XLSX.utils.book_append_sheet(workbook, sheet, 'Sheet1');
  const buffer = XLSX.write(workbook, { type: 'array', bookType: 'xlsx' });
  const matrix = await readSheetMatrix({ arrayBuffer: async () => buffer });
  const [record] = parseLabelValueBlocks(matrix, { name: ['Adı Soyadı'], birthDate: ['Doğum Tarihi'] });
  assert.equal(parseExcelDate(record.birthDate), '2010-03-12');
});

test('Excel tarihleri farklı saat dilimlerinde aynı kalır', () => {
  for (const timeZone of ['Europe/Istanbul', 'UTC', 'America/New_York']) {
    const env = { ...process.env, TZ: timeZone };
    delete env.NODE_TEST_CONTEXT;
    const result = spawnSync(process.execPath, [
      '--test', '--test-name-pattern=gerçek Excel tarih hücresi', fileURLToPath(import.meta.url),
    ], { env, encoding: 'utf8' });
    assert.equal(result.status, 0, `${timeZone}\n${result.stdout}\n${result.stderr}`);
  }
});

test('başlık eşleştirmesi boşluk ve Türkçe harf farkını tolere eder, ilgisiz başlığı kabul etmez', () => {
  const row = normalizeRow({ '  ADI   SOYADI ': 'Ayşe', ' DOĞUM TARİHİ ': '12.03.2010', 'Do?um Yeri': 'Ankara' });
  assert.equal(pickColumn(row, ['Adı Soyadı']), 'Ayşe');
  assert.ok(hasAnyColumn([row], ['Doğum Tarihi']));
  assert.equal(hasAnyColumn([normalizeRow({ 'Do?um Yeri': 'Ankara' })], ['Doğum Tarihi']), false);
});
