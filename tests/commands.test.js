import assert from 'node:assert/strict';
import { test } from 'node:test';
import { commands } from '../src/commands/index.js';

// Discord rejects registration if these limits are broken.
test('commands have valid names and descriptions', () => {
  const names = new Set();
  for (const { data } of commands) {
    const json = data.toJSON();
    assert.match(json.name, /^[a-z]+$/, `/${json.name}`);
    assert.ok(json.description.length > 0 && json.description.length <= 100, `/${json.name}`);
    assert.ok(!names.has(json.name), `/${json.name} is listed twice`);
    names.add(json.name);
  }
});
