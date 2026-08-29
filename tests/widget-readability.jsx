import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import BirthdayWidget, { BirthdayCard } from '../src/components/pano/BirthdayWidget.jsx';
import DutyStaffWidget, { DutyStaffCard } from '../src/components/pano/DutyStaffWidget.jsx';
import CountdownWidget, { CountdownCard } from '../src/components/pano/CountdownWidget.jsx';
import { LessonTimerCard } from '../src/components/pano/LessonTimerWidget.jsx';
import NewsWidget, { NewsCard } from '../src/components/pano/NewsWidget.jsx';
import { getLessonStatus } from '../src/lib/lessonStatus.js';
import { localDayKey } from '../src/lib/widgetContent.js';
import { useWidgetPlayback } from '../src/hooks/useWidgetPlayback.js';
import '../src/index.css';

// Yalnızca bu test sayfasında ağ cevabı taklit edilir; kayıtlı okul verisi kullanılmaz.
let feedMode = 'normal';
const originalFetch = window.fetch;
window.fetch = (input, options) => {
  if (['/api/trt-egitim-news', '/.netlify/functions/trt-egitim-news', 'https://www.trthaber.com/egitim_articles.rss'].includes(input)) {
    if (feedMode === 'error') return Promise.resolve(new Response('', { status: 503 }));
    const item = feedMode === 'empty' ? '' : '<item><guid>test</guid><title>Yerel haber başlığı</title><description>Yerel haber özeti.</description></item>';
    return Promise.resolve(new Response(`<rss><channel>${item}</channel></rss>`));
  }
  return originalFetch(input, options);
};

const sizes = [[309,664],[900,120],[900,600],[400,230],[160,100],[720,64],[230,460],[150,200],[80,48],[300,159],[300,160],[1024,192]];
const stories = [
  { name: 'Kısa', person: 'Örnek Öğrenci', names: ['Örnek Öğretmen'], area: 'Giriş katı', title: 'Okulumuzda bilim şenliği', summary: 'Öğrencilerimiz projelerini tanıttı.', seconds: 65 },
  { name: 'Uzun', person: 'Özge Nur Cumhuriyetçioğlu', names: ['Özge Nur Cumhuriyetçioğlu', 'Mehmet Ali Öğretmenoğlu', 'Ayşegül Yılmaz'], area: 'B Blok İkinci Kat ve Konferans Salonu', title: 'Öğrencilerimizin hazırladığı bilim ve teknoloji projeleri okul şenliğinde ziyaretçilerle buluşuyor', summary: 'Okul genelinde yürütülen çalışmaların tanıtılacağı etkinlikte öğrenciler, öğretmenler ve veliler bir araya gelecek. Katılım sağlayacak sınıflar hazırlıklarını tamamlamalıdır.', seconds: 252000 },
  { name: 'Çok uzun', person: 'Özge Nur Çokuzunbirleşiksoyadörneği', names: Array.from({ length: 12 }, (_, i) => `Öğretmen ${i + 1} — Uzun Ad Soyad`), area: 'Konferans salonu ve bahçe girişindeki danışma noktası', title: Array(7).fill('Okul bilim şenliği hazırlıkları ve öğrenci projeleri hakkında önemli bilgilendirme.').join(' '), summary: Array(9).fill('Tüm katılımcıların programı takip etmesi ve görev alanında bulunması önemlidir.').join(' '), seconds: 3600 },
];
const lessonTimes = [{ lesson_number: 1, start_time: '09:00', end_time: '09:40' }, { lesson_number: 2, start_time: '09:50', end_time: '10:30' }];
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
async function frames(n) { for (let i = 0; i < n; i += 1) await frame(); }
async function settle() {
  let stable = 0;
  for (let i = 0; i < 60; i += 1) {
    await frame();
    const cards = [...document.querySelectorAll('[data-readability-fixture] [data-widget-card], [data-lesson-fixture] [data-widget-card]')];
    const matched = cards.every(card => Number(card.dataset.frameWidth) === card.offsetWidth && Number(card.dataset.frameHeight) === card.offsetHeight &&
      [...card.querySelectorAll('[data-widget-text]')].every(p => Number(p.dataset.fitWidth) === p.parentElement.clientWidth &&
        Number(p.dataset.fitHeight) === p.parentElement.clientHeight && p.style.visibility === 'visible'));
    stable = matched ? stable + 1 : 0;
    if (stable >= 3) return;
  }
  throw new Error('Dış kutu ve metin ölçümleri yerleşmedi');
}
async function waitFor(check, timeout = 22000) {
  const start = Date.now();
  while (!check()) { if (Date.now() - start > timeout) throw new Error('Koşul zaman aşımı'); await delay(80); }
}

