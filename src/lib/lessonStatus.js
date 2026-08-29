function parseTime(value) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/u.test(value || '')) return NaN;
  const [hour, minute] = value.split(':').map(Number);
  return hour * 60 + minute;
}

export function formatLessonDuration(totalSeconds, forceHours = false) {
  const total = Math.max(0, Math.ceil(totalSeconds));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor(total / 60) % 60;
  const seconds = total % 60;
  const short = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  return forceHours || hours ? `${String(hours).padStart(2, '0')}:${short}` : short;
}

export function getLessonStatus(times, date = new Date()) {
  const lessons = (times || []).map(lesson => ({ ...lesson,
    start: parseTime(lesson?.start_time), end: parseTime(lesson?.end_time) }))
    .filter(lesson => Number.isFinite(lesson.start) && lesson.end > lesson.start)
    .sort((a, b) => a.start - b.start);
  if (!lessons.length) return { type: 'empty', label: 'Ders saatleri ayarlanmamış', sublabel: 'Ders programını ekleyebilirsiniz', color: '#64748b', bg: '#f8fafc' };
  if ([0, 6].includes(date.getDay())) return { type: 'noclass', label: 'Bugün Ders Yok', sublabel: 'Hafta sonu', color: '#8b5cf6', bg: '#f5f3ff' };
  const now = date.getHours() * 60 + date.getMinutes() + date.getSeconds() / 60;
  const current = lessons.find(lesson => now >= lesson.start && now < lesson.end);
  if (current) return { type: 'lesson', label: `${current.lesson_number}. Ders`, sublabel: 'Teneffüse kalan',
    remaining: (current.end - now) * 60, color: '#2563eb', bg: '#eff6ff' };
  for (let index = 0; index < lessons.length - 1; index += 1) {
    const next = lessons[index + 1];
    if (now >= lessons[index].end && now < next.start) return { type: 'break', label: 'Teneffüs',
      sublabel: `${next.lesson_number}. derse kalan`, remaining: (next.start - now) * 60, color: '#047857', bg: '#f0fdf4' };
  }
  const first = lessons[0];
  if (now < first.start) return { type: 'before', label: 'Ders Başlamadı', sublabel: `${first.lesson_number}. derse kalan`,
    remaining: (first.start - now) * 60, color: '#7c3aed', bg: '#f5f3ff' };
  const nextDay = new Date(date);
  const daysToAdd = date.getDay() === 5 ? 3 : 1;
  nextDay.setDate(nextDay.getDate() + daysToAdd);
  nextDay.setHours(Math.floor(first.start / 60), first.start % 60, 0, 0);
  return { type: 'next', label: 'Dersler Bitti', sublabel: `${daysToAdd === 1 ? 'Yarın' : 'Pazartesi'} ${first.lesson_number}. derse kalan`,
    remaining: Math.max(0, Math.ceil((nextDay.getTime() - date.getTime()) / 1000)), color: '#475569', bg: '#f8fafc' };
}
