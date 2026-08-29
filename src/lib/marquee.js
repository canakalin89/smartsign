export function normalizeMarqueeText(text) {
  return (text || '')
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean)
    .join(' • ');
}

export function marqueePixelsPerSecond(speed = 5) {
  const normalizedSpeed = Math.min(10, Math.max(1, Number(speed) || 5));
  return 30 + normalizedSpeed * 10;
}

export function marqueeDuration(distance, speed = 5) {
  if (!Number.isFinite(distance) || distance <= 0) return 20;
  return Math.max(8, distance / marqueePixelsPerSecond(speed));
}
