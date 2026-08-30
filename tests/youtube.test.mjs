import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getYouTubeErrorMessage,
  getYouTubePlaylistId,
  getYouTubeVideoId,
  isSupportedYouTubeUrl,
} from '../src/lib/youtube.js';

test('video, canlı yayın ve kısa YouTube bağlantıları tanınır', () => {
  assert.equal(getYouTubeVideoId('https://www.youtube.com/watch?v=abc123'), 'abc123');
  assert.equal(getYouTubeVideoId('https://youtu.be/xyz987?t=2'), 'xyz987');
  assert.equal(getYouTubeVideoId('https://www.youtube.com/live/live123'), 'live123');
});

test('yalnızca oynatma listesi içeren bağlantı geçerli kabul edilir', () => {
  const url = 'https://www.youtube.com/playlist?list=PL_TEST_123';
  assert.equal(getYouTubePlaylistId(url), 'PL_TEST_123');
  assert.equal(getYouTubeVideoId(url), null);
  assert.equal(isSupportedYouTubeUrl(url), true);
});

test('YouTube dışı ve eksik bağlantılar reddedilir', () => {
  assert.equal(isSupportedYouTubeUrl('https://example.com/video'), false);
  assert.equal(isSupportedYouTubeUrl(''), false);
});

test('oynatma hataları personele anlaşılır mesaj verir', () => {
  assert.match(getYouTubeErrorMessage(100), /bulunamadı|kaldırılmış/u);
  assert.match(getYouTubeErrorMessage(150), /izin vermiyor/u);
  assert.match(getYouTubeErrorMessage(999), /oynatılamıyor/u);
});
