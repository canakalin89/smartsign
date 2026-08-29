import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { useContainerScale } from '../src/hooks/useContainerScale.jsx';
import LessonTimerWidget from '../src/components/pano/LessonTimerWidget.jsx';
import { CalendarCard } from '../src/components/pano/CalendarWidget.jsx';
import CountdownWidget from '../src/components/pano/CountdownWidget.jsx';
import AnnouncementsWidget from '../src/components/pano/AnnouncementsWidget.jsx';
import AtaturkWidget from '../src/components/pano/AtaturkWidget.jsx';
import BirthdayWidget from '../src/components/pano/BirthdayWidget.jsx';
import DutyStaffWidget from '../src/components/pano/DutyStaffWidget.jsx';
import CustomWidget from '../src/components/pano/CustomWidget.jsx';
import SlideShow from '../src/components/pano/SlideShow.jsx';
import NewsWidget from '../src/components/pano/NewsWidget.jsx';
import { getCalendarEventKey, getRelevantCalendarEvents } from '../src/lib/calendarEvents.js';
import '../src/index.css';

// Gerçek okul verisi, localStorage veya dış API kullanmayan tarayıcı regresyonu.
const today = new Date();
const date = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
const settings = {
  lesson_times: [{ lesson_number: 1, start_time: '09:00', end_time: '09:40' }],
  exams: [{ name: 'Örnek etkinlik', date: '2099-01-01T09:00:00' }],
};
const calendarItems = getRelevantCalendarEvents(new Date(2026, 2, 22, 12));

// Haber widget'ı da gerçek bileşenle test edilir; yalnızca RSS yanıtı yereldir.
let emptyNews = false;
const originalFetch = window.fetch;
window.fetch = (input, options) => {
  if (input === '/api/trt-egitim-news') {
    const item = emptyNews ? '' : '<item><guid>test</guid><title>Örnek okul haberi</title><description>Öğrencilerimiz okul etkinliğine katıldı.</description><enclosure url="/icon-192.png" type="image/png" /></item>';
    return Promise.resolve(new Response(`<rss version="2.0"><channel>${item}</channel></rss>`, {
      headers: { 'Content-Type': 'application/rss+xml' },
    }));
  }
  return originalFetch(input, options);
};

function MeasurementProbe() {
  const { ref, width, height, px } = useContainerScale();
  const padding = Math.min(20, Math.max(10, Math.round(Math.min(width || 400, height || 230) / 18)));
  return (
    <div ref={ref} data-probe data-width={width} data-height={height}
      style={{ width: '100%', height: '100%', boxSizing: 'border-box', padding, border: '3px solid #64748b', overflow: 'hidden' }}>
      <span style={{ fontSize: px(12) }}>Ölçülen dış kutu: {width} × {height}</span>
    </div>
  );
}

const nextFrame = () => new Promise(resolve => requestAnimationFrame(resolve));
async function frames(count) {
  for (let index = 0; index < count; index += 1) await nextFrame();
}

function styleSignature(root) {
  // Animasyon, saat ve haber metni değil; ölçek hesabının ürettiği geometriler.
  return JSON.stringify([root, ...root.querySelectorAll('[style], svg')].map(el => ({
    tag: el.tagName,
    font: el.style.fontSize,
    width: el.style.width,
    height: el.style.height,
    padding: el.style.padding,
    paddingTop: el.style.paddingTop,
    paddingRight: el.style.paddingRight,
    paddingBottom: el.style.paddingBottom,
    paddingLeft: el.style.paddingLeft,
    svgWidth: el.tagName.toLowerCase() === 'svg' ? el.getAttribute('width') : null,
    svgHeight: el.tagName.toLowerCase() === 'svg' ? el.getAttribute('height') : null,
  })));
}

