import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import AtaturkWidget, { AtaturkCard } from '../src/components/pano/AtaturkWidget.jsx';
import '../src/index.css';

// Aynı üretim kartı kullanılır; tarih, okul verisi ve localStorage değiştirilmez.
const sizes = [
  [468, 126], [309, 294], [230, 294], [720, 64], [160, 100], [420, 420],
  [230, 460], [800, 300], [330, 230], [150, 200], [200, 159], [200, 160],
];
const stories = [
  { name: 'Normal gün', message: 'Hayatta en hakiki mürşit ilimdir.' },
  { name: 'Uzun söz', message: 'Ey Türk gençliği! Birinci vazifen, Türk istiklalini, Türk Cumhuriyetini ilelebet muhafaza ve müdafaa etmektir.' },
  { name: 'En uzun söz', message: 'Eğitimdir ki bir milleti ya hür, bağımsız, şanlı, yüksek bir topluluk halinde yaşatır; ya da esaret ve sefalete terk eder.' },
  { name: '30 Ağustos', message: '30 Ağustos Zafer Bayramımız kutlu olsun.', national: true },
  { name: '19 Mayıs', message: "19 Mayıs Atatürk'ü Anma, Gençlik ve Spor Bayramımız kutlu olsun.", national: true },
];
const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
async function frames(count) {
  for (let i = 0; i < count; i += 1) await frame();
}
const within = (inner, outer) => inner.left >= outer.left - 1 && inner.top >= outer.top - 1
  && inner.right <= outer.right + 1 && inner.bottom <= outer.bottom + 1;

function inspectCard(fixture, expectedMessage, national) {
  const card = fixture.querySelector('[data-ataturk-layout]');
  const img = fixture.querySelector('[data-ataturk-portrait]');
  const photo = fixture.querySelector('[data-ataturk-photo]');
  const content = fixture.querySelector('[data-ataturk-content]');
  const message = fixture.querySelector('[data-ataturk-message]');
  const errors = [];
  if (!img?.complete || !img.naturalWidth) errors.push('Fotoğraf yüklenmedi');
  if (!message || !message.textContent.includes(expectedMessage)) errors.push('Yeni metin gösterilmiyor');
  if (!message || message.clientHeight < 1 || message.clientWidth < 1) errors.push('Metin alanı boş');
  if (message && (message.scrollHeight > message.clientHeight + 1 || message.scrollWidth > message.clientWidth + 1)) errors.push('Metin taşıyor');
  if (message && !within(message.getBoundingClientRect(), content.getBoundingClientRect())) errors.push('Metin alan dışında');
  if (img?.naturalWidth) {
    const imageBox = img.getBoundingClientRect();
    const photoBox = photo.getBoundingClientRect();
    const textBox = content.getBoundingClientRect();
    if (!within(imageBox, photoBox)) errors.push('Portre fotoğraf alanı dışında');
    if (Math.min(photoBox.right, textBox.right) - Math.max(photoBox.left, textBox.left) > 1
      && Math.min(photoBox.bottom, textBox.bottom) - Math.max(photoBox.top, textBox.top) > 1) errors.push('Fotoğraf ve metin çakışıyor');
    // Kaynak görseller üzerinde başı/yüzü kapsayan güvenli dikdörtgenler.
    const face = national ? [240, 142, 450, 408] : [85, 8, 348, 370];
    const scale = Math.max(imageBox.width / img.naturalWidth, imageBox.height / img.naturalHeight);
    const cropX = (img.naturalWidth * scale - imageBox.width) / 2;
    if (img.style.objectPosition !== '50% 0%' || face[0] * scale - cropX < -1
      || face[2] * scale - cropX > imageBox.width + 1 || face[3] * scale > imageBox.height + 1) errors.push('Baş/yüz kadraj dışında');
  }
  return { size: fixture.dataset.size, layout: card?.dataset.ataturkLayout,
    font: message?.style.fontSize, textHeight: message?.clientHeight, errors, pass: errors.length === 0 };
}

