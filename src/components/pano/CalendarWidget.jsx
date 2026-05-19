import React, { useMemo } from 'react';
import {
  addDays,
  differenceInCalendarDays,
  endOfMonth,
  format,
  isBefore,
  isWithinInterval,
  startOfDay,
} from 'date-fns';
import { tr } from 'date-fns/locale';
import { CalendarDays } from 'lucide-react';
import { useContainerScale } from '@/hooks/useContainerScale.jsx';

const EVENTS = [
  { title: 'Veremle Savaş Eğitimi Haftası', month: 1, week: 1, kind: 'Sağlık', tone: 'sky' },
  { title: 'Enerji Tasarrufu Haftası', month: 1, week: 2, kind: 'Bilinç', tone: 'amber' },
  { title: 'Sivil Savunma Günü', month: 2, day: 28, kind: 'Güvenlik', tone: 'slate' },
  { title: 'Yeşilay Haftası', month: 3, startDay: 1, endDay: 7, kind: 'Sağlık', tone: 'emerald' },
  { title: 'Girişimcilik Haftası', month: 3, week: 1, kind: 'Üretim', tone: 'violet' },
  { title: 'Bilim ve Teknoloji Haftası', month: 3, startDay: 8, endDay: 14, kind: 'Bilim', tone: 'blue' },
  { title: 'Tüketiciyi Koruma Haftası', month: 3, startDay: 15, endDay: 21, kind: 'Bilinç', tone: 'amber' },
  { title: 'Yaşlılara Saygı Haftası', month: 3, startDay: 18, endDay: 24, kind: 'Değerler', tone: 'rose' },
  { title: 'Orman Haftası', month: 3, startDay: 21, endDay: 26, kind: 'Çevre', tone: 'emerald' },
  { title: 'Dünya Su Günü', month: 3, day: 22, kind: 'Çevre', tone: 'sky' },
  { title: 'Kütüphaneler Haftası', month: 3, lastWeekday: 1, duration: 7, kind: 'Kültür', tone: 'violet' },
  { title: 'Kanser Haftası', month: 4, startDay: 1, endDay: 7, kind: 'Sağlık', tone: 'rose' },
  { title: 'Dünya Otizm Farkındalık Günü', month: 4, day: 2, kind: 'Farkındalık', tone: 'blue' },
  { title: 'Dünya Sağlık Haftası', month: 4, startDay: 7, endDay: 13, kind: 'Sağlık', tone: 'emerald' },
  { title: 'Turizm Haftası', month: 4, startDay: 15, endDay: 22, kind: 'Kültür', tone: 'amber' },
  { title: 'Dünya Kitap Günü', month: 4, day: 23, kind: 'Kültür', tone: 'violet' },
  { title: 'Trafik ve İlk Yardım Haftası', month: 5, week: 1, kind: 'Güvenlik', tone: 'red' },
  { title: 'Bilişim Haftası', month: 5, week: 1, kind: 'Teknoloji', tone: 'blue' },
  { title: 'Engelliler Haftası', month: 5, startDay: 10, endDay: 16, kind: 'Farkındalık', tone: 'violet' },
  { title: 'Müzeler Haftası', month: 5, startDay: 18, endDay: 24, kind: 'Kültür', tone: 'amber' },
  { title: 'Etik Günü', month: 5, day: 25, kind: 'Değerler', tone: 'slate' },
  { title: 'Hayat Boyu Öğrenme Haftası', month: 6, startDay: 1, endDay: 7, kind: 'Eğitim', tone: 'blue' },
  { title: 'Çevre ve İklim Değişikliği Haftası', month: 6, week: 2, kind: 'Çevre', tone: 'emerald' },
  { title: 'Uluslararası Temiz Hava Günü', month: 9, day: 7, kind: 'Çevre', tone: 'sky' },
  { title: 'İlköğretim Haftası', month: 9, week: 3, kind: 'Eğitim', tone: 'blue' },
  { title: 'Hayvanları Koruma Günü', month: 10, day: 4, kind: 'Farkındalık', tone: 'amber' },
  { title: 'Dünya Afet Azaltma Günü', month: 10, day: 13, kind: 'Güvenlik', tone: 'red' },
  { title: 'Birleşmiş Milletler Günü', month: 10, day: 24, kind: 'Dünya', tone: 'sky' },
  { title: 'Kızılay Haftası', month: 10, startDay: 29, endMonth: 11, endDay: 4, kind: 'Yardımlaşma', tone: 'red' },
  { title: 'Lösemili Çocuklar Haftası', month: 11, startDay: 2, endDay: 8, kind: 'Sağlık', tone: 'rose' },
  { title: 'Organ Bağışı ve Nakli Haftası', month: 11, startDay: 3, endDay: 9, kind: 'Sağlık', tone: 'emerald' },
  { title: 'Dünya Çocuk Hakları Günü', month: 11, day: 20, kind: 'Haklar', tone: 'violet' },
  { title: 'Ağız ve Diş Sağlığı Haftası', month: 11, startDay: 21, endDay: 27, kind: 'Sağlık', tone: 'sky' },
  { title: 'Dünya Madenciler Günü', month: 12, day: 4, kind: 'Emek', tone: 'slate' },
  { title: 'İnsan Hakları ve Demokrasi Haftası', month: 12, startDay: 10, endDay: 16, kind: 'Haklar', tone: 'blue' },
  { title: 'Tutum, Yatırım ve Türk Malları Haftası', month: 12, startDay: 12, endDay: 18, kind: 'Bilinç', tone: 'amber' },
];

