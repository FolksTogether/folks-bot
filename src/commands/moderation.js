// Moderation tools.
import {
  InteractionContextType,
  MessageFlags,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from 'discord.js';
import { log } from '../log.js';

/** Discord refuses to bulk delete messages older than this (in seconds). */
const BULK_DELETE_AGE = 14 * 24 * 60 * 60;

const BOT_NEEDS =
  PermissionFlagsBits.ViewChannel |
  PermissionFlagsBits.ManageMessages |
  PermissionFlagsBits.ReadMessageHistory;

/** Pinned messages are kept on purpose. `age` is in seconds. */
export function canDelete(pinned, age) {
  // Stay a minute inside the limit so a message cannot expire mid-request.
  return !pinned && age < BULK_DELETE_AGE - 60;
}

export const purge = {
  data: new SlashCommandBuilder()
    .setName('purge')
    .setDescription('Delete recent messages in this channel (moderators only)')
    .setContexts(InteractionContextType.Guild)
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addIntegerOption((option) =>
      option
        .setName('amount')
        .setDescription('How many recent messages to delete (1-100)')
        .setMinValue(1)
        .setMaxValue(100)
        .setRequired(true),
    ),

  async execute(interaction) {
    if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageMessages)) {
      await interaction.reply({
        content: 'You need the Manage Messages permission.',
        flags: MessageFlags.Ephemeral,
      });
      return;
    }
    if (!interaction.appPermissions?.has(BOT_NEEDS)) {
      await interaction.reply({
        content: 'I need View Channel, Manage Messages and Read Message History here.',
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    const amount = interaction.options.getInteger('amount', true);
    const channel = await interaction.client.channels.fetch(interaction.channelId);
    const messages = [...(await channel.messages.fetch({ limit: amount })).values()];

    const now = Date.now();
    const deletable = messages.filter((m) => canDelete(m.pinned, (now - m.createdTimestamp) / 1000));

    // Discord's bulk delete needs at least two messages.
    if (deletable.length === 1) await deletable[0].delete();
    else if (deletable.length > 1) await channel.bulkDelete(deletable, false);
    log.info(`user ${interaction.user.id} purged ${deletable.length} message(s) in channel ${channel.id}`);

    let report = `Deleted ${deletable.length} message(s).`;
    const skipped = messages.length - deletable.length;
    if (skipped > 0) report += ` Kept ${skipped} that are pinned or older than 14 days.`;
    await interaction.editReply(report);
  },
};
