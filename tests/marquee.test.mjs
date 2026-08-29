import test from 'node:test';
import assert from 'node:assert/strict';
import {
  marqueeDuration,
  marqueePixelsPerSecond,
  normalizeMarqueeText,
} from '../src/lib/marquee.js';

test('kayan yazı satırları boşluklar temizlenerek tek akışta birleşir', () => {
  assert.equal(
    normalizeMarqueeText(' Birinci duyuru \n\n İkinci duyuru  '),
    'Birinci duyuru • İkinci duyuru',
  );
});

test('kayma hızı güvenli aralıkta tutulur', () => {
  assert.equal(marqueePixelsPerSecond(-5), 40);
  assert.equal(marqueePixelsPerSecond(5), 80);
  assert.equal(marqueePixelsPerSecond(50), 130);
});

test('animasyon süresi gidilen mesafeye göre hesaplanır', () => {
  assert.equal(marqueeDuration(2400, 5), 30);
  assert.equal(marqueeDuration(100, 10), 8);
  assert.equal(marqueeDuration(0, 5), 20);
});
