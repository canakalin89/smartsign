import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getGridRowHeight,
  GRID_BOTTOM_GUARD,
  GRID_MARGIN,
} from '../src/lib/gridSizing.js';

test('son grid satırı footer sınırından önce biter', () => {
  const cols = 24;
  const rows = 20;

  for (const [width, height] of [[1280, 540], [1920, 720], [3840, 1440]]) {
    const rowHeight = getGridRowHeight({ width, height, cols, rows });
    const renderedHeight = rowHeight * rows + GRID_MARGIN * (rows - 1);

    assert.ok(
      renderedHeight <= height - GRID_BOTTOM_GUARD + Number.EPSILON,
      `${width}×${height} grid yüksekliği footer sınırını aşıyor`,
    );
  }
});
