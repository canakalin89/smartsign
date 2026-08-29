export const PWA_UPDATE_CHECK_INTERVAL_MS = 60 * 60 * 1000;
export const PWA_AUTO_UPDATE_HOUR = 4;

export function nextPwaAutoUpdateAt(now = new Date(), hour = PWA_AUTO_UPDATE_HOUR) {
  const target = new Date(now);
  target.setHours(hour, 0, 0, 0);
  if (target.getTime() <= now.getTime()) target.setDate(target.getDate() + 1);
  return target;
}

export function pwaAutoUpdateDelay(now = new Date(), hour = PWA_AUTO_UPDATE_HOUR) {
  return Math.max(0, nextPwaAutoUpdateAt(now, hour).getTime() - now.getTime());
}
