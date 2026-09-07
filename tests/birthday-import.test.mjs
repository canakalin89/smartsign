import test from 'node:test';
import assert from 'node:assert/strict';
import { prepareBirthdayImport } from '../src/lib/birthdayImport.js';

test('yeni sınıf listesi mevcut öğrencileri silmeden eklenir', () => {
  const existing = [
    { id: '10-a', name: 'Ayşe Yılmaz', birth_date: '2010-03-12', role: 'student' },
    { id: 'ogretmen', name: 'Can Akalın', birth_date: '1989-01-01', role: 'teacher' },
  ];
  const incoming = [
    { name: 'Mehmet Kaya', birth_date: '2009-08-24', role: 'student' },
  ];

  const result = prepareBirthdayImport(existing, incoming);

  assert.deepEqual(result.recordsToCreate, incoming);
  assert.equal(result.duplicateCount, 0);
  assert.equal(existing.length, 2);
});

test('aynı öğrenci büyük küçük harf ve boşluk farkıyla yeniden eklenmez', () => {
  const existing = [
    { name: 'İpek  Şahin', birth_date: '2010-05-19', role: 'student' },
  ];
  const incoming = [
    { name: ' iPEK şAHİN ', birth_date: '2010-05-19', role: 'student' },
  ];

  const result = prepareBirthdayImport(existing, incoming);

  assert.deepEqual(result.recordsToCreate, []);
  assert.equal(result.duplicateCount, 1);
});

test('aynı dosyanın kendi içindeki mükerrer kayıtlar da atlanır', () => {
  const incoming = [
    { name: 'Ece Demir', birth_date: '2009-11-10', role: 'student' },
    { name: 'Ece Demir', birth_date: '2009-11-10', role: 'student' },
  ];

  const result = prepareBirthdayImport([], incoming);

  assert.deepEqual(result.recordsToCreate, [incoming[0]]);
  assert.equal(result.duplicateCount, 1);
});

test('aynı ad ve tarihteki öğretmen öğrenci içe aktarımını engellemez', () => {
  const existing = [
    { name: 'Deniz Aydın', birth_date: '2009-04-23', role: 'teacher' },
  ];
  const incoming = [
    { name: 'Deniz Aydın', birth_date: '2009-04-23', role: 'student' },
  ];

  const result = prepareBirthdayImport(existing, incoming);

  assert.deepEqual(result.recordsToCreate, incoming);
  assert.equal(result.duplicateCount, 0);
});