function inspect(fixture) {
  const errors = [];
  const root = fixture.querySelector('[data-widget-card]');
  const bounds = root.getBoundingClientRect();
  const texts = [...root.querySelectorAll('[data-widget-text]')];
  texts.forEach(p => {
    const v = p.closest('[data-widget-viewport]'), r = v.getBoundingClientRect();
    const distance = Number(p.dataset.scrollDistance);
    if (!v.clientWidth || !v.clientHeight || !p.clientHeight || p.style.visibility === 'hidden') errors.push(`${p.dataset.channel}: sıfır/ölçülmemiş alan`);
    if (p.scrollWidth > v.clientWidth + 1) errors.push(`${p.dataset.channel}: yatay taşma`);
    if (!distance && p.scrollHeight > v.clientHeight + 1) errors.push(`${p.dataset.channel}: dikey kesilme`);
    if (!distance) {
      const range = document.createRange(); range.selectNodeContents(p);
      const textBounds = range.getBoundingClientRect();
      if (textBounds.top < r.top - 1 || textBounds.bottom > r.bottom + 1) errors.push('Harf üst/alt kenarı kesiliyor');
    }
    if (distance && (Math.abs(distance - (p.scrollHeight - v.clientHeight)) > 1 || !p.classList.contains('pano-announcement-scroll'))) errors.push('Kaydırma eksik');
    if (r.top < bounds.top - 1 || r.bottom > bounds.bottom + 1 || r.left < bounds.left - 1 || r.right > bounds.right + 1) errors.push('Metin alanı kart dışına taşıyor');
    if (['number','timer'].includes(p.dataset.channel) && distance) errors.push('Sayaç kaydırılıyor');
  });
  return { widget: root.dataset.widgetCard, size: fixture.dataset.size, errors, pass: !errors.length,
    fonts: texts.map(p => Number.parseFloat(p.style.fontSize)), distances: texts.map(p => Number(p.dataset.scrollDistance)) };
}

function PlaybackProbe({ items }) {
  const playback = useWidgetPlayback(items, item => item, 80);
  useEffect(() => { playback.onReady(playback.readingKey, 80); }, [playback.readingKey, playback.onReady]);
  return <output data-playback>{playback.current || 'Boş'}</output>;
}

