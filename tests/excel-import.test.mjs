import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import XLSX from 'xlsx';
import {
  readFirstSheetRows, normalizeRow, hasAnyColumn, pickColumn, pickRawColumn, parseExcelDate,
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
    const workbook = XLSX.readFile(fileURLToPath(new URL(`../public/${template.file}`, import.meta.url)));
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
}

test('başlık eşleştirmesi boşluk ve Türkçe harf farkını tolere eder, ilgisiz başlığı kabul etmez', () => {
  const row = normalizeRow({ '  ADI   SOYADI ': 'Ayşe', ' DOĞUM TARİHİ ': '12.03.2010', 'Do?um Yeri': 'Ankara' });
  assert.equal(pickColumn(row, ['Adı Soyadı']), 'Ayşe');
  assert.ok(hasAnyColumn([row], ['Doğum Tarihi']));
  assert.equal(hasAnyColumn([normalizeRow({ 'Do?um Yeri': 'Ankara' })], ['Doğum Tarihi']), false);
});
