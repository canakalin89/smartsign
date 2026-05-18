import { panoApi } from '@/api/localClient';

const INITIAL_CONTENT_KEY = 'pikselpano_initial_content_v1';

function todayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function dateAfter(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function birthdayToday(yearOffset = 12) {
  const now = new Date();
  const y = now.getFullYear() - yearOffset;
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function slideSvg(title, subtitle, bg, accent) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">
      <rect width="1600" height="900" fill="${bg}"/>
      <rect x="96" y="96" width="1408" height="708" rx="36" fill="rgba(255,255,255,0.88)"/>
      <rect x="96" y="96" width="18" height="708" fill="${accent}"/>
      <text x="158" y="382" font-family="Arial, sans-serif" font-size="82" font-weight="800" fill="#172033">${title}</text>
      <text x="162" y="482" font-family="Arial, sans-serif" font-size="42" font-weight="500" fill="#475569">${subtitle}</text>
      <text x="162" y="674" font-family="Arial, sans-serif" font-size="30" font-weight="700" fill="${accent}">PikselPano Dijital Pano</text>
    </svg>
  `;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

async function isEmpty(entityName) {
  const rows = await panoApi.entities[entityName].list(undefined, 1, 0);
  return rows.length === 0;
}

export async function ensureInitialContent() {
  if (localStorage.getItem(INITIAL_CONTENT_KEY) === 'done') return false;

  let created = false;
  const today = todayISO();

  if (await isEmpty('SchoolSettings')) {
    await panoApi.entities.SchoolSettings.create({
      school_name: 'Atatürk Ortaokulu',
      header_subtitle: '2025-2026 Eğitim Öğretim Yılı',
      marquee_text: [
        'Okulumuza hoş geldiniz. Güncel duyurular için panoyu takip ediniz.',
        'Ders giriş ve çıkış saatlerinde koridorlarda düzenli hareket edelim.',
        'Bugünün nöbetçi öğretmenleri ve etkinlikleri panoda güncellenmiştir.',
      ].join('\n'),
      marquee_speed: 5,
      marquee_bg_color: '#1e3a5f',
      marquee_text_color: '#ffffff',
      marquee_padding_y: 14,
      marquee_font_size: 18,
      slide_interval: 7,
      weather_city: 'Ankara',
      weather_district: 'Çankaya',
      weather_theme_header: true,
      exams: [
        { name: 'LGS Deneme Sınavı', date: dateAfter(18), finished_message: 'Deneme sınavı başladı' },
        { name: '2. Dönem Ortak Yazılıları', date: dateAfter(42) },
      ],
      lesson_times: [
        { lesson_number: 1, start_time: '08:40', end_time: '09:20' },
        { lesson_number: 2, start_time: '09:30', end_time: '10:10' },
        { lesson_number: 3, start_time: '10:20', end_time: '11:00' },
        { lesson_number: 4, start_time: '11:10', end_time: '11:50' },
        { lesson_number: 5, start_time: '12:40', end_time: '13:20' },
        { lesson_number: 6, start_time: '13:30', end_time: '14:10' },
        { lesson_number: 7, start_time: '14:20', end_time: '15:00' },
        { lesson_number: 8, start_time: '15:10', end_time: '15:50' },
      ],
    });
    created = true;
  }

  if (await isEmpty('Announcement')) {
    await panoApi.entities.Announcement.bulkCreate([
      { content: 'Bugün 6. sınıflar için rehberlik çalışması 3. ders saatinde konferans salonunda yapılacaktır.', is_active: true, priority: 'important' },
      { content: 'Kütüphane haftası etkinlikleri kapsamında kitap değişim standı öğle arasında giriş katta açık olacaktır.', is_active: true, priority: 'normal' },
      { content: 'Okul spor takımı seçmeleri cuma günü saat 15.30’da spor salonunda yapılacaktır.', is_active: true, priority: 'normal' },
    ]);
    created = true;
  }

  if (await isEmpty('DutyStaff')) {
    await panoApi.entities.DutyStaff.bulkCreate([
      { area: 'Bahçe', teacher_name: 'Ayşe Demir', date: today },
      { area: 'Giriş Kat', teacher_name: 'Mehmet Kaya', date: today },
      { area: '1. Kat', teacher_name: 'Elif Yılmaz', date: today },
      { area: '2. Kat', teacher_name: 'Canan Şahin', date: today },
    ]);
    created = true;
  }

  if (await isEmpty('SchoolBirthday')) {
    await panoApi.entities.SchoolBirthday.bulkCreate([
      { name: 'Zeynep Aydın', birth_date: birthdayToday(11), role: 'student' },
      { name: 'Efe Arslan', birth_date: birthdayToday(12), role: 'student' },
    ]);
    created = true;
  }

  if (await isEmpty('Slide')) {
    await panoApi.entities.Slide.bulkCreate([
      {
        title: 'Bilim Şenliği Hazırlıkları',
        image_url: slideSvg('Bilim Şenliği', 'Projelerinizi danışman öğretmenlerinize teslim etmeyi unutmayın.', '#dbeafe', '#2563eb'),
        media_type: 'image',
        fit_mode: 'cover',
        is_active: true,
        order: 1,
      },
      {
        title: 'Okuma Saati',
        image_url: slideSvg('Okuma Saati', 'Her çarşamba 20 dakika sessiz okuma etkinliği yapılacaktır.', '#dcfce7', '#15803d'),
        media_type: 'image',
        fit_mode: 'cover',
        is_active: true,
        order: 2,
      },
      {
        title: 'Güvenli İnternet',
        image_url: slideSvg('Güvenli İnternet', 'Kişisel bilgilerinizi paylaşmayın, şüpheli bağlantılara tıklamayın.', '#fef3c7', '#b45309'),
        media_type: 'image',
        fit_mode: 'cover',
        is_active: true,
        order: 3,
      },
    ]);
    created = true;
  }

  localStorage.setItem(INITIAL_CONTENT_KEY, 'done');
  return created;
}
