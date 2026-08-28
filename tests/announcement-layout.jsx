import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import AnnouncementsWidget, { AnnouncementCard } from '../src/components/pano/AnnouncementsWidget.jsx';
import '../src/index.css';

const sizes = [[309, 664], [900, 120], [900, 600], [400, 230], [160, 100], [720, 64], [230, 460], [150, 200], [80, 48], [300, 159], [300, 160], [1024, 192]];
const stories = [
  { name: 'Kısa', text: 'Bugün kitap okuma saati var.' },
  { name: 'Uzun', text: 'Bugün 6. sınıflar için rehberlik çalışması 3. ders saatinde konferans salonunda yapılacaktır.' },
  { name: '143 karakter', text: 'Öğrencilerimizin bilim şenliği hazırlıkları için cuma günü saat 14.30’da konferans salonunda yapılacak toplantıya katılmaları önemle duyurulur.' },
  { name: 'Satırlı', text: 'ÖNEMLİ DUYURU\nToplantı: Konferans salonu\nSaat: 14.30\nTüm sınıf temsilcileri davetlidir.' },
  { name: 'Uzun kelime', text: 'Başvuru: https://okul.example/etkinlikler/ogrenci-bilim-senligi-katilim-basvurusu-2026' },
  { name: 'Tekrar kısa', text: 'Bugün kitap okuma saati var.' },
];
const longText = Array(12).fill('Önemli toplantı duyurusu: tüm sınıf temsilcileri konferans salonuna davetlidir.').join(' ') + ' SON SATIR.';
const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
async function frames(count) { for (let i = 0; i < count; i += 1) await frame(); }

function inspect(fixture, content) {
  const p = fixture.querySelector('[data-announcement-text]');
  const viewport = fixture.querySelector('[data-announcement-viewport]');
  const errors = [];
  const distance = Number(p?.dataset.scrollDistance);
  if (p?.textContent !== content) errors.push('Metin eksik veya önceki duyuru kaldı');
  if (!viewport?.clientHeight || !p?.clientHeight) errors.push('Sıfır metin alanı');
  if (p && viewport) {
    if (p.scrollWidth > viewport.clientWidth + 1) errors.push('Yatay taşma');
    if (!distance && p.scrollHeight > viewport.clientHeight + 1) errors.push('Metin kesiliyor');
    if (distance && Math.abs(distance - (p.scrollHeight - viewport.clientHeight)) > 1) errors.push('Kaydırma mesafesi hatalı');
    if (distance && !p.classList.contains('pano-announcement-scroll')) errors.push('Uzun metin kaymıyor');
    if (p.firstChild?.nodeType === Node.TEXT_NODE && viewport.clientWidth >= 140) {
      for (const match of content.matchAll(/\S+/gu)) {
        if (match[0].length > 24 || /[:/@_]/u.test(match[0])) continue;
        const range = document.createRange();
        range.setStart(p.firstChild, match.index);
        range.setEnd(p.firstChild, match.index + match[0].length);
        if (range.getClientRects().length > 1) { errors.push('Normal sözcük harflerinden bölündü'); break; }
      }
    }
  }
  return { size: fixture.dataset.size, font: Number.parseFloat(p?.style.fontSize), distance, errors, pass: !errors.length };
}