const EVENT_DESCRIPTIONS = {
  'Veremle Savaş Eğitimi Haftası': 'Veremden korunma, erken tanı ve sağlıklı yaşam alışkanlıkları hatırlatılır.',
  'Enerji Tasarrufu Haftası': 'Enerjiyi bilinçli kullanma ve kaynakları koruma bilinci öne çıkarılır.',
  'Sivil Savunma Günü': 'Afet ve acil durumlarda hazırlıklı olmanın önemi vurgulanır.',
  'Yeşilay Haftası': 'Bağımlılıklardan uzak, sağlıklı ve dengeli yaşam bilinci desteklenir.',
  'Girişimcilik Haftası': 'Üretme, fikir geliştirme ve sorumluluk alma kültürü teşvik edilir.',
  'Bilim ve Teknoloji Haftası': 'Merak, araştırma ve teknolojiyi doğru kullanma kültürü öne çıkarılır.',
  'Tüketiciyi Koruma Haftası': 'Bilinçli alışveriş, hak arama ve güvenli tüketim davranışları hatırlatılır.',
  'Yaşlılara Saygı Haftası': 'Büyüklerimize saygı, vefa ve kuşaklar arası dayanışma vurgulanır.',
  'Orman Haftası': 'Ormanları koruma, fidan dikme ve doğaya sahip çıkma bilinci güçlendirilir.',
  'Dünya Su Günü': 'Suyun hayat için değeri ve su tasarrufunun önemi hatırlatılır.',
  'Kütüphaneler Haftası': 'Kitap okuma, araştırma ve kütüphane kullanma alışkanlığı desteklenir.',
  'Kanser Haftası': 'Erken tanı, sağlıklı yaşam ve farkındalık mesajları öne çıkarılır.',
  'Dünya Otizm Farkındalık Günü': 'Farklılıklara saygı, anlayış ve kapsayıcı okul kültürü vurgulanır.',
  'Dünya Sağlık Haftası': 'Sağlıklı beslenme, hareket ve hijyen alışkanlıkları hatırlatılır.',
  'Turizm Haftası': 'Ülkemizin doğal ve kültürel değerlerini tanıma bilinci geliştirilir.',
  'Dünya Kitap Günü': 'Kitap sevgisi, okuma alışkanlığı ve paylaşma kültürü öne çıkarılır.',
  'Trafik ve İlk Yardım Haftası': 'Trafik kurallarına uyma ve ilk yardım bilincinin önemi hatırlatılır.',
  'Bilişim Haftası': 'Dijital dünyayı güvenli, bilinçli ve üretken kullanma mesajı verilir.',
  'Engelliler Haftası': 'Erişilebilirlik, empati ve birlikte yaşam kültürü güçlendirilir.',
  'Müzeler Haftası': 'Tarih, kültür ve sanat mirasını tanıma bilinci desteklenir.',
  'Etik Günü': 'Doğruluk, sorumluluk ve adil davranma değerleri hatırlatılır.',
  'Hayat Boyu Öğrenme Haftası': 'Öğrenmenin okul dışında da hayat boyunca sürdüğü vurgulanır.',
  'Çevre ve İklim Değişikliği Haftası': 'Doğayı koruma, geri dönüşüm ve iklim farkındalığı öne çıkarılır.',
  'Uluslararası Temiz Hava Günü': 'Temiz havanın sağlık ve çevre için önemi hatırlatılır.',
  'İlköğretim Haftası': 'Yeni eğitim yılına başlama heyecanı ve okul kültürü vurgulanır.',
  'Hayvanları Koruma Günü': 'Canlılara saygı ve hayvanların yaşam hakkı hatırlatılır.',
  'Dünya Afet Azaltma Günü': 'Afet risklerini azaltma ve hazırlıklı olma bilinci geliştirilir.',
  'Birleşmiş Milletler Günü': 'Barış, iş birliği ve ortak dünya sorumluluğu öne çıkarılır.',
  'Kızılay Haftası': 'Yardımlaşma, dayanışma ve gönüllülük kültürü desteklenir.',
  'Lösemili Çocuklar Haftası': 'Lösemiyle mücadele eden çocuklara destek ve farkındalık mesajı verilir.',
  'Organ Bağışı ve Nakli Haftası': 'Organ bağışının hayat kurtaran yönü ve toplumsal önemi anlatılır.',
  'Dünya Çocuk Hakları Günü': 'Çocukların güvenli, sağlıklı ve eşit yaşama hakkı vurgulanır.',
  'Ağız ve Diş Sağlığı Haftası': 'Düzenli bakım, doğru fırçalama ve sağlıklı beslenme hatırlatılır.',
  'Dünya Madenciler Günü': 'Emek, güvenlik ve yer altı çalışanlarının katkısı saygıyla anılır.',
  'İnsan Hakları ve Demokrasi Haftası': 'Hak, özgürlük, eşitlik ve katılım bilinci öne çıkarılır.',
  'Tutum, Yatırım ve Türk Malları Haftası': 'Tasarruf, yerli üretim ve bilinçli tüketim alışkanlıkları desteklenir.',
};

