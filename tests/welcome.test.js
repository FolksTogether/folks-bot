import assert from 'node:assert/strict';
import { test } from 'node:test';
import { matchesName } from '../src/welcome.js';

test('ignores the emoji prefix', () => {
  assert.ok(matchesName('👋┃welcome', 'welcome'));
  assert.ok(matchesName('welcome', 'welcome'));
  assert.ok(matchesName('Welcome', 'welcome'));
  assert.ok(!matchesName('👋┃welcome-staff', 'welcome'));
});
