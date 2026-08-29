export const GRID_MARGIN = 6;
export const GRID_BOTTOM_GUARD = 2;

export function getGridRowHeight({ width, height, cols, rows }) {
  const widthBased = width > 0
    ? (width - GRID_MARGIN * (cols - 1)) / cols
    : 60;
  const heightBased = height > 0
    ? (height - GRID_MARGIN * (rows - 1) - GRID_BOTTOM_GUARD) / rows
    : widthBased;

  return Math.max(8, Math.min(widthBased, heightBased));
}
