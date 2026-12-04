// Catches broken data files in pull requests.
import assert from 'node:assert/strict';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { loadConfig, loadProjects, loadTopics } from '../src/config.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

test('shipped files are valid', () => {
  loadConfig(root);
  assert.ok(loadProjects(root).length > 0);

  const topics = loadTopics(root);
  assert.ok(topics.length > 0);
  // Discord shows at most 25 autocomplete choices.
  assert.ok(topics.length <= 25);
  for (const topic of topics) {
    assert.ok(topic.links.length > 0, `${topic.name} has no links`);
    for (const link of topic.links) {
      assert.ok(link.url.startsWith('https://'), link.url);
    }
  }
});
