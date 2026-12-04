// The TOML files that members can edit without touching JavaScript.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'smol-toml';

function readToml(root, file) {
  let text;
  try {
    text = readFileSync(join(root, file), 'utf8');
  } catch {
    throw new Error(`could not read ${file}`);
  }
  try {
    return parse(text);
  } catch (error) {
    throw new Error(`invalid ${file}: ${error.message}`);
  }
}

/** Checks one table: the right keys, and text where text is expected. */
function check(file, where, table, { required = [], optional = [] }) {
  if (typeof table !== 'object' || table === null || Array.isArray(table)) {
    throw new Error(`${file}: ${where} must be a table`);
  }
  for (const key of Object.keys(table)) {
    if (!required.includes(key) && !optional.includes(key)) {
      throw new Error(`${file}: unknown key "${key}" in ${where}`);
    }
  }
  for (const key of required) {
    if (typeof table[key] !== 'string' || table[key].trim() === '') {
      throw new Error(`${file}: ${where} needs a "${key}" text value`);
    }
  }
  return table;
}

export function loadConfig(root) {
  const file = 'config.toml';
  const config = check(file, 'the top level', readToml(root, file), {
    required: [],
    optional: ['bot', 'channels'],
  });
  return {
    bot: check(file, '[bot]', config.bot, { required: ['status'] }),
    channels: check(file, '[channels]', config.channels, {
      required: ['welcome', 'rules', 'introductions'],
    }),
  };
}

export function loadProjects(root) {
  const file = 'data/projects.toml';
  const data = readToml(root, file);
  return (data.project ?? []).map((project, i) =>
    check(file, `project ${i + 1}`, project, {
      required: ['name', 'description', 'status'],
      optional: ['url'],
    }),
  );
}

export function loadTopics(root) {
  const file = 'data/resources.toml';
  const data = readToml(root, file);
  return (data.topic ?? []).map((topic, i) => {
    check(file, `topic ${i + 1}`, topic, { required: ['name'], optional: ['links'] });
    const links = (topic.links ?? []).map((link, j) =>
      check(file, `${topic.name} link ${j + 1}`, link, { required: ['title', 'url'] }),
    );
    return { name: topic.name, links };
  });
}
