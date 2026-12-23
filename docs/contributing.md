# Contributing

How icons-d2 is built and how to change it.

## Repository layout

```text
icons-d2/
├─ packages/
│  ├─ icons/                  the React package (@icons-d2/react)
│  │  └─ src/create-icon.ts   the shared component factory (hand-written)
│  ├─ react-native/, vue/, svelte/, angular/, svg/
│  ├─ swift/, flutter/, android/
│  ├─ animated/               @icons-d2/animated
│  └─ mcp/                    @icons-d2/mcp, the MCP server (data/ is generated)
├─ scripts/
│  ├─ generate-icons.mjs      Iconify JSON (all four sets) → package modules
│  ├─ lib/                    icon set definitions (icon-sets.mjs) and shared helpers
│  └─ targets/                one generator per platform
├─ docs/
├─ Package.swift              SwiftPM manifest for packages/swift
└─ LICENSE, LICENSE-ICONS.md
```

## Develop

```bash
git clone https://github.com/godwin159/icons-d2
cd icons-d2
pnpm install
pnpm build        # generates icons and builds the packages
pnpm check        # build + typecheck + lint
```

Root scripts:

- `pnpm generate`: runs `scripts/generate-icons.mjs`.
- `pnpm build:icons`: `pnpm generate`, then builds every package in `packages/`.
- `pnpm build`: same as `pnpm build:icons`.
- `pnpm typecheck`: type-checks every package.
- `pnpm lint`: runs oxlint.
- `pnpm check`: build, typecheck and lint.
- `pnpm test:packages`: runs the Angular package's tests.

To generate only some platforms, name their targets:

```bash
node scripts/generate-icons.mjs react vue
```

## Where the icons come from

`scripts/generate-icons.mjs` reads each set from Iconify's [icon-sets](https://github.com/iconify/icon-sets) data
(`@iconify-json/solar`, `@iconify-json/pixelarticons`, `@iconify-json/withicons-sticker` and
`@iconify-json/vadivam`, pinned in the root `package.json`) and writes every platform's modules. Each file in
`scripts/targets/` generates one platform. Sets are defined in `scripts/lib/icon-sets.mjs`.

1. To update a set, bump its data package, run `pnpm build:icons`, and check the generator's output count. To add a
   set, add it to `icon-sets.mjs`, plus its section in `LICENSE-ICONS.md`.
2. Missing icon or a drawing bug? Report it to the set's authors
   ([480 Design](https://www.figma.com/community/file/1166831539721848736),
   [Gerrit Halfmann](https://github.com/halfmage/pixelarticons),
   [Evergrow](https://github.com/withevergrow/withicons),
   [Praveen Juge](https://github.com/praveenjuge/vadivam)) or to
   [Iconify](https://github.com/iconify/icon-sets/issues).
3. Changes to the component API go in `create-icon.ts` and the generator together.

## Pull requests

- Run `pnpm check` before opening a PR.
- Keep generated files out of commits. The exception is the Swift, Flutter and Android sources: SwiftPM, pub and
  Gradle read them from git, so they are committed.
- Keep each set's license notice intact in the packages and in `LICENSE-ICONS.md`.
