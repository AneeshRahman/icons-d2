# icons-d2

An open-source, multi-platform icon library: 14,263 icons in 12 styles from four open-source sets, plus animated icons.

| Set | Author | Icons | Styles | License | Subpath |
| --- | ------ | ----- | ------ | ------- | ------- |
| [Solar](https://icon-sets.iconify.design/solar/) | [480 Design](https://www.figma.com/community/file/1166831539721848736) | 10,157 | 7 | CC BY 4.0 | (package root) |
| [Pixelarticons](https://icon-sets.iconify.design/pixelarticons/) | [Gerrit Halfmann](https://github.com/halfmage/pixelarticons) | 1,036 | 3 | MIT | `/pixelarticons` |
| [withicons Sticker](https://icon-sets.iconify.design/withicons-sticker/) | [Evergrow](https://github.com/withevergrow/withicons) | 1,000 (multicolor) | 1 | MIT | `/sticker` |
| [Vadivam](https://icon-sets.iconify.design/vadivam/) | [Praveen Juge](https://github.com/praveenjuge/vadivam) | 2,070 | 1 | MIT | `/vadivam` |

Every package is generated from Iconify's `@iconify-json/{solar,pixelarticons,withicons-sticker,vadivam}` data by
`scripts/generate-icons.mjs` (one target per platform in `scripts/targets/`). The npm packages expose each set at its
subpath; Swift and Flutter ship one library per set, and Android uses a drawable prefix per set (`solar_`, `px_`,
`wis_`, `vad_`). Names are placeholders.

| Package | Platform | Install from |
| --- | --- | --- |
| `packages/icons` — `@icons-d2/react` | React (TSX components) | npm |
| `packages/react-native` — `@icons-d2/react-native` | React Native (react-native-svg) | npm |
| `packages/vue` — `@icons-d2/vue` | Vue 3.5+ | npm |
| `packages/svelte` — `@icons-d2/svelte` | Svelte 5.20+ | npm |
| `packages/angular` — `@icons-d2/angular` | Angular 17.1+ (standalone component) | npm |
| `packages/svg` — `@icons-d2/svg` | Plain SVG files and sprites | npm |
| `packages/swift` — `SolarIcons`, `Pixelarticons`, `StickerIcons`, `VadivamIcons` | SwiftUI, UIKit, AppKit | SwiftPM (root `Package.swift`) |
| `packages/flutter` — `icons_d2` | Flutter 3.27+ (flutter_svg) | pub / git |
| `packages/android` — `com.github.godwin159:icons-d2` | Android Vector Drawables, Compose and Views | Gradle (JitPack) |
| `packages/animated` — `@icons-d2/animated` | Micro-animations for Solar Linear icons (Web Animations API, or baked CSS keyframes) | npm |
| `packages/mcp` — `@icons-d2/mcp` | MCP server: AI agents search the icons and get SVG or platform code | npm |

The docs are in [`docs/`](./docs/README.md): installation, per-platform usage, props, sizing and color, tree-shaking,
animated icons, the MCP server, contributing and licensing.

## Use with AI agents (MCP)

`@icons-d2/mcp` lets an AI agent (Claude Code, Claude Desktop, Cursor, or any MCP client) search every icon and get
it as SVG or as ready-to-paste code for your platform. It runs on your machine with the icon data bundled: no network,
no account. Requires Node 20 or later.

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

Then ask things like "add a bell icon to the notifications button" or "give me the Solar trash icon in bold, 20px, as
SwiftUI". Tools and options: [MCP server](./docs/mcp.md).

## What this repo contains

This repo holds only what icons-d2 offers for free: the icon packages (static and animated), the MCP server, the scripts that generate
them, their licences and their docs. Nothing else is part of it.

## Develop

Requires Node 22.6+ and pnpm 11.

```bash
pnpm install
pnpm build      # generate icons → build every npm package
pnpm check      # build + typecheck + lint
```

| Script              | What it does                                                                 |
| ------------------- | ---------------------------------------------------------------------------- |
| `pnpm generate`     | Iconify JSON → every package (`node scripts/generate-icons.mjs vue` for one)  |
| `pnpm build:icons`  | `generate` + build every npm package                                         |
| `pnpm test:packages`| Angular server-render checks and MCP server tool checks                      |
| `pnpm build`        | Same as `build:icons`                                                        |
| `pnpm typecheck`    | `tsc` in every workspace                                                     |
| `pnpm run lint`     | oxlint                                                                       |

npm package output is git-ignored. The Swift, Flutter and Android sources are generated too but committed, because
SwiftPM, pub and Gradle install them straight from git. Run `swift build` at the root to compile the Swift package.

## Publish to npm

The npm packages are `@icons-d2/react`, `react-native`, `vue`, `svelte`, `angular`, `svg`, `animated` and `mcp`. Each has
`publishConfig.access: public`.

```bash
pnpm build                                              # generate and build every package
pnpm -r --filter "./packages/*" exec npm pack --dry-run # check each package's file list
pnpm -r --filter "./packages/*" publish --access public # needs `npm login` and the @icons-d2 npm org
```

Swift, Flutter and Android are not on npm: they install from this repo with SwiftPM, pub and Gradle.

## License

Code is MIT ([LICENSE](./LICENSE)). The icons are sourced from [Iconify](https://github.com/iconify/icon-sets), each
under its own license: **Solar by 480 Design, CC BY 4.0**; **Pixelarticons by
Gerrit Halfmann, MIT**; **withicons Sticker by Evergrow, MIT**; **Vadivam by Praveen Juge, MIT**. Full notices are in
[LICENSE-ICONS.md](./LICENSE-ICONS.md).
