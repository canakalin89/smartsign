import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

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
