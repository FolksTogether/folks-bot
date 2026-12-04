// Small helpers for text sent to Discord.

/** The longest description Discord accepts in an embed. */
export const EMBED_LIMIT = 4096;

/** Cuts `text` to at most `max` characters, ending with an ellipsis if shortened. */
export function truncate(text, max) {
  const chars = Array.from(text);
  if (chars.length <= max) return text;
  return chars.slice(0, Math.max(max - 1, 0)).join('') + '…';
}

/** Escapes Markdown so text written by strangers cannot create links or formatting. */
export function escapeMarkdown(text) {
  return text.replace(/[\\[\]()*_~`|<>]/g, '\\$&');
}
