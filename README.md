# folks-bot

[![CI](https://github.com/FolksTogether/folks-bot/actions/workflows/ci.yml/badge.svg)](https://github.com/FolksTogether/folks-bot/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

The FolksTogether Discord bot. It welcomes new members and shares FolksTogether projects and learning links. Written in Node.js with [discord.js](https://discord.js.org/).

## Features

folks-bot greets new members with a welcome card and has these commands.

| Command | What it does |
|---|---|
| `/help` | Lists the commands |
| `/ping` | Checks that the bot is alive |
| `/projects` | Shows FolksTogether projects |
| `/resources` | Learning links by topic |
| `/purge amount` | Deletes up to 100 recent messages; needs **Manage Messages** |
| `/test welcome` | Previews the welcome message, or posts it with `post: True` |
| `/test channels` | Checks the configured channels and the bot's permissions |

The `/test` commands need the **Manage Server** permission, and their reports are private.

## Run it

You need [Node.js](https://nodejs.org/) 20.12 or newer. Test with your own server and bot, never the live token.

First get the code:

```sh
git clone https://github.com/FolksTogether/folks-bot.git
cd folks-bot
```

1. Open the [Discord Developer Portal](https://discord.com/developers/applications) and create an application.
2. Under **Bot**, turn on **Server Members Intent**, then reset and copy the token.
3. Invite the bot, replacing `APP_ID` with the Application ID from **General Information**:
   `https://discord.com/oauth2/authorize?client_id=APP_ID&scope=bot+applications.commands&permissions=93184`
4. Copy `.env.example` to `.env` and fill in the token and your server ID.
5. Run it:

```sh
npm install
npm start
```

The permissions are View Channels, Send Messages, Embed Links, Read Message History and Manage Messages. If your welcome channel is read-only, allow the bot's role to send messages there.

## Change content without coding

| File | Holds |
|---|---|
| `config.toml` | Bot status and channel names |
| `data/projects.toml` | Project list |
| `data/resources.toml` | Learning links |

Restart the bot after changing any of them.

## Project layout

```
index.js           # entry point
src/
├── main.js        # startup and error handling
├── welcome.js     # welcome card
├── config.js      # TOML files
├── text.js        # text helpers
└── commands/      # one file per command group
data/              # projects and learning links
tests/             # run with npm test
```

## Hosting

Run `npm install` once, then `npm start` (it runs `node index.js`). Set `DISCORD_TOKEN` and `DISCORD_GUILD_ID` in the host's environment or in a `.env` file.

## Contribute

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