const TONE_STYLES = {
  amber: { bg: '#fffbeb', fg: '#92400e', accent: '#f59e0b', soft: '#fef3c7' },
  blue: { bg: '#eff6ff', fg: '#1d4ed8', accent: '#3b82f6', soft: '#dbeafe' },
  emerald: { bg: '#ecfdf5', fg: '#047857', accent: '#10b981', soft: '#d1fae5' },
  red: { bg: '#fef2f2', fg: '#b91c1c', accent: '#ef4444', soft: '#fee2e2' },
  rose: { bg: '#fff1f2', fg: '#be123c', accent: '#f43f5e', soft: '#ffe4e6' },
  sky: { bg: '#f0f9ff', fg: '#0369a1', accent: '#0ea5e9', soft: '#e0f2fe' },
  slate: { bg: '#f8fafc', fg: '#334155', accent: '#64748b', soft: '#e2e8f0' },
  violet: { bg: '#f5f3ff', fg: '#6d28d9', accent: '#8b5cf6', soft: '#ede9fe' },
};

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function getDate(year, month, day) {
  return new Date(year, month - 1, day);
}

function getWeekStart(year, month, week) {
  return getDate(year, month, 1 + (week - 1) * 7);
}

function getLastWeekdayOfMonth(year, month, weekday) {
  const date = endOfMonth(getDate(year, month, 1));

  while (date.getDay() !== weekday) {
    date.setDate(date.getDate() - 1);
  }

  return date;
}

function getEventInterval(event, year) {
  let start;
  let end;

  if (event.week) {
    start = getWeekStart(year, event.month, event.week);
    end = addDays(start, 6);
  } else if (event.lastWeekday !== undefined) {
    start = getLastWeekdayOfMonth(year, event.month, event.lastWeekday);
    end = addDays(start, (event.duration || 1) - 1);
  } else {
    start = getDate(year, event.month, event.startDay || event.day);
    end = getDate(year, event.endMonth || event.month, event.endDay || event.day);
  }

  return { start: startOfDay(start), end: startOfDay(end) };
}

function getTimeline(today) {
  const years = [today.getFullYear() - 1, today.getFullYear(), today.getFullYear() + 1];

  return years
    .flatMap(year =>
      EVENTS.map(event => {
        const interval = getEventInterval(event, year);
        const isActive = isWithinInterval(today, interval);
        const startsIn = differenceInCalendarDays(interval.start, today);
        const endsIn = differenceInCalendarDays(interval.end, today);

        return {
          ...event,
          year,
          ...interval,
          isActive,
          startsIn,
          endsIn,
        };
      })
    )
    .filter(event => event.isActive || !isBefore(event.start, today))
    .sort((a, b) => {
      if (a.isActive !== b.isActive) return a.isActive ? -1 : 1;
      return a.start - b.start;
    });
}

function getStatusText(event) {
  if (event.isActive) {
    if (event.endsIn <= 0) return 'Bugün';
    return 'Bu hafta';
  }

  if (event.startsIn === 0) return 'Bugün';
  if (event.startsIn === 1) return 'Yarın';
  return `${event.startsIn} gün kaldı`;
}

function getDateText(event) {
  const start = format(event.start, 'd MMMM', { locale: tr });
  const end = format(event.end, 'd MMMM', { locale: tr });
  return event.start.getTime() === event.end.getTime() ? start : `${start} - ${end}`;
}

function getDescription(event) {
  return EVENT_DESCRIPTIONS[event.title] || 'Bu gün ve haftaya dair farkındalık çalışmaları öne çıkarılır.';
}

