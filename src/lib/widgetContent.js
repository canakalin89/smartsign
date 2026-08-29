export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function localDayKey(now = new Date()) {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function birthdaysForDay(birthdays, day) {
  return (birthdays || []).filter(item => item?.name?.trim() &&
    /^\d{4}-\d{2}-\d{2}/u.test(item.birth_date || '') && item.birth_date.slice(5, 10) === day.slice(5));
}

export function dutyAreasForDay(duties, day) {
  const areas = new Map();
  (duties || []).filter(item => item?.date === day && item.teacher_name?.trim()).forEach(item => {
    const area = item.area?.trim() || 'Nöbet alanı';
    if (!areas.has(area)) areas.set(area, []);
    areas.get(area).push(item);
  });
  return [...areas].map(([area, teachers]) => ({ area, teachers }));
}

export function safePosition(index, length) {
  return length > 0 && Number.isInteger(index) && index >= 0 && index < length ? index : 0;
}

export function getWidgetFrame(width = 240, height = 180) {
  const w = width || 240, h = height || 180;
  const paddingX = Math.round(clamp(Math.min(w * 0.04, h * 0.08), 3, 24));
  const paddingY = Math.round(clamp(h * 0.045, 2, 18));
  const header = w >= 180 && h >= 160;
  const bodyWidth = Math.max(1, w - paddingX * 2 - 3);
  const bodyHeight = Math.max(1, h - paddingY * 2 - (header ? 30 : 0));
  return { paddingX, paddingY, header, bodyWidth, bodyHeight,
    horizontal: w / h >= 2.4 && bodyWidth >= 220 };
}

export function readingDuration(distance, base = 7000) {
  return Math.max(base, Math.ceil(Math.max(0, distance) / 16 * 1000) + 4500);
}

// Biten etkinlikler gün sonuna kadar kalır; eski etkinlikler ertesi gün elenir.
export function countdownItems(settings, now = new Date()) {
  let list = (settings?.exams || []).filter(item => item?.name?.trim() && Number.isFinite(new Date(item.date).getTime()));
  if (!list.length && settings?.exam_name?.trim() && settings.exam_date) {
    list = [{ name: settings.exam_name, date: settings.exam_date }];
  }
  const startOfDay = new Date(now);
  startOfDay.setHours(0, 0, 0, 0);
  return list.filter(item => new Date(item.date).getTime() >= startOfDay.getTime());
}

export function remainingTime(date, now = Date.now()) {
  const diff = new Date(date).getTime() - Number(now);
  if (!Number.isFinite(diff) || diff <= 0) return null;
  const seconds = Math.ceil(diff / 1000);
  return { days: Math.floor(seconds / 86400), hours: Math.floor(seconds / 3600) % 24,
    minutes: Math.floor(seconds / 60) % 60, seconds: seconds % 60 };
}
