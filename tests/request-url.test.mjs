import test from 'node:test';
import assert from 'node:assert/strict';
import { getRequestSearchParam } from '../src/lib/requestUrl.js';

test('göreli Vercel istek URL’sini WHATWG URL ile okur', () => {
  const request = { url: '/api/hava-konum?name=%C3%87anakkale%20Merkez' };
  assert.equal(getRequestSearchParam(request, 'name'), 'Çanakkale Merkez');
});

test('eksik ve bozuk URL güvenli boş değere düşer', () => {
  assert.equal(getRequestSearchParam({}, 'name'), '');
  assert.equal(getRequestSearchParam({ url: 'http://[' }, 'name'), '');
});
