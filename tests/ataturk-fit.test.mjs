import test from 'node:test';
import assert from 'node:assert/strict';
import { findLargestFit } from '../src/lib/fitText.js';
import { getAtaturkLayout } from '../src/lib/ataturkLayout.js';

// Gerçek tarayıcı yerine basit ölçü: metin uzunluğu * boyut^2 kutu alanını aşmasın.
const fitsFor = (chars, area) => (size) => chars * size * size * 1.12 * 0.55 <= area;

test('findLargestFit sığan en büyük boyutu bulur', () => {
  const fits = fitsFor(100, 20000);
  const best = findLargestFit({ min: 8, max: 240, fits });
  assert.equal(fits(best), true);
  assert.equal(fits(best + 1), false);
});

test('findLargestFit sınırları aşmaz ve hiçbiri sığmazsa en küçük boyutu verir', () => {
  assert.equal(findLargestFit({ min: 8, max: 30, fits: () => true }), 30);
  assert.equal(findLargestFit({ min: 8, max: 30, fits: () => false }), 8);
  assert.equal(findLargestFit({ min: 14, max: 10, fits: () => true }), 14);
});

test('findLargestFit en fazla log2 kadar ölçüm yapar (titreme/performans)', () => {
  let calls = 0;
  findLargestFit({ min: 8, max: 240, fits: (size) => { calls += 1; return size <= 97; } });
  assert.ok(calls <= 9, 'ölçüm sayısı ' + calls);
});

test('uzun söz kısa sözden büyük olamaz ve ikisi de sığar', () => {
  const area = 641 * 190;
  const short = findLargestFit({ min: 8, max: 240, fits: fitsFor(32, area) });
  const long = findLargestFit({ min: 8, max: 240, fits: fitsFor(122, area) });
  assert.ok(long < short);
  assert.equal(fitsFor(122, area)(long), true);
});

test('görsel seçimi eşikleri aynı: oran >= 1.45 veya yükseklik < 160 yataydır', () => {
  assert.equal(getAtaturkLayout({ width: 943, height: 238 }).horizontal, true);
  assert.equal(getAtaturkLayout({ width: 400, height: 150 }).horizontal, true);
  assert.equal(getAtaturkLayout({ width: 500, height: 344 }).horizontal, true);
  assert.equal(getAtaturkLayout({ width: 500, height: 345 }).horizontal, false);
  assert.equal(getAtaturkLayout({ width: 388, height: 385 }).horizontal, false);
  assert.equal(getAtaturkLayout({ width: 300, height: 600 }).horizontal, false);
});

test('fotoğraf yatayda solda %32 genişlik, dikey/karede üstte %44 yükseklik alır', () => {
  const h = getAtaturkLayout({ width: 943, height: 238 });
  assert.equal(h.photoWidth, Math.round(943 * 0.32));
  assert.equal(h.photoHeight, 238);
  assert.equal(h.panelWidth + h.photoWidth + h.divider, 943);
  const s = getAtaturkLayout({ width: 388, height: 385 });
  assert.equal(s.photoWidth, 388);
  assert.equal(s.photoHeight, Math.round(385 * 0.44));
  assert.equal(s.panelHeight + s.photoHeight + s.divider, 385);
});

test('etiket bandı normal günde görünür, bayramda ve çok küçük kutuda gizlenir', () => {
  assert.equal(getAtaturkLayout({ width: 943, height: 238 }).showLabel, true);
  assert.equal(getAtaturkLayout({ width: 388, height: 385 }).showLabel, true);
  // Bayramda widget etiketi boş verir; ayrıca bayram bayrağı da bandı kapatır.
  assert.equal(getAtaturkLayout({ width: 943, height: 238, label: '' }).showLabel, false);
  assert.equal(getAtaturkLayout({ width: 943, height: 238, isNationalDay: true }).showLabel, false);
  assert.equal(getAtaturkLayout({ width: 160, height: 100 }).showLabel, false);
  // Küçük kutuda yer sözün olsun: etiket bandı ve ilerleme çizgisi gizlenir.
  assert.equal(getAtaturkLayout({ width: 309, height: 139 }).showLabel, false);
  assert.equal(getAtaturkLayout({ width: 309, height: 139 }).showProgress, false);
});

test('bayramda ilerleme çizgisi yoktur; yazı alanı her zaman pozitif ölçülüdür', () => {
  assert.equal(getAtaturkLayout({ width: 943, height: 238, isNationalDay: true }).showProgress, false);
  for (const [w, h] of [[943, 238], [388, 385], [230, 460], [160, 100], [1200, 300], [600, 900]]) {
    const l = getAtaturkLayout({ width: w, height: h });
    assert.ok(l.panelWidth > 0 && l.panelHeight > 0, w + 'x' + h);
    assert.ok(l.maxQuoteSize >= l.minQuoteSize);
  }
});
