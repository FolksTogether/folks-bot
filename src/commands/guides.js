import {
  EmbedBuilder,
  InteractionContextType,
  MessageFlags,
  SlashCommandBuilder,
} from 'discord.js';
import { EMBED_LIMIT, truncate } from '../text.js';

export const resources = {
  data: new SlashCommandBuilder()
    .setName('resources')
    .setDescription('Learning links by topic')
    .setContexts(InteractionContextType.Guild)
    .addStringOption((option) =>
      option
        .setName('topic')
        .setDescription('What do you want to learn?')
        .setRequired(true)
        .setAutocomplete(true),
    ),

  async execute(interaction, app) {
    const wanted = interaction.options.getString('topic', true).trim().toLowerCase();
    const found = app.topics.find((t) => t.name.toLowerCase() === wanted);
    if (!found) {
      const names = app.topics.map((t) => t.name).join(', ');
      await interaction.reply({
        content: `No such topic. Try one of: ${names}`,
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    const links = found.links.map((link) => `• [${link.title}](${link.url})`);
    const embed = new EmbedBuilder()
      .setTitle(`Resources: ${found.name}`)
      .setDescription(truncate(links.join('\n'), EMBED_LIMIT));
    await interaction.reply({ embeds: [embed] });
  },

  async autocomplete(interaction, app) {
    const partial = interaction.options.getFocused().toLowerCase();
    const choices = app.topics
      .filter((t) => t.name.toLowerCase().includes(partial))
      .slice(0, 25) // Discord shows at most 25 choices.
      .map((t) => ({ name: t.name, value: t.name }));
    await interaction.respond(choices);
  },
};