function ResizeTest() {
  const [size, setSize] = useState({ width: 400, height: 230 });
  const [mode, setMode] = useState('normal');
  const [empty, setEmpty] = useState(false);
  const [running, setRunning] = useState(false);
  const [report, setReport] = useState('Test henüz çalıştırılmadı.');

  const run = async () => {
    setRunning(true);
    const results = [];
    try {
      // Önceki content-box/padding döngüsünü özellikle tetikleyen 230 ve 210 px.
      // Küçülme, büyüme, dar/yatay mod ve boş/dolu içerik geçişleri de kapsanır.
      const cases = [
        [400, 230, 'normal', false], [400, 210, 'normal', false],
        [280, 160, 'normal', false], [330, 300, 'tall', false],
        [720, 150, 'wide', false], [230, 300, 'tall', false],
        [400, 230, 'normal', true], [400, 230, 'normal', false],
        [400.4, 230.4, 'normal', false], [400.6, 230.6, 'normal', false],
        [360, 134, 'compactWide', false], [360, 136, 'normal', false],
        [400, 230, 'normal', false],
      ];
      for (const [width, height, layoutMode, isEmpty] of cases) {
        setSize({ width, height });
        setMode(layoutMode);
        emptyNews = isEmpty;
        setEmpty(isEmpty);
        await frames(30);
        const widgets = [...document.querySelectorAll('[data-fixture]')];
        const signatures = widgets.map(() => new Set());
        let matchingMeasurements = true;
        for (let sample = 0; sample < 24; sample += 1) {
          await nextFrame();
          const probe = document.querySelector('[data-probe]');
          matchingMeasurements &&= Number(probe.dataset.width) === probe.offsetWidth
            && Number(probe.dataset.height) === probe.offsetHeight;
          widgets.forEach((widget, index) => signatures[index].add(styleSignature(widget)));
        }
        const unstable = widgets.filter((_, index) => signatures[index].size > 1).map(widget => widget.dataset.fixture);
        const lessonIcons = document.querySelectorAll('[data-fixture="Ders Saati"] svg');
        const lessonIconWidth = lessonIcons[lessonIcons.length - 1]?.getBoundingClientRect().width || 0;
        results.push({ size: `${width}×${height}`, mode: layoutMode, empty: isEmpty,
          pass: matchingMeasurements && unstable.length === 0, matchingMeasurements, unstable, lessonIconWidth });
        setReport(JSON.stringify(results, null, 2));
      }
      const passed = results.filter(result => result.pass).length;
      const responsive = results[0].lessonIconWidth > results[2].lessonIconWidth
        && results[0].lessonIconWidth === results[results.length - 1].lessonIconWidth;
      setReport(`${passed === results.length && responsive ? 'PASS' : 'FAIL'}: ${passed}/${results.length} senaryo; küçülme/büyüme: ${responsive ? 'PASS' : 'FAIL'}\n${JSON.stringify(results, null, 2)}`);
    } catch (error) {
      setReport(`ERROR: ${error.stack || error.message}`);
    } finally {
      setRunning(false);
    }
  };

  const fixtures = [
    ['Ölçüm', <MeasurementProbe key="probe" />],
    ['Ders Saati', <LessonTimerWidget key="lesson" settings={empty ? {} : settings} layoutMode={mode} />],
    ['Belirli Günler', <CalendarCard key="calendar" event={calendarItems[0]} nextEvent={calendarItems[1]}
      position={1} total={calendarItems.length} readingKey={getCalendarEventKey(calendarItems[0])} layoutMode={mode} />],
    ['Geri Sayım', <CountdownWidget key="countdown" settings={empty ? {} : settings} layoutMode={mode} />],
    ['Duyuru', <AnnouncementsWidget key="announcements" layoutMode={mode} announcements={empty ? [] : [{ id: 'test', content: 'Örnek okul duyurusu. Uzun metinler de kutuya sığmalı.', is_active: true }]} />],
    ['Atatürk', <AtaturkWidget key="ataturk" layoutMode={mode} />],
    ['Doğum Günü', <BirthdayWidget key="birthday" settings={{}} birthdays={empty ? [] : [{ id: 'test', name: 'Örnek Öğrenci', birth_date: date }]} />],
    ['Nöbet', <DutyStaffWidget key="duty" layoutMode={mode} dutyStaff={empty ? [] : [{ id: 'test', teacher_name: 'Örnek Öğretmen', area: 'Giriş katı', date }]} />],
    ['Özel Modül', <CustomWidget key="custom" module={empty ? null : { title: 'Örnek modül', html: '<p>Yerel test içeriği</p>' }} />],
    ['Slayt', <SlideShow key="slide" slides={empty ? [] : [{ id: 'test', title: 'Örnek slayt', image_url: '/icon-192.png' }]} />],
    ['Haberler', <NewsWidget key={`news-${empty}`} layoutMode={mode} />],
  ];

  return (
    <main className="p-6 bg-slate-100 min-h-screen">
      <h1 className="text-2xl font-bold">Widget ölçüm regresyon testi</h1>
      <p>Boyut sabitlenince yazı, simge ve iç boşluklar da sabit kalmalı.</p>
      <div className="my-4 flex gap-4 items-center">
        <label>Genişlik <input aria-label="Genişlik" type="number" min="150" max="900" value={size.width} disabled={running}
          onChange={event => setSize(prev => ({ ...prev, width: Number(event.target.value) }))} /></label>
        <label>Yükseklik <input aria-label="Yükseklik" type="number" min="120" max="600" value={size.height} disabled={running}
          onChange={event => setSize(prev => ({ ...prev, height: Number(event.target.value) }))} /></label>
        <button style={{ background: '#1d4ed8', color: 'white', padding: '8px 16px', borderRadius: 6 }} disabled={running} onClick={run}>
          {running ? 'Test çalışıyor…' : 'Testleri çalıştır'}
        </button>
      </div>
      <pre aria-label="Test sonucu" className="bg-white p-3 max-h-64 overflow-auto mb-4">{report}</pre>
      <div className="flex flex-wrap gap-5 items-start">
        {fixtures.map(([name, component]) => (
          <section key={name}>
            <h2 className="font-bold">{name}</h2>
            <div data-fixture={name} style={{ ...size, position: 'relative', overflow: 'hidden', background: 'white' }}>{component}</div>
          </section>
        ))}
      </div>
    </main>
  );
}

const root = createRoot(document.getElementById('root'));
root.render(<React.StrictMode><ResizeTest /></React.StrictMode>);
if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    root.unmount();
    window.fetch = originalFetch;
  });
}
