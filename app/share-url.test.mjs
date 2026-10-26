import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildExhibitUrl, readExhibitParams } from './share-url.mjs';

const exhibit = { thing: '私密測試文字 & # ? 😀', mood: '平平无奇', tone: '严肃', seed: 23 };
test('new share data is absent from HTTP path and query', () => {
  const url = buildExhibitUrl('https://example.test/museum/?thing=old&tracking=unused#old', exhibit);
  assert.equal(url.pathname + url.search, '/museum/');
  assert.equal(url.search, '');
  assert.ok(url.hash.startsWith('#exhibit?'));
});
test('fragment roundtrip preserves Unicode and reserved characters', () => {
  const params = readExhibitParams(buildExhibitUrl('https://example.test/museum/', exhibit).href);
  for (const [key, value] of Object.entries(exhibit)) assert.equal(params.get(key), String(value));
});
test('old query links restore and normalize without carrying their query forward', () => {
  const legacy = 'https://example.test/museum/?thing=legacy&mood=x&tone=y&seed=9#exhibit';
  assert.equal(readExhibitParams(legacy).get('thing'), 'legacy');
  assert.equal(buildExhibitUrl(legacy, exhibit).search, '');
});
test('fragment contents take priority over unrelated query parameters', () => {
  const url = buildExhibitUrl('https://example.test/museum/', exhibit);
  url.search = '?thing=should-not-override';
  assert.equal(readExhibitParams(url.href).get('thing'), exhibit.thing);
});
