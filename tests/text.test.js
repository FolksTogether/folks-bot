import assert from 'node:assert/strict';
import { test } from 'node:test';
import { escapeMarkdown, truncate } from '../src/text.js';

test('truncates by characters, not bytes', () => {
  assert.equal(truncate('héllo', 5), 'héllo');
  assert.equal(truncate('héllo', 4), 'hél…');
  assert.equal(truncate('👋👋👋', 2), '👋…');
});

test('escapes links', () => {
  assert.equal(escapeMarkdown('[x](https://a.b)'), '\\[x\\]\\(https://a.b\\)');
});
