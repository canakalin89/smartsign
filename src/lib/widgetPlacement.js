export const GRID_COLS = 24;
export const GRID_ROWS = 20;
export const NEW_WIDGET_SIZE = Object.freeze({ w: 4, h: 4 });
export const MIN_SPLIT_SIZE = NEW_WIDGET_SIZE;

export const copyLayout = layout => layout.map(item => ({ ...item }));
export const layoutSignature = layout => JSON.stringify(layout.map(({ i, x, y, w, h }) => ({ i, x, y, w, h })).sort((a, b) => a.i.localeCompare(b.i)));

export function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function isValidLayout(layout) {
  if (!Array.isArray(layout)) return false;
  const keys = new Set();
  return layout.every((item, index) => {
    if (!item || typeof item.i !== 'string' || !item.i || keys.has(item.i)) return false;
    keys.add(item.i);
    if (![item.x, item.y, item.w, item.h].every(Number.isInteger)) return false;
    return item.x >= 0 && item.y >= 0 && item.w > 0 && item.h > 0
      && item.x + item.w <= GRID_COLS && item.y + item.h <= GRID_ROWS
      && !layout.slice(0, index).some(other => overlaps(item, other));
  });
}

export function findFreeSpace(layout, size = NEW_WIDGET_SIZE) {
  if (!isValidLayout(layout) || ![size.w, size.h].every(Number.isInteger)
    || size.w < 1 || size.h < 1 || size.w > GRID_COLS || size.h > GRID_ROWS) return null;
  for (let y = 0; y <= GRID_ROWS - size.h; y += 1) {
    for (let x = 0; x <= GRID_COLS - size.w; x += 1) {
      const candidate = { x, y, ...size };
      if (!layout.some(item => overlaps(item, candidate))) return candidate;
    }
  }
  return null;
}

// Salt hesaplama: önizleme, iptal veya başarısız denemeler kayıt değiştirmez.
export function planWidgetPlacement(layout, key, mode = 'free', targetKey = null) {
  if (!isValidLayout(layout)) return { ok: false, code: 'invalid', reason: 'Mevcut düzende çakışan veya pano dışına taşan kutular var. Önce bu yerleşimi düzeltin.' };
  if (typeof key !== 'string' || !key) return { ok: false, code: 'key', reason: 'Eklenecek widget seçilmedi.' };
  if (layout.some(item => item.i === key)) return { ok: false, code: 'duplicate', reason: 'Bu widget zaten panoda.' };
  if (mode === 'free') {
    const space = findFreeSpace(layout);
    return space ? { ok: true, layout: [...copyLayout(layout), { i: key, ...space }] }
      : { ok: false, code: 'full', reason: 'Yeni widget için uygun boş alan bulunamadı.' };
  }
  const target = layout.find(item => item.i === targetKey);
  if (!target) return { ok: false, code: 'target', reason: 'Kullanılacak kutuyu seçin.' };
  const { x, y, w, h } = target;
  if (mode === 'replace') {
    return { ok: true, layout: layout.map(item => item.i === targetKey ? { i: key, x, y, w, h } : { ...item }) };
  }
  if (mode !== 'columns' && mode !== 'rows') return { ok: false, code: 'mode', reason: 'Geçerli bir yerleştirme seçeneği seçin.' };
  const firstSize = mode === 'columns' ? Math.floor(w / 2) : Math.floor(h / 2);
  const first = { ...target, ...(mode === 'columns' ? { w: firstSize } : { h: firstSize }) };
  const second = mode === 'columns'
    ? { i: key, x: x + firstSize, y, w: w - firstSize, h }
    : { i: key, x, y: y + firstSize, w, h: h - firstSize };
  if ([first, second].some(item => item.w < MIN_SPLIT_SIZE.w || item.h < MIN_SPLIT_SIZE.h)) {
    return { ok: false, code: 'small', reason: `Her parça en az ${MIN_SPLIT_SIZE.w} sütun × ${MIN_SPLIT_SIZE.h} satır olmalı.` };
  }
  return { ok: true, layout: [...layout.map(item => item.i === targetKey ? first : { ...item }), second] };
}
