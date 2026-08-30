import assert from 'node:assert/strict';
import test from 'node:test';

import { getContrastRatio, getPanoPreviewWarnings } from '../src/lib/panoPreview.js';

test('siyah ve beyaz en yüksek kontrastı üretir', () => {
  assert.equal(getContrastRatio('#000000', '#ffffff'), 21);
});

test('düşük kontrastlı kayan şerit için uyarı verir', () => {
  const warnings = getPanoPreviewWarnings({ school_name: 'Okul', marquee_bg_color: '#ffffff', marquee_text_color: '#eeeeee' }, { width: 1920, height: 1080 });
  assert.ok(warnings.some(item => item.id === 'contrast'));
});

test('normal ayarlarda gereksiz uyarı üretmez', () => {
  const warnings = getPanoPreviewWarnings({ school_name: 'Atatürk Anadolu Lisesi', header_subtitle: 'Dijital Bilgi Panosu', marquee_bg_color: '#1e3a5f', marquee_text_color: '#ffffff', marquee_padding_y: 12, marquee_font_size: 22 }, { width: 1920, height: 1080 });
  assert.deepEqual(warnings, []);
});

test('aşırı yüksek şerit widget alanı uyarısı üretir', () => {
  const warnings = getPanoPreviewWarnings({ school_name: 'Okul', marquee_bg_color: '#000000', marquee_text_color: '#ffffff', marquee_padding_y: 64, marquee_font_size: 48 }, { width: 1920, height: 1080 });
  assert.ok(warnings.some(item => item.id === 'footer-height'));
});
