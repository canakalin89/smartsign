import test from 'node:test';
import assert from 'node:assert/strict';
import { TEMPLATES } from '../src/components/pano/layoutTemplates.js';
import { resolveStoredTemplateId } from '../src/lib/templateLayout.js';

const GRID_COLS = 24;
const GRID_ROWS = 20;

function overlaps(first, second) {
  return first.x < second.x + second.w
    && first.x + first.w > second.x
    && first.y < second.y + second.h
    && first.y + first.h > second.y;
}

test('hazır şablonlar 24x20 grid içinde çakışmasızdır', () => {
  const ids = new Set();

  for (const template of TEMPLATES) {
    assert.equal(ids.has(template.id), false, `${template.id} tekrar ediyor`);
    ids.add(template.id);
    assert.ok(template.layout.length >= 4, `${template.id} çok az widget içeriyor`);
    assert.equal(template.layout.some(item => item.i === 'news'), false, `${template.id} haberleri varsayılan eklememeli`);

    for (const item of template.layout) {
      assert.ok(item.x >= 0 && item.y >= 0, `${template.id}/${item.i} negatif konumda`);
      assert.ok(item.w > 0 && item.h > 0, `${template.id}/${item.i} boş boyutta`);
      assert.ok(item.x + item.w <= GRID_COLS, `${template.id}/${item.i} yatay taşma yapıyor`);
      assert.ok(item.y + item.h <= GRID_ROWS, `${template.id}/${item.i} dikey taşma yapıyor`);
    }

    for (let index = 0; index < template.layout.length; index += 1) {
      for (let next = index + 1; next < template.layout.length; next += 1) {
        assert.equal(
          overlaps(template.layout[index], template.layout[next]),
          false,
          `${template.id}: ${template.layout[index].i} ve ${template.layout[next].i} çakışıyor`,
        );
      }
    }
  }
});

test('üç sütun şablonu sınav şablonunun yerini alır ve slaytı ortada tutar', () => {
  assert.equal(TEMPLATES.some(template => template.id === 'exam_week'), false);

  const template = TEMPLATES.find(item => item.id === 'three_column_media');
  assert.ok(template, 'üç sütun şablonu bulunamadı');
  assert.deepEqual(
    template.layout.find(item => item.i === 'slideshow'),
    { i: 'slideshow', x: 7, y: 0, w: 10, h: 20 },
  );
});

test('değişen şablon geometrisi eski panoyu yanlış etiketlemez', () => {
  const template = TEMPLATES[0];
  const sameLayout = template.layout.map(item => ({ ...item }));
  const changedLayout = sameLayout.map(item => ({ ...item }));
  changedLayout[0].w -= 1;

  assert.equal(resolveStoredTemplateId(sameLayout, template.id, TEMPLATES), template.id);
  assert.equal(resolveStoredTemplateId(changedLayout, template.id, TEMPLATES), 'custom');
  assert.equal(resolveStoredTemplateId(sameLayout, 'missing-template', TEMPLATES), 'custom');
});
