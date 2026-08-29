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

export const CALENDAR_EVENTS = [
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

export const CALENDAR_EVENT_MESSAGES = {
  'Veremle Savaş Eğitimi Haftası': 'Öksürürken ağzımızı kapatalım, kapalı alanları havalandıralım ve uzun süren öksürüğü bir yetişkine bildirelim.',
  'Enerji Tasarrufu Haftası': 'Kullanmadığımız ışıkları kapatalım, elektronik cihazları gereksiz açık bırakmayalım ve enerjiyi dikkatli kullanalım.',
  'Sivil Savunma Günü': 'Acil çıkışları öğrenelim, tatbikatlarda yönergeleri dikkatle izleyelim ve panik yapmadan hareket edelim.',
  'Yeşilay Haftası': 'Sağlığımıza zarar veren alışkanlıklardan uzak duralım; zorlandığımızda güvendiğimiz bir yetişkinden destek isteyelim.',
  'Girişimcilik Haftası': 'Sorunlara çözüm üreten fikirler geliştirelim, düşüncelerimizi paylaşalım ve denemekten çekinmeyelim.',
  'Bilim ve Teknoloji Haftası': 'Merak ettiğimiz konuları araştıralım, bilgiyi güvenilir kaynaklardan doğrulayalım ve teknolojiyi üretmek için kullanalım.',
  'Tüketiciyi Koruma Haftası': 'Alışverişte fiyat ve içeriği karşılaştıralım, fişimizi saklayalım ve ihtiyaçlarımızla isteklerimizi ayıralım.',
  'Yaşlılara Saygı Haftası': 'Büyüklerimizi dikkatle dinleyelim, onlarla zaman geçirelim ve ihtiyaç duyduklarında destek olalım.',
  'Orman Haftası': 'Yeşil alanları koruyalım, çöplerimizi doğaya bırakmayalım ve gereksiz kâğıt tüketiminden kaçınalım.',
  'Dünya Su Günü': 'Muslukları gereksiz açık bırakmayalım; suyu okulda ve evde bilinçli kullanalım.',
  'Kütüphaneler Haftası': 'Bir kitap seçip okumaya başlayalım, kütüphane kurallarına uyalım ve kitapları özenle kullanalım.',
  'Kanser Haftası': 'Dengeli beslenelim, hareket edelim, tütün ürünlerinden uzak duralım ve sağlığımızdaki değişiklikleri ailemizle paylaşalım.',
  'Dünya Otizm Farkındalık Günü': 'Farklı iletişim ve davranış biçimlerine saygı gösterelim; arkadaşlarımızı oyunlara ve etkinliklere dahil edelim.',
  'Dünya Sağlık Haftası': 'Ellerimizi doğru yıkayalım, düzenli hareket edelim, dengeli beslenelim ve yeterince uyuyalım.',
  'Turizm Haftası': 'Yaşadığımız çevrenin doğal ve kültürel değerlerini tanıyalım; ziyaret ettiğimiz yerleri temiz bırakalım.',
  'Dünya Kitap Günü': 'İlgimizi çeken bir kitap seçelim, okuduklarımızı bir arkadaşımızla paylaşalım ve kitaplara özen gösterelim.',
  'Trafik ve İlk Yardım Haftası': 'Yaya geçitlerini kullanalım, karşıya geçerken telefonumuza bakmayalım ve acil durumlarda 112’yi doğru bilgilendirelim.',
  'Bilişim Haftası': 'Dijital araçları öğrenmek ve üretmek için kullanalım; kişisel bilgilerimizi paylaşırken dikkatli olalım.',
  'Engelliler Haftası': 'Ortak alanları erişilebilir tutalım, yardım etmeden önce soralım ve hiçbir arkadaşımızı etkinliklerin dışında bırakmayalım.',
  'Müzeler Haftası': 'Bir müze ya da kültürel eser hakkında araştırma yapalım ve ortak mirasımıza zarar verecek davranışlardan kaçınalım.',
  'Etik Günü': 'Doğruyu söyleyelim, emeğe saygı gösterelim, kaynak belirtelim ve kararlarımızın başkalarını nasıl etkilediğini düşünelim.',
  'Hayat Boyu Öğrenme Haftası': 'Merak ettiğimiz yeni bir konu seçelim, soru sormaktan çekinmeyelim ve öğrendiklerimizi günlük yaşamda kullanalım.',
  'Çevre ve İklim Değişikliği Haftası': 'Atıklarımızı ayıralım, tek kullanımlık ürünleri azaltalım ve okulda enerji ile suyu dikkatli kullanalım.',
  'Uluslararası Temiz Hava Günü': 'Havayı kirleten davranışlardan kaçınalım, kısa mesafelerde yürümeyi tercih edelim ve çevremizi temiz tutalım.',
  'İlköğretim Haftası': 'Okul kurallarını birlikte hatırlayalım, yeni arkadaşlarımıza destek olalım ve öğrenme ortamımızı özenle kullanalım.',
  'Hayvanları Koruma Günü': 'Hayvanlara zarar vermeyelim; yardıma muhtaç bir hayvan gördüğümüzde bir yetişkine haber verelim.',
  'Dünya Afet Azaltma Günü': 'Bulunduğumuz yerin acil çıkışlarını öğrenelim, afet çantamızı tanıyalım ve tatbikatları ciddiyetle uygulayalım.',
  'Birleşmiş Milletler Günü': 'Farklı kültürlere saygı gösterelim, anlaşmazlıkları konuşarak çözelim ve barışçıl bir okul ortamına katkı sunalım.',
  'Kızılay Haftası': 'Yardımlaşma çalışmalarına gönüllü katılalım, ihtiyaç sahiplerine karşı duyarlı olalım ve dayanışmayı güçlendirelim.',
  'Lösemili Çocuklar Haftası': 'Tedavi gören arkadaşlarımıza anlayışla yaklaşalım, hijyene dikkat edelim ve doğru bilgiyi güvenilir kaynaklardan öğrenelim.',
  'Organ Bağışı ve Nakli Haftası': 'Organ bağışı hakkında güvenilir kaynaklardan bilgi edinelim; sorularımızı ailemiz ve öğretmenlerimizle konuşalım.',
  'Dünya Çocuk Hakları Günü': 'Haklarımızı ve sorumluluklarımızı öğrenelim, arkadaşlarımızın sınırlarına saygı gösterelim ve haksızlığı bir yetişkine bildirelim.',
  'Ağız ve Diş Sağlığı Haftası': 'Dişlerimizi günde iki kez fırçalayalım, şekerli yiyecekleri sınırlayalım ve diş kontrollerimizi aksatmayalım.',
  'Dünya Madenciler Günü': 'Madencilerin emeğini ve çalışma koşullarını araştırarak iş güvenliğinin neden hayati olduğunu öğrenelim.',
  'İnsan Hakları ve Demokrasi Haftası': 'Farklı görüşleri saygıyla dinleyelim, kimseyi dışlamayalım ve okul kararlarına sorumlu biçimde katılalım.',
  'Tutum, Yatırım ve Türk Malları Haftası': 'İhtiyacımız kadar tüketelim, yerli üretimi tanıyalım ve eşyalarımızı uzun süre kullanmaya özen gösterelim.',
};

function getDate(year, month, day) {
  return new Date(year, month - 1, day);
}

function getWeekStart(year, month, week) {
  return getDate(year, month, 1 + (week - 1) * 7);
}

function getLastWeekdayOfMonth(year, month, weekday) {
  const date = endOfMonth(getDate(year, month, 1));
  while (date.getDay() !== weekday) date.setDate(date.getDate() - 1);
  return date;
}

export function getCalendarEventInterval(event, year) {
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

export function getCalendarTimeline(today) {
  const day = startOfDay(today);
  const years = [day.getFullYear() - 1, day.getFullYear(), day.getFullYear() + 1];
  return years.flatMap(year => CALENDAR_EVENTS.map(event => {
    const interval = getCalendarEventInterval(event, year);
    return {
      ...event,
      year,
      ...interval,
      isActive: isWithinInterval(day, interval),
      startsIn: differenceInCalendarDays(interval.start, day),
      endsIn: differenceInCalendarDays(interval.end, day),
    };
  })).filter(event => event.isActive || !isBefore(event.start, day)).sort((a, b) => {
    if (a.isActive !== b.isActive) return a.isActive ? -1 : 1;
    return a.start - b.start;
  });
}

// Aktif gün ve haftaların hiçbiri diğerinden üstün değildir; tümü sırayla gösterilir.
// Aktif kayıt yoksa yalnızca en yakın tarihte başlayacak kayıtlar gösterilir.
export function getRelevantCalendarEvents(today) {
  const timeline = getCalendarTimeline(today);
  const active = timeline.filter(event => event.isActive);
  if (active.length) return active;
  const nextStart = timeline[0]?.start.getTime();
  return timeline.filter(event => event.start.getTime() === nextStart);
}

export function getCalendarStatusText(event) {
  if (event.isActive) return event.start.getTime() === event.end.getTime() ? 'Bugün' : 'Bu hafta';
  if (event.startsIn === 0) return 'Bugün';
  if (event.startsIn === 1) return 'Yarın';
  return `${event.startsIn} gün kaldı`;
}

export function getCalendarDateText(event) {
  if (event.start.getTime() === event.end.getTime()) return format(event.start, 'd MMMM', { locale: tr });
  if (event.start.getFullYear() === event.end.getFullYear() && event.start.getMonth() === event.end.getMonth()) {
    return `${format(event.start, 'd', { locale: tr })}–${format(event.end, 'd MMMM', { locale: tr })}`;
  }
  return `${format(event.start, 'd MMMM', { locale: tr })}–${format(event.end, 'd MMMM', { locale: tr })}`;
}

export function getCalendarMessage(event) {
  return CALENDAR_EVENT_MESSAGES[event.title] || 'Bu hafta çevremize karşı daha dikkatli ve duyarlı davranalım.';
}

export function getCalendarEventKey(event) {
  return `${event.year}:${event.title}:${event.start.getTime()}`;
}
