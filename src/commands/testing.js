// `/test` lets server managers check the bot without waiting for real events.
// Every report is visible only to the person who asked.
import {
  InteractionContextType,
  MessageFlags,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from 'discord.js';
import { findChannel, textChannels, welcomeEmbed } from '../welcome.js';

async function welcomeTest(interaction, app) {
  const channels = await textChannels(interaction.guild);
  const names = app.config.channels;

  if (!interaction.options.getBoolean('post')) {
    await interaction.editReply({
      content: 'Preview only. Use `post: True` to send it for real.',
      embeds: [welcomeEmbed(channels, names, interaction.user)],
    });
    return;
  }

  const channel = findChannel(channels, names.welcome);
  if (!channel) {
    await interaction.editReply(`❌ No text channel named \`${names.welcome}\`.`);
    return;
  }
  try {
    await channel.send({ embeds: [welcomeEmbed(channels, names, interaction.user)] });
    await interaction.editReply(`✅ Posted in <#${channel.id}>.`);
  } catch (error) {
    await interaction.editReply(`❌ Could not post in <#${channel.id}>: ${error.message}`);
  }
}

async function channelsTest(interaction, app) {
  const guild = interaction.guild;
  const channels = await textChannels(guild);
  const bot = guild.members.me ?? (await guild.members.fetchMe());
  const names = app.config.channels;

  const lines = [names.welcome, names.rules, names.introductions].map((name) => {
    const channel = findChannel(channels, name);
    return channel ? `✅ \`${name}\` is <#${channel.id}>` : `❌ \`${name}\` was not found`;
  });

  // The welcome channel is the only one the bot posts in on its own.
  const welcome = findChannel(channels, names.welcome);
  if (welcome) {
    const missing = welcome
      .permissionsFor(bot)
      .missing([
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.EmbedLinks,
      ]);
    lines.push(
      missing.length === 0
        ? '✅ The bot can post the welcome message'
        : `❌ Missing in the welcome channel: ${missing.join(', ')}`,
    );
  }
  await interaction.editReply(lines.join('\n'));
}

export const test = {
  data: new SlashCommandBuilder()
    .setName('test')
    .setDescription("Check that the bot's features work (server managers only)")
    .setContexts(InteractionContextType.Guild)
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand((sub) =>
      sub
        .setName('welcome')
        .setDescription('Preview the welcome message, using you as the new member')
        .addBooleanOption((option) =>
          option.setName('post').setDescription('Really post it in the welcome channel'),
        ),
    )
    .addSubcommand((sub) =>
      sub
        .setName('channels')
        .setDescription('Check that the configured channels exist and the bot can post'),
    ),

  async execute(interaction, app) {
    if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild)) {
      await interaction.reply({
        content: 'You need the Manage Server permission.',
        flags: MessageFlags.Ephemeral,
      });
      return;
    }
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    if (interaction.options.getSubcommand() === 'welcome') await welcomeTest(interaction, app);
    else await channelsTest(interaction, app);
  },
};
