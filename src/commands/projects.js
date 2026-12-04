import { EmbedBuilder, InteractionContextType, SlashCommandBuilder } from 'discord.js';
import { EMBED_LIMIT, truncate } from '../text.js';

export function projectList(projects) {
  const entries = projects.map((p) => {
    const name = p.url ? `[${p.name}](${p.url})` : p.name;
    return `**${name}** · ${p.status}\n${p.description}`;
  });
  return truncate(entries.join('\n\n'), EMBED_LIMIT);
}

export const projects = {
  data: new SlashCommandBuilder()
    .setName('projects')
    .setDescription('See what FolksTogether is building')
    .setContexts(InteractionContextType.Guild),

  async execute(interaction, app) {
    if (app.projects.length === 0) {
      await interaction.reply('No projects yet. Check back soon.');
      return;
    }
    const embed = new EmbedBuilder()
      .setTitle('FolksTogether projects')
      .setDescription(projectList(app.projects));
    await interaction.reply({ embeds: [embed] });
  },
};
