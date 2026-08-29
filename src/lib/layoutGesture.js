import { layoutSignature } from './widgetPlacement.js';

export function createLayoutGestureState() {
  return { active: null, finishedSignature: '' };
}

export function beginLayoutGesture(state, type) {
  state.active = type;
  state.finishedSignature = '';
}

export function finishLayoutGesture(state, layout) {
  state.active = null;
  state.finishedSignature = layoutSignature(layout);
}

export function resetLayoutGesture(state) {
  state.active = null;
  state.finishedSignature = '';
}

// Grid sürümü hareket sırasında onLayoutChange üretse bile kalıcı kayıt yalnızca
// onResizeStop/onDragStop üzerinden yapılır. Stop sonrasındaki aynı bildirim yutulur.
export function shouldCommitLayoutChange(state, layout) {
  if (state.active) return false;
  const signature = layoutSignature(layout);
  if (state.finishedSignature === signature) {
    state.finishedSignature = '';
    return false;
  }
  state.finishedSignature = '';
  return true;
}
