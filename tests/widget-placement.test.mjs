import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { GRID_COLS, GRID_ROWS, MIN_SPLIT_SIZE, findFreeSpace, isValidLayout, layoutSignature, planWidgetPlacement } from '../src/lib/widgetPlacement.js';
import { LAYOUT_STORAGE_KEY, TEMPLATE_STORAGE_KEY, writeLayoutSnapshot } from '../src/lib/panoLayoutStorage.js';

const require = createRequire(import.meta.url);
const { compact } = require('react-grid-layout/build/utils.js');
const full = [{ i: 'slideshow', x: 0, y: 0, w: 12, h: 20 }, { i: 'announcements', x: 12, y: 0, w: 12, h: 20 }];
const clone = value => JSON.parse(JSON.stringify(value));

test('boş pano: sol üste ekler', () => {
  assert.deepEqual(planWidgetPlacement([], 'news').layout, [{ i: 'news', x: 0, y: 0, w: 4, h: 4 }]);
});

test('sağ yarı boşsa mevcut kutuya dokunmadan sağa ekler', () => {
  const layout = [full[0]];
  const before = clone(layout);
  const plan = planWidgetPlacement(layout, 'custom_demo');
  assert.deepEqual(plan.layout[0], before[0]);
  assert.deepEqual(plan.layout[1], { i: 'custom_demo', x: 12, y: 0, w: 4, h: 4 });
  assert.deepEqual(layout, before);
});

test('ilk gerçek boş dikdörtgeni seçer; kenar teması çakışma sayılmaz', () => {
  const layout = [{ i: 'a', x: 0, y: 0, w: 24, h: 3 }, { i: 'b', x: 0, y: 3, w: 20, h: 17 }];
  assert.deepEqual(findFreeSpace(layout), { x: 20, y: 3, w: 4, h: 4 });
});

test('dolu pano: taşan widget oluşturmaz, girdiyi değiştirmez', () => {
  const before = clone(full);
  assert.equal(planWidgetPlacement(full, 'news').code, 'full');
  assert.deepEqual(full, before);
});

test('parçalı boşluklar toplamda yeterli olsa bile sığmayan kutuyu eklemez', () => {
  const stripes = Array.from({ length: 6 }, (_, i) => ({ i: String(i), x: i * 4, y: 0, w: 1, h: 20 }));
  assert.equal(planWidgetPlacement(stripes, 'news').code, 'full');
});

for (const key of ['news', 'custom_demo', 'youtube_demo']) {
  test(`${key}: yerine koyma yalnızca hedef kimliğini değiştirir`, () => {
    const before = clone(full);
    const plan = planWidgetPlacement(full, key, 'replace', 'slideshow');
    assert.deepEqual(plan.layout, [{ ...full[0], i: key }, full[1]]);
    assert.deepEqual(full, before);
    assert.ok(isValidLayout(plan.layout));
  });
}

for (const mode of ['columns', 'rows']) {
  test(`${mode}: bölme hedef alanı korur ve komşuları oynatmaz`, () => {
    const before = clone(full);
    const plan = planWidgetPlacement(full, 'news', mode, 'slideshow');
    assert.ok(plan.ok);
    const first = plan.layout.find(item => item.i === 'slideshow');
    const second = plan.layout.find(item => item.i === 'news');
    assert.equal(first.w * first.h + second.w * second.h, full[0].w * full[0].h);
    assert.deepEqual(plan.layout.find(item => item.i === 'announcements'), full[1]);
    assert.ok(isValidLayout(plan.layout));
    assert.deepEqual(full, before);
  });
}

test('tek sayılı boyutta kalan hücre yeni widget’a gider', () => {
  const layout = [{ i: 'a', x: 3, y: 4, w: 9, h: 9 }];
  assert.deepEqual(planWidgetPlacement(layout, 'b', 'columns', 'a').layout,
    [{ i: 'a', x: 3, y: 4, w: 4, h: 9 }, { i: 'b', x: 7, y: 4, w: 5, h: 9 }]);
  assert.deepEqual(planWidgetPlacement(layout, 'b', 'rows', 'a').layout,
    [{ i: 'a', x: 3, y: 4, w: 9, h: 4 }, { i: 'b', x: 3, y: 8, w: 9, h: 5 }]);
});