function ReadabilityTest() {
  const [storyIndex, setStoryIndex] = useState(1);
  const [small, setSmall] = useState(false);
  const [running, setRunning] = useState(false);
  const [report, setReport] = useState('Test henüz çalıştırılmadı.');
  const [peopleCount, setPeopleCount] = useState(1);
  const [examCount, setExamCount] = useState(1);
  const [probe, setProbe] = useState(['A']);
  const [newsVersion, setNewsVersion] = useState(0);
  const [lessonCase, setLessonCase] = useState('next');
  const [finished, setFinished] = useState(false);
  const story = stories[storyIndex];
  const run = async () => {
    setRunning(true);
    const results = [];
    const record = (name, pass, detail) => results.push({ name, pass, detail });
    try {
      await document.fonts.ready;
      for (const index of [0,1,2,0]) {
        setStoryIndex(index);
        await delay(250);
        await settle();
        const fixtures = [...document.querySelectorAll('[data-readability-fixture]')];
        const signatures = fixtures.map(() => new Set());
        for (let sample = 0; sample < 6; sample += 1) {
          await frame();
          fixtures.forEach((el, i) => signatures[i].add([...el.querySelectorAll('[data-widget-text]')].map(p => p.style.fontSize).join('|')));
        }
        fixtures.forEach((el, i) => {
          const check = inspect(el);
          if (signatures[i].size > 1) check.errors.push('Kararlı kutuda font değişti');
          const main = el.querySelector('[data-channel="main"]');
          const expected = { birthday: stories[index].person, duty: stories[index].names.join('\n'), countdown: stories[index].title, news: stories[index].title }[check.widget];
          if (expected && main?.textContent !== expected) check.errors.push('Metin eksik/eski');
          if (check.size === '900×600' && ['birthday','duty','news'].includes(check.widget) && index === 0 && check.fonts[check.widget === 'duty' ? 1 : 0] <= 42) check.errors.push('Büyük kutuda font küçük kaldı');
          check.pass = !check.errors.length;
          results.push({ story: stories[index].name, ...check });
        });
        setReport(JSON.stringify(results, null, 2));
      }
      const originalFonts = [...document.querySelectorAll('[data-readability-fixture]')].map(el => inspect(el).fonts.join('|'));
      setSmall(true); await delay(250); await settle();
      document.querySelectorAll('[data-readability-fixture]').forEach(el => results.push({ story: 'Küçülme', ...inspect(el) }));
      setSmall(false); await delay(250); await settle();
      document.querySelectorAll('[data-readability-fixture]').forEach((el,i) => record(`Büyüme ${el.dataset.size}`, inspect(el).fonts.join('|') === originalFonts[i]));

      setStoryIndex(2); await delay(250); await settle();
      const longTexts = [...document.querySelectorAll('[data-readability-fixture] [data-widget-text]')].filter(p => Number(p.dataset.scrollDistance) > 0);
      for (const p of longTexts) {
        p.getAnimations().forEach(a => { a.currentTime = Number(p.dataset.displayMs) - 501; a.pause(); });
      }
      await frame();
      record('Uzun içerikte son satıra erişim', longTexts.length > 0 && longTexts.every(p => Math.abs(p.getBoundingClientRect().bottom - p.parentElement.getBoundingClientRect().bottom) <= 2));
      longTexts.forEach(p => p.getAnimations().forEach(a => { a.currentTime = 0; a.play(); }));

      for (const type of ['lesson','break','before','next','noclass','empty']) {
        setLessonCase(type); await delay(150); await settle();
        document.querySelectorAll('[data-lesson-fixture]').forEach(el => results.push({ story: type, ...inspect(el) }));
      }
      setProbe(['A','B']); await waitFor(() => document.querySelector('[data-playback]').textContent === 'B');
      setProbe(['A']); await frames(2);
      record('Döngü: son kayıttayken liste küçülmesi', document.querySelector('[data-playback]').textContent === 'A');
      setProbe([]); await frames(2); record('Döngü: boş liste', document.querySelector('[data-playback]').textContent === 'Boş');

      setPeopleCount(2); setExamCount(2);
      await waitFor(() => ['birthday','duty'].every(kind => document.querySelector(`[data-live-${kind}] [data-widget-position]`)?.textContent === '2 / 2'));
      setPeopleCount(1); await frames(2);
      record('Gerçek doğum günü ve nöbetçi listesi küçülmesi', ['birthday','duty'].every(kind => document.querySelector(`[data-live-${kind}]`)?.textContent.includes('Birinci')));
      await waitFor(() => document.querySelector('[data-live-countdown] [data-widget-position]')?.textContent === '2 / 2');
      setExamCount(1); await frames(2);
      record('Gerçek geri sayım listesi küçülmesi', document.querySelector('[data-live-countdown]').textContent.includes('Birinci'));
      setFinished(true); await frames(2);
      record('Biten etkinlik yeniden yüklenince mesajı görünür', document.querySelector('[data-live-countdown]').textContent.includes('Etkinlik başladı'));
      setPeopleCount(0); await frames(2);
      record('Boş kişi listeleri', document.querySelector('[data-live-birthday]').textContent.includes('Bugün doğan öğrenci yok') && document.querySelector('[data-live-duty]').textContent.includes('Bugün nöbet yok'));
      for (const mode of ['empty','error','normal']) {
        feedMode = mode; setNewsVersion(v => v + 1); await delay(150); await frames(3);
        const expected = { empty: 'Şu anda haber yok', error: 'Haberler alınamadı', normal: 'Yerel haber başlığı' }[mode];
        record(`RSS ${mode}`, document.querySelector('[data-live-news]').textContent.includes(expected));
      }
      const passed = results.filter(item => item.pass).length;
      setReport(`${passed === results.length ? 'PASS' : 'FAIL'}: ${passed}/${results.length} kontrol\n${JSON.stringify(results, null, 2)}`);
    } catch (error) { setReport(`ERROR: ${error.stack}\n${JSON.stringify(results, null, 2)}`); }
    finally { setRunning(false); }
  };
  const today = localDayKey();
  const people = Array.from({ length: peopleCount }, (_, i) => ({ id: String(i), name: i ? 'İkinci Öğrenci' : 'Birinci Öğrenci', birth_date: today,
    teacher_name: i ? 'İkinci Öğretmen' : 'Birinci Öğretmen', date: today, area: i ? 'Üst kat' : 'Alt kat' }));
  const exams = Array.from({ length: examCount }, (_, i) => ({ name: i ? 'İkinci etkinlik' : 'Birinci etkinlik', date: finished ? `${today}T00:00:00` : '2099-01-01T09:00:00', finished_message: 'Etkinlik başladı' }));
  const caseDate = { lesson: new Date(2026,7,28,9,10), break: new Date(2026,7,28,9,45), before: new Date(2026,7,28,8), next: new Date(2026,7,28,11), noclass: new Date(2026,7,29,9) }[lessonCase];
  return <main style={{ padding: 20, background: '#e8eaf0', minHeight: '100vh' }}>
    <h1 style={{ fontSize: 24, fontWeight: 800 }}>Beş widget — okunurluk ve içerik güvenliği</h1>
    <p>Gerçek bileşenler, yerel örnekler. Okul verisi ve kayıtlı pano düzeni kullanılmaz.</p>
    <div style={{ display:'flex', gap:8, margin:'12px 0' }}>
      {stories.map((item,i) => <button key={item.name} disabled={running} onClick={() => setStoryIndex(i)} style={{ padding:8, background:'white' }}>{item.name}</button>)}
      <button disabled={running} onClick={run} style={{ padding:8, background:'#1d4ed8', color:'white' }}>{running ? 'Test çalışıyor…' : 'Testleri çalıştır'}</button>
    </div>
    <pre aria-label="Test sonucu" style={{ maxHeight:160, overflow:'auto', background:'white', padding:10 }}>{report}</pre>
    {sizes.map(([w,h]) => <section key={`${w}x${h}`} style={{ marginTop:20 }}><h2>{w} × {h}</h2>
      <div style={{ display:'flex', gap:12, flexWrap:'wrap' }}>
        {[
          <BirthdayCard key="birthday" name={story.person} />,
          <DutyStaffCard key="duty" area={story.area} names={story.names} />,
          <CountdownCard key="countdown" name={story.title} remaining={{ days:26423, hours:23, minutes:59, seconds:59 }} />,
          <LessonTimerCard key="lesson" status={{ type:'next',label:'Dersler Bitti',sublabel:'Pazartesi 1. derse kalan',remaining:story.seconds,color:'#475569',bg:'#f8fafc' }} />,
          <NewsCard key="news" item={{ title:story.title, summary:story.summary, image:'/icon-192.png' }} />,
        ].map(card => <div key={card.key} data-readability-fixture data-size={`${w}×${h}`} style={{ width:small ? Math.max(80,w/2) : w, height:small ? Math.max(48,h/2) : h }}>{card}</div>)}
      </div>
    </section>)}
    <h2>Ders durumları</h2>
    <div style={{ display:'flex', gap:10 }}>{[[160,100],[720,64],[309,664]].map(([w,h]) => <div key={w} data-lesson-fixture data-size={`${w}×${h}`} style={{ width:w,height:h }}>
      <LessonTimerCard status={getLessonStatus(lessonCase === 'empty' ? [] : lessonTimes, caseDate)} />
    </div>)}</div>
    <h2>Gerçek veri döngüleri</h2><PlaybackProbe items={probe} />
    <div style={{ display:'flex',gap:12,flexWrap:'wrap' }}>
      <div data-live-birthday style={{width:400,height:230}}><BirthdayWidget birthdays={people} settings={{}} /></div>
      <div data-live-duty style={{width:400,height:230}}><DutyStaffWidget dutyStaff={people} /></div>
      <div data-live-countdown style={{width:400,height:230}}><CountdownWidget key={finished ? 'finished' : 'future'} settings={{exams}} /></div>
      <div data-live-news style={{width:400,height:230}}><NewsWidget key={newsVersion} /></div>
    </div>
  </main>;
}
const root = createRoot(document.getElementById('root'));
root.render(<React.StrictMode><ReadabilityTest /></React.StrictMode>);
if (import.meta.hot) import.meta.hot.dispose(() => { root.unmount(); window.fetch = originalFetch; });
