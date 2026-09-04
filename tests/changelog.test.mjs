import test from 'node:test';
import assert from 'node:assert/strict';
import { CHANGELOG, LATEST_RELEASE } from '../src/data/changelog.js';

test('sürüm notları en yeni kayıt üstte olacak şekilde geçerlidir', () => {
  assert.ok(CHANGELOG.length > 0);
  assert.equal(LATEST_RELEASE, CHANGELOG[0]);

  const ids = new Set();
  for (let index = 0; index < CHANGELOG.length; index += 1) {
    const release = CHANGELOG[index];
    assert.match(release.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(release.title.trim());
    assert.ok(release.summary.trim());
    assert.ok(release.items.length > 0);
    assert.equal(ids.has(release.id), false, `${release.id} tekrar ediyor`);
    ids.add(release.id);

    if (index > 0) {
      assert.ok(CHANGELOG[index - 1].date >= release.date, 'sürüm notları tarih sırasını korumuyor');
    }
  }
});
