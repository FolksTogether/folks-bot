import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ActivityType,
  Client,
  Events,
  GatewayIntentBits,
  MessageFlags,
} from 'discord.js';
import { commands } from './commands/index.js';
import { loadConfig, loadProjects, loadTopics } from './config.js';
import { log } from './log.js';
import { onMemberAdd } from './welcome.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

// A missing .env file is fine: the variables may already be set.
try {
  process.loadEnvFile(join(root, '.env'));
} catch {}

function requiredEnv(name) {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`${name} is not set. Copy .env.example to .env and fill it in.`);
  }
  return value;
}

function explainLoginError(error) {
  const hints = {
    TokenInvalid: 'Discord rejected the token. Check DISCORD_TOKEN in .env.',
    DisallowedIntents: 'Enable "Server Members Intent" in the Developer Portal under Bot.',
  };
  return hints[error.code] ?? `The bot stopped because of a Discord error: ${error.message}`;
}

/** Logs command failures and shows members a short message without internal details. */
async function reportFailure(interaction, name, error) {
  log.error(`/${name} failed: ${error.stack ?? error}`);
  const reply = {
    content: 'Something went wrong. Please try again in a minute.',
    flags: MessageFlags.Ephemeral,
  };
  try {
    if (interaction.deferred || interaction.replied) await interaction.followUp(reply);
    else await interaction.reply(reply);
  } catch (error) {
    log.error(`could not report an error: ${error.message}`);
  }
}

function start() {
  const token = requiredEnv('DISCORD_TOKEN');
  const guildId = requiredEnv('DISCORD_GUILD_ID');
  if (!/^\d+$/.test(guildId) || /^0+$/.test(guildId)) {
    throw new Error("DISCORD_GUILD_ID must be your server's numeric ID");
  }

  // Load every data file now, so a typo stops the bot at startup.
  const app = {
    guildId,
    commands,
    config: loadConfig(root),
    projects: loadProjects(root),
    topics: loadTopics(root),
  };

  // GUILD_MEMBERS is privileged: it must also be enabled in the Developer Portal.
  const client = new Client({
    intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers],
    presence: {
      activities: [{ type: ActivityType.Custom, name: 'Custom Status', state: app.config.bot.status }],
    },
  });

  client.once(Events.ClientReady, async (ready) => {
    try {
      // Commands registered to one server show up immediately.
      const guild = await ready.guilds.fetch(guildId);
      await guild.commands.set(commands.map((command) => command.data.toJSON()));
      log.info(`${ready.user.username} is online`);
    } catch (error) {
      log.error(`could not register commands: ${error.message}`);
      process.exit(1);
    }
  });

  client.on(Events.InteractionCreate, async (interaction) => {
    const command = commands.find((c) => c.data.name === interaction.commandName);
    if (!command) return;
    try {
      if (interaction.isChatInputCommand()) await command.execute(interaction, app);
      else if (interaction.isAutocomplete()) await command.autocomplete?.(interaction, app);
    } catch (error) {
      if (interaction.isAutocomplete()) log.error(`/${command.data.name} autocomplete: ${error}`);
      else await reportFailure(interaction, command.data.name, error);
    }
  });

  client.on(Events.GuildMemberAdd, (member) =>
    onMemberAdd(member, app).catch((error) => log.error(`welcome failed: ${error.message}`)),
  );
  client.on(Events.Error, (error) => log.error(`client error: ${error.message}`));

  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, async () => {
      log.info('shutting down');
      await client.destroy();
      process.exit(0);
    });
  }

  client.login(token).catch((error) => {
    log.error(explainLoginError(error));
    process.exit(1);
  });
}

try {
  start();
} catch (error) {
  log.error(error.message);
  process.exit(1);
}
