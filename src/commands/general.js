import { EmbedBuilder, InteractionContextType, MessageFlags, SlashCommandBuilder } from 'discord.js';

export const help = {
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('List what folks-bot can do')
    .setContexts(InteractionContextType.Guild),

  async execute(interaction, app) {
    const lines = app.commands.map((c) => `\`/${c.data.name}\` ${c.data.description}`);
    const embed = new EmbedBuilder().setTitle('folks-bot commands').setDescription(lines.join('\n'));
    await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
  },
};

export const ping = {
  data: new SlashCommandBuilder()
    .setName('ping')
    .setDescription('Check that the bot is alive')
    .setContexts(InteractionContextType.Guild),

  async execute(interaction) {
    // The latency is not known until the first heartbeat has been answered.
    const latency = interaction.client.ws.ping;
    await interaction.reply(latency > 0 ? `Pong! ${latency} ms` : 'Pong!');
  },
};
