import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';

test('Vercel SPA yollarını index.html dosyasına yönlendirir', () => {
  const config = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
  assert.deepEqual(config.rewrites, [{ source: '/(.*)', destination: '/index.html' }]);
  assert.ok(config.headers.some(rule => rule.source === '/(.*)'));
});

test('PWA sessiz autoUpdate yerine kontrollü prompt kullanır', () => {
  const config = readFileSync(new URL('../vite.config.js', import.meta.url), 'utf8');
  assert.match(config, /registerType:\s*['"]prompt['"]/);
  assert.doesNotMatch(config, /registerType:\s*['"]autoUpdate['"]/);
});

test('okul ağı indirme sayfası, paketler ve PDF kılavuzu birlikte bulunur', () => {
  const page = readFileSync(new URL('../src/pages/SchoolNetworkPage.jsx', import.meta.url), 'utf8');
  const landing = readFileSync(new URL('../src/pages/LandingPage.jsx', import.meta.url), 'utf8');
  for (const file of ['windows-x64.exe', 'linux-amd64.deb', 'linux-x86_64.rpm', 'kilavuz.pdf']) {
    assert.ok(page.includes(file), `${file} indirme sayfasında yok`);
    if (!process.env.PIKSELPANO_PACKAGING_SOURCE) assert.ok(statSync(new URL(`../public/downloads/pikselpano-okul-agi-${file}`, import.meta.url)).size > 1024);
  }
  const pdf = readFileSync(new URL('../public/downloads/pikselpano-okul-agi-kilavuz.pdf', import.meta.url));
  assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
  assert.match(readFileSync(new URL('../.gitattributes', import.meta.url), 'utf8'), /^\*\.pdf binary$/m);
  assert.ok(landing.includes("navigate('/okul-agi')"));
  assert.ok(landing.includes('/downloads/pikselpano-okul-agi-kilavuz.pdf'));
  assert.doesNotMatch(page, /Kur\.bat|Kur\.sh|windows-x64\.zip|linux-x64\.tar\.gz/);
  assert.match(page, /Kaldırırken kayıtlarınız korunur/);
});
