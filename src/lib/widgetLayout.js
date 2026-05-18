export function getWidgetLayoutMode({ w = 1, h = 1, width = 0, height = 0 } = {}) {
  const ratio = h > 0 ? w / h : 1;
  const pixelRatio = height > 0 ? width / height : ratio;

  if (h <= 2 && w <= 2) return 'micro';
  if (h <= 2 && w >= 3) return 'compactWide';
  if (w <= 2 && h >= 3) return 'compactTall';
  if (w <= 4 && h <= 3) return 'compact';
  if (ratio >= 1.8 || pixelRatio >= 1.8) return 'wide';
  if (ratio <= 0.75 || pixelRatio <= 0.75) return 'tall';
  return 'normal';
}

export function isCompactLayoutMode(mode) {
  return mode === 'micro' || mode === 'compactWide' || mode === 'compactTall' || mode === 'compact';
}
