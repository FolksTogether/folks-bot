// Greets new members.
import { ChannelType, EmbedBuilder } from 'discord.js';
import { escapeMarkdown } from './text.js';
import { log } from './log.js';

/** Matches `welcome` against names such as `👋┃welcome`. */
export function matchesName(channel, wanted) {
  const name = channel.split(/[┃│|]/).pop().trim();
  return name.toLowerCase() === wanted.toLowerCase();
}

/** The server's channels that can hold a normal message. */
export async function textChannels(guild) {
  const all = await guild.channels.fetch();
  return [...all.values()].filter(
    (channel) =>
      channel &&
      (channel.type === ChannelType.GuildText || channel.type === ChannelType.GuildAnnouncement),
  );
}

/** Finds a channel by its name without the emoji prefix. */
export function findChannel(channels, wanted) {
  return channels.find((channel) => matchesName(channel.name, wanted));
}

/** The greeting shown to `user`. */
export function welcomeEmbed(channels, names, user) {
  // Link the channel if it exists, otherwise just print its name.
  const mention = (name) => {
    const channel = findChannel(channels, name);
    return channel ? `<#${channel.id}>` : `#${name}`;
  };

  return new EmbedBuilder()
    .setTitle(`Welcome to FolksTogether, ${escapeMarkdown(user.displayName)}!`)
    .setDescription(
      "Glad you're here. Two steps to get going:\n" +
        `1. Read ${mention(names.rules)}\n` +
        `2. Say hello in ${mention(names.introductions)}`,
    )
    .setThumbnail(user.displayAvatarURL());
}

/** Posts the greeting when someone joins. */
export async function onMemberAdd(member, app) {
  if (member.guild.id !== app.guildId || member.user.bot) return;

  const channels = await textChannels(member.guild);
  const names = app.config.channels;
  const welcome = findChannel(channels, names.welcome);
  if (!welcome) {
    log.warn(`no text channel named '${names.welcome}'`);
    return;
  }
  await welcome.send({ embeds: [welcomeEmbed(channels, names, member.user)] });
}
