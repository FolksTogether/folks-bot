// A tiny logger, so the console shows when things happened.
const write = (level, message) =>
  console.log(`${new Date().toISOString()} ${level.padEnd(5)} ${message}`);

export const log = {
  info: (message) => write('INFO', message),
  warn: (message) => write('WARN', message),
  error: (message) => write('ERROR', message),
};