export default function CalendarWidget({ layoutMode = 'normal' }) {
  const { ref, width, height } = useContainerScale();
  const today = useMemo(() => startOfDay(new Date()), []);
  const timeline = useMemo(() => getTimeline(today), [today]);
  const mainEvent = timeline[0];
  const upcoming = timeline.slice(1, 5);

  const safeWidth = width || 260;
  const safeHeight = height || 180;
  const ratio = safeWidth / safeHeight;
  const isMicro = layoutMode === 'micro' || safeWidth < 180 || safeHeight < 120;
  const isWide = layoutMode === 'compactWide' || ratio >= 1.85;
  const isTall = layoutMode === 'compactTall' || ratio <= 0.78;
  const canShowList = !isMicro && (safeHeight >= 160 || safeWidth >= 360);
  const listLimit = isTall ? 3 : isWide ? 3 : 4;
  const tone = TONE_STYLES[mainEvent?.tone] || TONE_STYLES.blue;
  const padding = clamp(Math.min(safeWidth, safeHeight) * 0.08, 8, 18);
  const labelFont = clamp(Math.min(safeWidth * 0.035, safeHeight * 0.085), 10, 15);
  const titleFont = clamp(Math.min(safeWidth * (isWide ? 0.052 : 0.07), safeHeight * 0.2), 18, 38);
  const metaFont = clamp(Math.min(safeWidth * 0.04, safeHeight * 0.12), 11, 17);
  const itemFont = clamp(Math.min(safeWidth * 0.033, safeHeight * 0.085), 10, 15);

  if (!mainEvent) {
    return (
      <div ref={ref} className="flex h-full w-full items-center justify-center bg-white p-4 text-center">
        <p className="font-bold text-slate-500">Belirli gün bulunamadı</p>
      </div>
    );
  }

  const mainContent = (
    <div className="min-w-0 flex-1">
      <div className="flex items-center gap-2" style={{ color: tone.fg }}>
        <CalendarDays size={labelFont + 4} aria-hidden="true" />
        <p className="font-black uppercase" style={{ fontSize: labelFont, lineHeight: 1.05 }}>
          Belirli Günler ve Haftalar
        </p>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <span
          className="rounded-md px-2 py-1 font-black uppercase"
          style={{ backgroundColor: tone.soft, color: tone.fg, fontSize: labelFont, lineHeight: 1 }}
        >
          {getStatusText(mainEvent)}
        </span>
        <span className="font-black text-slate-500" style={{ fontSize: metaFont, lineHeight: 1 }}>
          {getDateText(mainEvent)}
        </span>
      </div>

      <h3
        className="mt-2 font-black text-slate-950"
        style={{ fontSize: titleFont, lineHeight: 1.02, overflowWrap: 'anywhere' }}
      >
        {mainEvent.title}
      </h3>

      {!isMicro && safeHeight >= 190 && (
        <p
          className="mt-2 font-bold text-slate-500"
          style={{ fontSize: metaFont, lineHeight: 1.15 }}
        >
          {getDescription(mainEvent)}
        </p>
      )}
    </div>
  );

  const listContent = canShowList && upcoming.length > 0 && (
    <div
      className={`${isWide ? 'min-w-[38%] max-w-[46%]' : 'mt-3'} space-y-1.5`}
      aria-label="Yaklaşan belirli günler ve haftalar"
    >
      {upcoming.slice(0, listLimit).map(event => {
        const itemTone = TONE_STYLES[event.tone] || TONE_STYLES.blue;
        return (
          <div
            key={`${event.title}-${event.year}`}
            className="rounded-md border px-2 py-1.5"
            style={{ borderColor: itemTone.soft, backgroundColor: '#ffffff' }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-black" style={{ color: itemTone.fg, fontSize: itemFont, lineHeight: 1.1 }}>
                {getStatusText(event)}
              </span>
              <span className="text-right font-bold text-slate-400" style={{ fontSize: Math.max(9, itemFont - 2), lineHeight: 1 }}>
                {getDateText(event)}
              </span>
            </div>
            <p
              className="mt-1 font-black text-slate-800"
              style={{ fontSize: itemFont, lineHeight: 1.1, overflowWrap: 'anywhere' }}
            >
              {event.title}
            </p>
          </div>
        );
      })}
    </div>
  );

  return (
    <div
      ref={ref}
      className="h-full w-full overflow-hidden"
      style={{
        padding,
        background: `linear-gradient(135deg, ${tone.bg} 0%, #ffffff 72%)`,
        borderLeft: `${Math.max(4, Math.round(padding * 0.45))}px solid ${tone.accent}`,
      }}
    >
      <div className={`flex h-full min-h-0 min-w-0 ${isWide ? 'items-center gap-4' : 'flex-col justify-center'}`}>
        {mainContent}
        {listContent}
      </div>
    </div>
  );
}
