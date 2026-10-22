import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { buildSync } from 'esbuild';

// JSX'i mevcut derleyiciyle çalıştır; gerçek React ve gerçek bileşen kullanılır.
const result = buildSync({
  entryPoints: [fileURLToPath(new URL('../src/components/pano/MemorialDisplay.jsx', import.meta.url))],
  bundle: true, platform: 'node', format: 'cjs', write: false, jsx: 'automatic',
  external: ['react', 'react/jsx-runtime'], define: { 'import.meta.env.DEV': 'false' },
});
const compiled = { exports: {} };
new Function('require', 'module', 'exports', result.outputFiles[0].text)(createRequire(import.meta.url), compiled, compiled.exports);
const MemorialDisplay = compiled.exports.default;

test('10 Kasım’da normal pano hiç oluşturulmaz; yalnızca onaylanan anma görseli gösterilir', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date(2026, 10, 10, 9, 5) });
  function NormalDisplay() { throw new Error('Anma gününde widget/video başlatılmamalı'); }
  const html = renderToStaticMarkup(React.createElement(MemorialDisplay, null, React.createElement(NormalDisplay)));
  assert.match(html, /<main/);
  assert.match(html, /src="\/10-kasim-anma.png"/);
  assert.match(html, /Saygı, özlem ve minnetle anıyoruz/);
  assert.match(html, /Sonsuzluk/);
  assert.match(html, /object-contain/);
  assert.doesNotMatch(html, /<iframe|<video|<header|<footer|1881|1938/);
});

for (const day of [9, 11]) {
  test(`${day} Kasım’da normal pano aynen gösterilir`, (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: new Date(2026, 10, day, 12) });
    const regular = React.createElement('section', { 'aria-label': 'Kayıtlı düzen' }, 'Pano içeriği');
    assert.equal(renderToStaticMarkup(React.createElement(MemorialDisplay, null, regular)), renderToStaticMarkup(regular));
  });
}
