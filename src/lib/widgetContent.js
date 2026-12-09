export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/u;

// Saatsiz "YYYY-MM-DD" kayıtları UTC değil yerel gece yarısı sayılır.
// Saatli değerler (ör. "2027-06-20T09:30") eskisi gibi çözülür.
export function parseCountdownDate(value) {
  if (typeof value === 'string') {
    const match = DATE_ONLY.exec(value.trim());
    if (match) {
      const [year, month, day] = match.slice(1).map(Number);
      const date = new Date(year, month - 1, day);
      return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
        ? date : new Date(Number.NaN);
    }
  }
  return new Date(value);
}

// datetime-local kutusu yalnızca "YYYY-MM-DDTHH:mm" kabul eder; saatsiz kayıt gece yarısı olarak gösterilir.
export function countdownDateInputValue(value) {
  const text = String(value ?? '');
  return DATE_ONLY.test(text.trim()) ? `${text.trim()}T00:00` : text.slice(0, 16);
}

const DIGIT_EM = 0.62;
const LABEL_EM = 0.8;
const SMALL_RATIO = 0.62;

// Geri sayım kutusu ölçüleri: "128 GÜN" büyük, altında "14 SAAT 32 DAKİKA", köşede küçük "09 SN".
// Ölçüm gerektirmez; verilen alana taşmadan sığan en büyük yazı boyutunu seçer.
export function countdownLayout(width, height, days = 0) {
  const pad = clamp(Math.min(width, height) * 0.035, 2, 10);
  const inset = 3 + pad;
  const wi = Math.max(1, width - inset * 2);
  const hi = Math.max(1, height - inset * 2);
  const digits = String(Math.max(0, Math.floor(Number(days) || 0))).length;
  const solve = short => {
    const seg = (count, chars, ratio) => count * DIGIT_EM + 0.14 + chars * LABEL_EM * ratio;
    const day = seg(digits, 3, 0.38);
    const hour = SMALL_RATIO * seg(2, short ? 2 : 4, 0.42);
    const minute = SMALL_RATIO * seg(2, short ? 2 : 6, 0.42);
    const variants = [
      { variant: 'row2', size: Math.min(wi / Math.max(day, hour + minute + 0.4), (hi - 11) / (1.05 + 1.1 * SMALL_RATIO)) },
      { variant: 'stack3', size: Math.min(wi / Math.max(day, minute), (hi - 15) / (1.05 + 2.2 * SMALL_RATIO)) },
      { variant: 'line', size: Math.min(wi / (day + hour + minute + 0.8), hi / 1.1) },
    ];
    const best = variants.reduce((a, b) => (b.size > a.size * 1.02 ? b : a));
    return { ...best, short, dayWidth: day };
  };
  let chosen = solve(false);
  if (chosen.size < 20) {
    const shortLabels = solve(true);
    if (shortLabels.size > chosen.size * 1.2) chosen = shortLabels;
  }
  const size = Math.round(clamp(chosen.size, 6, 280) * 10) / 10;
  const badge = Math.round(clamp(size * 0.17, 11, 32) * 10) / 10;
  const side = (wi - chosen.dayWidth * size) / 2;
  return { variant: chosen.variant, short: chosen.short, pad, size, small: Math.round(size * SMALL_RATIO * 10) / 10,
    dayLabel: Math.round(size * 0.38 * 10) / 10, smallLabel: Math.round(size * SMALL_RATIO * 0.42 * 10) / 10, badge,
    showSeconds: chosen.variant !== 'line' && hi >= 60 && wi >= 150 && side >= badge * 4.4 + 6 };
}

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
  let list = (settings?.exams || []).filter(item => item?.name?.trim() && Number.isFinite(parseCountdownDate(item.date).getTime()));
  if (!list.length && settings?.exam_name?.trim() && settings.exam_date) {
    list = [{ name: settings.exam_name, date: settings.exam_date }];
  }
  const startOfDay = new Date(now);
  startOfDay.setHours(0, 0, 0, 0);
  return list.filter(item => parseCountdownDate(item.date).getTime() >= startOfDay.getTime());
}

export function remainingTime(date, now = Date.now()) {
  const diff = parseCountdownDate(date).getTime() - Number(now);
  if (!Number.isFinite(diff) || diff <= 0) return null;
  const seconds = Math.ceil(diff / 1000);
  return { days: Math.floor(seconds / 86400), hours: Math.floor(seconds / 3600) % 24,
    minutes: Math.floor(seconds / 60) % 60, seconds: seconds % 60 };
}
