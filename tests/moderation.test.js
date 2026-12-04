import assert from 'node:assert/strict';
import { test } from 'node:test';
import { canDelete } from '../src/commands/moderation.js';

test('keeps pinned and old messages', () => {
  assert.ok(canDelete(false, 0));
  assert.ok(!canDelete(true, 0));
  assert.ok(!canDelete(false, 14 * 24 * 60 * 60));
});
