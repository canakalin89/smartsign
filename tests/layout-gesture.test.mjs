import test from 'node:test';
import assert from 'node:assert/strict';
import {
  beginLayoutGesture,
  createLayoutGestureState,
  finishLayoutGesture,
  resetLayoutGesture,
  shouldCommitLayoutChange,
} from '../src/lib/layoutGesture.js';

const initial = [{ i: 'lesson', x: 0, y: 0, w: 4, h: 4 }];
const resized = [{ i: 'lesson', x: 0, y: 0, w: 6, h: 5 }];

test('resize sırasında ara layout bildirimleri kalıcı kayda gitmez', () => {
  const state = createLayoutGestureState();
  beginLayoutGesture(state, 'resize');

  assert.equal(shouldCommitLayoutChange(state, initial), false);
  assert.equal(shouldCommitLayoutChange(state, resized), false);
});

test('resize bitişi sonrası aynı layout bildirimi ikinci kez kaydedilmez', () => {
  const state = createLayoutGestureState();
  beginLayoutGesture(state, 'resize');
  finishLayoutGesture(state, resized);

  assert.equal(shouldCommitLayoutChange(state, resized), false);
  assert.equal(shouldCommitLayoutChange(state, initial), true);
});

test('drag ve iptal durumları aynı kapıyı güvenle kullanır', () => {
  const state = createLayoutGestureState();
  beginLayoutGesture(state, 'drag');
  assert.equal(state.active, 'drag');

  resetLayoutGesture(state);
  assert.equal(state.active, null);
  assert.equal(shouldCommitLayoutChange(state, resized), true);
});
