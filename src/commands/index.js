// Slash commands, one file per group.
import { help, ping } from './general.js';
import { projects } from './projects.js';
import { resources } from './guides.js';
import { purge } from './moderation.js';
import { test } from './testing.js';

/** Every command the bot registers. Add new ones here. */
export const commands = [help, ping, projects, resources, purge, test];
