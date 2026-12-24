# @icons-d2/mcp

An [MCP](https://modelcontextprotocol.io) server for icons-d2. It lets an AI agent (Claude Code, Claude Desktop,
Cursor, or any MCP client) search 14,263 icons and get them as SVG or as ready-to-paste code for your platform.

It runs on your machine over stdio. The icon data ships inside the package, so it needs no network and no account.

> **The package name is a placeholder** until the project picks its final one.

## Set up

Claude Code:

```bash
claude mcp add icons-d2 -- npx -y @icons-d2/mcp
```

Claude Desktop (`claude_desktop_config.json`), Cursor (`.cursor/mcp.json`) and most other clients:

```json
{
  "mcpServers": {
    "icons-d2": {
      "command": "npx",
      "args": ["-y", "@icons-d2/mcp"]
    }
  }
}
```

Requires Node 20 or later.

## Tools

| Tool | What it does |
| --- | --- |
| `list_icon_sets` | The four sets with their styles, icon counts, categories and licences. |
| `search_icons` | Searches names, aliases, categories and related words ("email" also finds `letter` and `inbox`), best match first. Returns one row per shape with the icon name for each style. Filters: `set`, `style`, `category`, `limit`. |
| `get_icon` | One icon as SVG plus install and usage code for a platform, other styles of the same shape, and the licence credit. Options: `set`, `platform`, `size`, `color`, `strokeWidth`, `label`. |
| `list_animations` | The micro-animations in [`@icons-d2/animated`](../animated) and how to play one. |

`get_icon` platforms: `svg` (default), `react`, `react-native`, `vue`, `svelte`, `angular`, `astro`, `swift`,
`flutter`, `android`, `html-sprite`. The code matches each package's API in [Platforms](../../docs/platforms.md).

Ask your agent things like:

- "Add a bell icon to the notifications button" (it searches, picks a style and writes the import).
- "Give me the Solar trash icon in bold, 20px, as SwiftUI."
- "Which icons-d2 icons have animations?"

When a project mixes sets, the server tells the agent to give every stroked icon the same `strokeWidth` (Solar's default
is 1.5, Vadivam's is 2).

## Icon sets and licences

| Set | Styles | License |
| --- | --- | --- |
| Solar (default) | Linear, Line Duotone, Line Dual, Broken, Outline, Bold, Bold Duotone | CC BY 4.0, credit required |
| Pixelarticons | Regular, Sharp, Solid | MIT |
| withicons Sticker | Sticker (multicolor) | MIT |
| Vadivam | Outline | MIT |

Solar needs a credit line wherever you ship it. `get_icon` returns it, and the server tells the agent to pass it on.
See [LICENSE-ICONS.md](./LICENSE-ICONS.md).

## Develop

From the repo root, `pnpm build` generates `data/icons.json` (from the same Iconify data as every other package) and
builds the server. `pnpm --filter @icons-d2/mcp test` starts the built server over stdio and calls every tool.

To try your local build in Claude Code:

```bash
claude mcp add icons-d2-dev -- node /path/to/icons-d2/packages/mcp/dist/cli.js
```

The server is also a library: `import { createServer, loadSets, search, snippet } from '@icons-d2/mcp'`.