test('küçük kutuda bölme kapalı, yerine koyma açık', () => {
  const layout = [{ i: 'a', x: 0, y: 0, w: 4, h: 4 }];
  assert.equal(planWidgetPlacement(layout, 'b', 'columns', 'a').code, 'small');
  assert.equal(planWidgetPlacement(layout, 'b', 'rows', 'a').code, 'small');
  assert.ok(planWidgetPlacement(layout, 'b', 'replace', 'a').ok);
  assert.equal(planWidgetPlacement([{ ...layout[0], w: MIN_SPLIT_SIZE.w * 2 }], 'b', 'columns', 'a').ok, true);
});

test('aynı widget iki kez, kayıp hedef veya bilinmeyen mod kabul edilmez', () => {
  assert.equal(planWidgetPlacement(full, 'slideshow').code, 'duplicate');
  assert.equal(planWidgetPlacement(full, 'news', 'replace', 'missing').code, 'target');
  assert.equal(planWidgetPlacement(full, 'news', 'unknown', 'slideshow').code, 'mode');
});

test('bozuk/eski çakışmalı yerleşim sessizce yeniden düzenlenmez', () => {
  for (const layout of [[...full, { i: 'c', x: 0, y: 16, w: 4, h: 4 }],
    [{ i: 'a', x: -1, y: 0, w: 4, h: 4 }], [{ i: 'a', x: 0, y: 19, w: 4, h: 4 }],
    [{ i: 'a', x: 0.5, y: 0, w: 4, h: 4 }]]) assert.equal(planWidgetPlacement(layout, 'b').code, 'invalid');
  assert.equal(findFreeSpace([], { w: 0, h: 4 }), null);
});

test('yerleşim motoru geçerli ekleme/bölme/değiştirme sonucunu kaydırmaz', () => {
  const plans = [planWidgetPlacement([full[0]], 'news'),
    ...['replace', 'columns', 'rows'].map(mode => planWidgetPlacement(full, 'news', mode, 'slideshow'))];
  for (const plan of plans) {
    assert.equal(layoutSignature(compact(clone(plan.layout), null, GRID_COLS, false)), layoutSignature(plan.layout));
    assert.ok(plan.layout.every(item => item.y + item.h <= GRID_ROWS));
  }
});

test('rastgele boşluklarda eklenen kutu sınırlar içinde, çakışmasız ve komşular sabit', () => {
  const cells = Array.from({ length: 30 }, (_, index) => ({ i: `cell-${index}`, x: index % 6 * 4, y: Math.floor(index / 6) * 4, w: 4, h: 4 }));
  for (let hole = 0; hole < cells.length; hole += 1) {
    const layout = cells.filter((_, index) => index !== hole);
    const plan = planWidgetPlacement(layout, 'new');
    assert.ok(plan.ok && isValidLayout(plan.layout));
    assert.deepEqual(plan.layout.slice(0, -1), layout);
    assert.deepEqual(plan.layout.at(-1), { ...cells[hole], i: 'new' });
  }
});

test('teknik grid alanları ve dizi sırası aynı geometrinin imzasını değiştirmez', () => {
  assert.equal(layoutSignature(full), layoutSignature([...full].reverse().map(item => ({ ...item, moved: false }))));
});

function memoryStorage(failKey) {
  const values = new Map([[LAYOUT_STORAGE_KEY, 'old-layout'], [TEMPLATE_STORAGE_KEY, 'old-template']]);
  return { values, getItem: key => values.get(key) ?? null, removeItem: key => values.delete(key),
    setItem(key, value) { if (key === failKey) throw new Error('quota'); values.set(key, value); } };
}

test('kayıt ve geri alma: yerleşim ile şablon birlikte yazılır', () => {
  const storage = memoryStorage();
  const before = { layout: full, templateId: 'daily_bulletin' };
  const next = { layout: planWidgetPlacement(full, 'news', 'replace', 'slideshow').layout, templateId: 'custom' };
  writeLayoutSnapshot(storage, next);
  assert.equal(storage.getItem(TEMPLATE_STORAGE_KEY), 'custom');
  writeLayoutSnapshot(storage, before);
  assert.deepEqual(JSON.parse(storage.getItem(LAYOUT_STORAGE_KEY)), full);
  assert.equal(storage.getItem(TEMPLATE_STORAGE_KEY), 'daily_bulletin');
});

test('ikinci depolama yazımı başarısızsa önceki yerleşim geri konur', () => {
  const storage = memoryStorage(TEMPLATE_STORAGE_KEY);
  assert.throws(() => writeLayoutSnapshot(storage, { layout: [], templateId: 'custom' }), /quota/);
  assert.equal(storage.getItem(LAYOUT_STORAGE_KEY), 'old-layout');
  assert.equal(storage.getItem(TEMPLATE_STORAGE_KEY), 'old-template');
});
