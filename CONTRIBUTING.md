# Contributing

Beginners are welcome. If anything here is unclear, ask in the dev-help channel.

1. Pick an issue and comment that you are taking it.
2. Fork, then create a branch.
3. Make one focused change.
4. Run the checks below. CI runs the same ones.
5. Open a pull request and link the issue.

```sh
npm install
npm test
```

Tests need no Discord token.

## Add a command

1. Write the command in a file under `src/commands/`. Copy `ping` in `general.js` as a starting point. Its `setDescription` text is shown in Discord.
2. Add it to the list in `src/commands/index.js`.
3. Add a row to the table in the README.

## Rules

- Never commit `.env` or a token. If a token leaks, reset it in the Developer Portal at once.
- Be kind in reviews.
