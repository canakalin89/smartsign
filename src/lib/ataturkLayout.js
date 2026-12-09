// Atatürk widget'ının ölçüye göre yerleşimi. Saf fonksiyon: ekrandan bağımsız test edilir.
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

export const ATATURK_PHOTO_SHARE = { horizontal: 0.32, stacked: 0.44 };

export function getAtaturkLayout({ width = 0, height = 0, label = 'Atatürk Köşesi', isNationalDay = false } = {}) {
  const w = Math.max(0, width);
  const h = Math.max(0, height);
  // Yatay widget geniş, kare/dikey widget portre kompozisyonunu kullanır.
  const horizontal = w / Math.max(1, h) >= 1.45 || h < 160;
  const divider = clamp(Math.round(Math.min(w, h) * 0.015), 2, 6);
  const photoWidth = horizontal ? Math.round(w * ATATURK_PHOTO_SHARE.horizontal) : w;
  const photoHeight = horizontal ? h : Math.round(h * ATATURK_PHOTO_SHARE.stacked);
  const panelWidth = horizontal ? Math.max(0, w - photoWidth - divider) : w;
  const panelHeight = horizontal ? h : Math.max(0, h - photoHeight - divider);
  // Bayram mesajında etiket yoktur (label boş gelir); küçük panelde de gizlenir.
  const showLabel = Boolean(label) && !isNationalDay && panelHeight >= 150 && panelWidth >= 140;
  const showProgress = !isNationalDay && panelHeight >= 150 && panelWidth >= 180;
  const labelSize = clamp(Math.round(Math.min(panelWidth / 17, panelHeight / 8)), 10, 26);
  const padX = clamp(Math.round(panelWidth * 0.035), 6, 24);
  const padY = clamp(Math.round(panelHeight * 0.04), 4, 14);
  return {
    horizontal,
    divider,
    photoWidth,
    photoHeight,
    panelWidth,
    panelHeight,
    showLabel,
    showProgress,
    labelSize,
    padX,
    padY,
    maxQuoteSize: clamp(Math.round(panelHeight), 14, 240),
    minQuoteSize: panelWidth < 140 || panelHeight < 85 ? 8 : 10,
  };
}