function AnnouncementTest() {
  const [storyIndex, setStoryIndex] = useState(1);
  const [running, setRunning] = useState(false);
  const [report, setReport] = useState('Test henüz çalıştırılmadı.');
  const [cycle, setCycle] = useState(false);
  const [liveList, setLiveList] = useState([]);
  const story = stories[storyIndex];
  const run = async () => {
    setRunning(true);
    const results = [];
    try {
      for (let index = 0; index < stories.length; index += 1) {
        setStoryIndex(index);
        await delay(500);
        await frames(12);
        const fixtures = [...document.querySelectorAll('[data-announcement-fixture]')];
        const signatures = fixtures.map(() => new Set());
        for (let n = 0; n < 20; n += 1) {
          await frame();
          fixtures.forEach((el, i) => {
            const p = el.querySelector('[data-announcement-text]');
            signatures[i].add(`${p?.style.fontSize}|${p?.clientHeight}|${p?.dataset.scrollDistance}`);
          });
        }
        fixtures.forEach((el, i) => {
          const check = inspect(el, stories[index].text);
          if (signatures[i].size !== 1) check.errors.push('Sabit kutuda yazı boyutu oynuyor');
          if (check.size === '900×600' && check.font <= 32) check.errors.push('Büyük kutuda yazı küçük kaldı');
          if (check.size === '309×664' && check.font <= 28) check.errors.push('Dikey kutuda alan kullanılmadı');
          check.pass = !check.errors.length;
          results.push({ story: stories[index].name, ...check });
        });
        setReport(JSON.stringify(results, null, 2));
      }
      // Aynı kısa metne dönüldüğünde eski uzun duyurunun küçük fontu kalmamalı.
      results.slice(0, sizes.length).forEach((first, i) => {
        const last = results[results.length - sizes.length + i];
        if (first.font !== last.font) { last.errors.push('Geçiş sonrası font geri büyümedi'); last.pass = false; }
      });
      const longFixture = document.querySelector('[data-long-fixture]');
      const longCheck = inspect(longFixture, longText);
      const longP = longFixture.querySelector('[data-announcement-text]');
      const viewport = longFixture.querySelector('[data-announcement-viewport]');
      if (!longCheck.distance || Number(longP.dataset.displayMs) <= 10000) longCheck.errors.push('Uzun metin için okuma süresi uzamadı');
      // Test animasyonu sona götürür; gerçek süre/hız ayrıca saf fonksiyon testindedir.
      const animations = longP.getAnimations();
      animations.forEach(animation => { animation.currentTime = Number(longP.dataset.displayMs) - 501; animation.pause(); });
      await frame();
      if (Math.abs(longP.getBoundingClientRect().bottom - viewport.getBoundingClientRect().bottom) > 2) longCheck.errors.push('Son satıra ulaşılamadı');
      animations.forEach(animation => { animation.currentTime = 0; animation.play(); });
      longCheck.pass = !longCheck.errors.length;
      results.push({ story: 'Uzun kayıt son satır', ...longCheck });
      const count = results.filter(item => item.pass).length;
      setReport(`${count === results.length ? 'PASS' : 'FAIL'}: ${count}/${results.length} senaryo\n${JSON.stringify(results, null, 2)}`);
    } catch (error) { setReport(`ERROR: ${error.stack || error.message}`); }
    finally { setRunning(false); }
  };
  return (
    <main style={{ padding: 24, background: '#e8eaf0', minHeight: '100vh', color: '#172536' }}>
      <h1 style={{ fontSize: 24, fontWeight: 800 }}>Duyuru — okunurluk ve geçiş testi</h1>
      <p>Gerçek widget kullanılır; okul verisi ve kayıtlı yerleşimler değiştirilmez.</p>
      <div style={{ display: 'flex', gap: 8, margin: '16px 0', flexWrap: 'wrap' }}>
        {stories.map((item, i) => <button key={i} disabled={running} onClick={() => setStoryIndex(i)} style={{ padding: 8, background: i === storyIndex ? '#fbbf24' : 'white' }}>{item.name}</button>)}
        <button disabled={running} onClick={run} style={{ padding: 8, background: '#1d4ed8', color: 'white' }}>{running ? 'Test çalışıyor…' : 'Testleri çalıştır'}</button>
      </div>
      <pre aria-label="Test sonucu" style={{ background: 'white', padding: 12, maxHeight: 160, overflow: 'auto' }}>{report}</pre>
      <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', alignItems: 'flex-start', marginTop: 16 }}>
        {sizes.map(([width, height]) => <section key={`${width}x${height}`}>
          <h2>{width} × {height}</h2>
          <div data-announcement-fixture data-size={`${width}×${height}`} style={{ width, height }}>
            <AnnouncementCard content={story.text} messageKey={storyIndex} position={storyIndex + 1} total={stories.length} />
          </div>
        </section>)}
      </div>
      <h2 style={{ marginTop: 24 }}>Uzun eski kayıt — kesilmeden yavaş kaydırma</h2>
      <div data-long-fixture style={{ width: 260, height: 180 }}><AnnouncementCard content={longText} /></div>
      <h2 style={{ marginTop: 24 }}>Gerçek 10 saniyelik duyuru döngüsü</h2>
      <button onClick={() => setCycle(prev => !prev)} style={{ background: 'white', padding: 8 }}>Döngüyü başlat / durdur</button>
      <div data-cycle-fixture style={{ width: 500, height: 230 }}>{cycle && <AnnouncementsWidget announcements={[
        { id: 'short', content: stories[0].text, created_date: '2026-08-29', is_active: true },
        { id: 'long', content: stories[1].text, created_date: '2026-08-28', is_active: true },
        { id: 'inactive', content: 'BU METİN GÖSTERİLMEMELİ', is_active: false },
      ]} />}</div>
      <h2>Boş liste → dolu liste → içerik güncelleme</h2>
      <button onClick={() => setLiveList([{ id: 'same', content: stories[0].text }])} style={{ padding: 8 }}>Duyuru ekle</button>
      <button onClick={() => setLiveList([{ id: 'same', content: stories[1].text }])} style={{ padding: 8 }}>Aynı duyuruyu güncelle</button>
      <button onClick={() => setLiveList([])} style={{ padding: 8 }}>Listeyi boşalt</button>
      <div data-list-fixture style={{ width: 400, height: 230 }}><AnnouncementsWidget announcements={liveList} /></div>
    </main>
  );
}
const root = createRoot(document.getElementById('root'));
root.render(<React.StrictMode><AnnouncementTest /></React.StrictMode>);
if (import.meta.hot) import.meta.hot.dispose(() => root.unmount());
