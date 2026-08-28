export const ANNOUNCEMENT_DISPLAY_MS = 10000;

export function getAnnouncementFrame(width, height, total = 1) {
  // Boşlukları kısa kenar sınırlar; geniş-kısa kutunun yüksekliği tüketilmez.
  const shortSide = Math.max(0, Math.min(width, height));
  return {
    paddingX: Math.round(Math.max(4, Math.min(28, width * 0.045, shortSide * 0.09))),
    paddingY: Math.round(Math.max(3, Math.min(22, height * 0.055, shortSide * 0.07))),
    header: width >= 180 && height >= 160,
    footer: total > 1 && width >= 100 && height >= 100,
  };
}

export function getAnnouncementDuration(scrollDistance) {
  // Sürenin %20'si başta/sonda bekleme; hareket en fazla 20 px/sn.
  return Math.max(ANNOUNCEMENT_DISPLAY_MS, Math.ceil(Math.max(0, scrollDistance) / 16 * 1000) + 4500);
}
