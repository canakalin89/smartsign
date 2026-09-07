import test from 'node:test';
import assert from 'node:assert/strict';
import { prepareDutyImport } from '../src/lib/dutyImport.js';

test('ikinci nöbet dosyası aynı tarihteki mevcut kayıtları silmeden eklenir', () => {
  const existing = [
    { id: 'bahce', date: '2026-09-07', area: 'Bahçe', teacher_name: 'Ayşe Yılmaz' },
  ];
  const incoming = [
    { date: '2026-09-07', area: '1. Kat', teacher_name: 'Mehmet Kaya' },
  ];

  const result = prepareDutyImport(existing, incoming);

  assert.deepEqual(result.recordsToCreate, incoming);
  assert.equal(result.duplicateCount, 0);
  assert.equal(existing.length, 1);
});

test('aynı nöbet büyük küçük harf ve boşluk farkıyla yeniden eklenmez', () => {
  const existing = [
    { date: '2026-09-08', area: 'Zemin  Kat', teacher_name: 'İpek Şahin' },
  ];
  const incoming = [
    { date: '2026-09-08', area: ' zemin kat ', teacher_name: ' iPEK şAHİN ' },
  ];

  const result = prepareDutyImport(existing, incoming);

  assert.deepEqual(result.recordsToCreate, []);
  assert.equal(result.duplicateCount, 1);
});

test('dosyanın kendi içindeki mükerrer nöbetler de atlanır', () => {
  const incoming = [
    { date: '2026-09-09', area: 'Giriş', teacher_name: 'Ece Demir' },
    { date: '2026-09-09', area: 'Giriş', teacher_name: 'Ece Demir' },
  ];

  const result = prepareDutyImport([], incoming);

  assert.deepEqual(result.recordsToCreate, [incoming[0]]);
  assert.equal(result.duplicateCount, 1);
});

test('aynı öğretmenin farklı alandaki nöbeti ayrı kayıt olarak korunur', () => {
  const existing = [
    { date: '2026-09-10', area: 'Bahçe', teacher_name: 'Deniz Aydın' },
  ];
  const incoming = [
    { date: '2026-09-10', area: 'Koridor', teacher_name: 'Deniz Aydın' },
  ];

  const result = prepareDutyImport(existing, incoming);

  assert.deepEqual(result.recordsToCreate, incoming);
  assert.equal(result.duplicateCount, 0);
});