function LayoutTest() {
  const [storyIndex, setStoryIndex] = useState(3);
  const [running, setRunning] = useState(false);
  const [report, setReport] = useState('Test henüz çalıştırılmadı.');
  const story = stories[storyIndex];

  const run = async () => {
    setRunning(true);
    const results = [];
    try {
      // Aynı kartlar yeniden mount edilmez: söz ve görsel geçişleri de sınanır.
      for (let index = 0; index < stories.length; index += 1) {
        setStoryIndex(index);
        await frames(50);
        const fixtures = [...document.querySelectorAll('[data-size]')];
        await Promise.all(fixtures.map(async el => {
          const img = el.querySelector('[data-ataturk-portrait]');
          if (img && !img.complete) await img.decode();
        }));
        const signatures = fixtures.map(() => new Set());
        for (let sample = 0; sample < 24; sample += 1) {
          await frame();
          fixtures.forEach((el, i) => {
            const p = el.querySelector('[data-ataturk-message]');
            signatures[i].add(`${p?.style.fontSize}|${p?.clientWidth}|${p?.clientHeight}`);
          });
        }
        const checks = fixtures.map((el, i) => {
          const check = inspectCard(el, stories[index].message, Boolean(stories[index].national));
          if (signatures[i].size !== 1) { check.errors.push('Sabit ölçüde metin oynuyor'); check.pass = false; }
          return { story: stories[index].name, ...check };
        });
        results.push(...checks);
        setReport(JSON.stringify(results, null, 2));
      }
      const passed = results.filter(result => result.pass).length;
      setReport(`${passed === results.length ? 'PASS' : 'FAIL'}: ${passed}/${results.length} senaryo\n${JSON.stringify(results, null, 2)}`);
    } catch (error) {
      setReport(`ERROR: ${error.stack || error.message}`);
    } finally {
      setRunning(false);
    }
  };

  return (
    <main style={{ padding: 24, background: '#e8eaf0', minHeight: '100vh', color: '#172536' }}>
      <h1 style={{ fontSize: 24, fontWeight: 800 }}>Atatürk Köşesi — ölçü ve kadraj testi</h1>
      <p>Yüz kadrajda, fotoğraf ve metin ayrı alanlarda; sözler taşmadan ve titremeden görünmeli.</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, margin: '16px 0' }}>
        {stories.map((item, index) => (
          <button key={item.name} disabled={running} onClick={() => setStoryIndex(index)}
            style={{ padding: '8px 12px', borderRadius: 6, background: storyIndex === index ? '#172536' : 'white', color: storyIndex === index ? 'white' : '#172536' }}>
            {item.name}
          </button>
        ))}
        <button disabled={running} onClick={run} style={{ padding: '8px 14px', borderRadius: 6, background: '#1d4ed8', color: 'white' }}>
          {running ? 'Test çalışıyor…' : 'Testleri çalıştır'}
        </button>
      </div>
      <pre aria-label="Test sonucu" style={{ background: 'white', padding: 12, maxHeight: 160, overflow: 'auto', marginBottom: 20 }}>{report}</pre>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'flex-start' }}>
        {sizes.map(([width, height]) => (
          <section key={`${width}x${height}`}>
            <h2 style={{ fontWeight: 700, marginBottom: 6 }}>{width} × {height}</h2>
            <div data-size={`${width}×${height}`} style={{ width, height, overflow: 'hidden', borderRadius: 8 }}>
              <AtaturkCard message={story.message} label={story.national ? '' : 'Atatürk Köşesi'}
                imageSrc={story.national ? '/atabayrak.jpg' : '/ataturk.jpg'}
                imageAlt={story.national ? 'Bayrak önünde Atatürk' : 'Atatürk'}
                isNationalDay={Boolean(story.national)} index={storyIndex} />
            </div>
          </section>
        ))}
      </div>
      <h2 style={{ fontWeight: 700, marginTop: 24 }}>Bugünün gerçek widget’ı — tarih/söz döngüsü</h2>
      <div style={{ width: 468, height: 126 }}><AtaturkWidget /></div>
    </main>
  );
}

const root = createRoot(document.getElementById('root'));
root.render(<React.StrictMode><LayoutTest /></React.StrictMode>);
if (import.meta.hot) import.meta.hot.dispose(() => root.unmount());
