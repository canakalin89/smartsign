import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getAnnouncementFrame, getAnnouncementDuration, ANNOUNCEMENT_DISPLAY_MS } from '../src/lib/announcementLayout.js';

test('geniş-kısa kutuda dikey boşluk yüksekliği tüketmez', () => {
  const frame = getAnnouncementFrame(900, 120, 3);
  assert.ok(frame.paddingY * 2 <= 14);
  assert.ok(frame.paddingX <= 12);
  assert.equal(frame.header, false);
});
test('uzun-dar kutuda başlık var, metne geniş alan kalır', () => {
  const frame = getAnnouncementFrame(309, 664, 3);
  assert.equal(frame.header, true);
  assert.ok(frame.paddingX <= 15 && frame.paddingY <= 22);
});
test('büyük kutudaki boşlukların üst sınırı vardır', () => {
  const frame = getAnnouncementFrame(1920, 1080, 3);
  assert.equal(frame.paddingX, 28);
  assert.equal(frame.paddingY, 22);
});
test('çok küçük kutuda ve tek duyuruda gösterge alanı harcanmaz', () => {
  assert.equal(getAnnouncementFrame(160, 64, 10).footer, false);
  assert.equal(getAnnouncementFrame(400, 230, 1).footer, false);
  assert.equal(getAnnouncementFrame(400, 230, 3).footer, true);
});
test('normal duyuru süresi 10 saniye kalır', () => {
  assert.equal(getAnnouncementDuration(0), ANNOUNCEMENT_DISPLAY_MS);
  assert.equal(getAnnouncementDuration(40), 10000);
});
test('uzun metin kaydırma tamamlanmadan değiştirilmez', () => {
  for (const distance of [100, 600, 1600]) {
    const ms = getAnnouncementDuration(distance);
    assert.ok(ms > ANNOUNCEMENT_DISPLAY_MS);
    assert.ok(distance / ((ms - 500) / 1000 * 0.8) <= 20);
  }
});
