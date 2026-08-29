export function formatHeaderTime(date = new Date()) {
  return date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
}

export function millisecondsUntilNextMinute(timestamp = Date.now()) {
  const value = Number(timestamp);
  if (!Number.isFinite(value)) return 60000;
  const remainder = ((value % 60000) + 60000) % 60000;
  return remainder === 0 ? 60000 : 60000 - remainder;
}
