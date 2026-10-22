import assert from 'node:assert/strict';
import test from 'node:test';
import { spawnSync } from 'node:child_process';
import { isMemorialDay, subscribeMemorialDay } from '../src/lib/memorialDay.js';

test('anma yalnızca her yılın yerel 10 Kasım gününde gösterilir', () => {
  for (const [date, expected] of [
    [new Date(2026, 10, 9, 23, 59, 59, 999), false],
    [new Date(2026, 10, 10), true],
    [new Date(2026, 10, 10, 9, 5), true],
    [new Date(2026, 10, 10, 23, 59, 59, 999), true],
    [new Date(2026, 10, 11), false],
    [new Date(2027, 10, 10, 12), true],
    [new Date(2026, 9, 10, 12), false],
  ]) assert.equal(isMemorialDay(date), expected, date.toString());
});

test('UTC tarihi yerine pano bilgisayarının yerel günü kullanılır', () => {
  const source = `import { isMemorialDay } from './src/lib/memorialDay.js';
    console.log(JSON.stringify([
      isMemorialDay(new Date('2026-11-09T21:00:00Z')),
      isMemorialDay(new Date('2026-11-10T21:00:00Z'))
    ]));`;
  for (const [timezone, expected] of [
    ['Europe/Istanbul', [true, false]],
    ['America/New_York', [false, true]],
  ]) {
    const result = spawnSync(process.execPath, ['--input-type=module', '-e', source], {
      cwd: new URL('../', import.meta.url), env: { ...process.env, TZ: timezone }, encoding: 'utf8',
    });
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(JSON.parse(result.stdout), expected, timezone);
  }
});

test('açık pano gece yarısında anmaya girer ve ertesi gece normal düzene döner', (t) => {
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'], now: new Date(2026, 10, 9, 23, 59, 59, 950) });
  const states = [];
  const stop = subscribeMemorialDay(() => states.push(isMemorialDay()));
  t.mock.timers.tick(49);
  assert.deepEqual(states, []);
  t.mock.timers.tick(1);
  assert.equal(states.at(-1), true);
  t.mock.timers.setTime(new Date(2026, 10, 10, 23, 59, 59, 950).getTime());
  t.mock.timers.tick(60000);
  assert.equal(states.at(-1), false);
  stop();
  const count = states.length;
  t.mock.timers.tick(120000);
  assert.equal(states.length, count, 'kapanan pano zamanlayıcı çalıştırmamalı');
});

test('uykudan/arka plandan dönen pano hemen tarihi kontrol eder; dinleyiciler temizlenir', (t) => {
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'], now: new Date(2026, 10, 9, 12) });
  const oldWindow = globalThis.window;
  const oldDocument = globalThis.document;
  globalThis.window = new EventTarget();
  globalThis.document = new EventTarget();
  t.after(() => {
    if (oldWindow === undefined) delete globalThis.window; else globalThis.window = oldWindow;
    if (oldDocument === undefined) delete globalThis.document; else globalThis.document = oldDocument;
  });
  const states = [];
  const stop = subscribeMemorialDay(() => states.push(isMemorialDay()));
  t.mock.timers.setTime(new Date(2026, 10, 10, 12).getTime());
  window.dispatchEvent(new Event('focus'));
  assert.equal(states.at(-1), true);
  t.mock.timers.setTime(new Date(2026, 10, 11, 12).getTime());
  document.dispatchEvent(new Event('visibilitychange'));
  assert.equal(states.at(-1), false);
  stop();
  const count = states.length;
  window.dispatchEvent(new Event('focus'));
  document.dispatchEvent(new Event('visibilitychange'));
  assert.equal(states.length, count);
});
