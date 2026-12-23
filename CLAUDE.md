# icons-d2: free-only repo

This repo is public, or will be. It holds only what icons-d2 offers for free.

## Free: belongs here
- The icon packages in `packages/`: react (`packages/icons`), react-native, vue, svelte, angular, svg, swift, flutter,
  android, the animated icons (`packages/animated`), and the MCP server (`packages/mcp`).
- The scripts that generate them: `scripts/generate-icons.mjs`, `scripts/lib/`, `scripts/targets/`.
- The licences: `LICENSE`, `LICENSE-ICONS.md`, and the copies inside each package.
- The docs: `README.md`, `docs/`, and each package's README.
- Workspace and build files: `package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `Package.swift`, `.oxlintrc.json`.

## Premium: never commit here
- The website (it was `apps/site`): landing page, icon browser, app shell, page templates.
- UI components (`components/ui`, `components/d2`, anything from the D2 UI or Pro D2 registries, such as `skeleton-01`
  or `spinner-pro-4`).
- Style guides, design tokens, colour and motion tokens, site CSS (`index.css`, `styles/`).
- Font files (`.woff`, `.woff2`, `.ttf`, `.otf`) and the `@font-face` styling for them.
- The logo and its animation, and the favicon.
- Site scripts: `sync-d2-tokens.mjs`, `check-search-terms.mjs`, `scripts/targets/site.mjs`.
- Anything else premium, now or planned. When unsure which side something is on, ask before adding it.

The premium work lives in a private repo outside this one: `~/Documents/Projects/icons-d2-site`. `.gitignore` blocks
the premium paths and font files so they can't be added back by accident. Don't force-add them (`git add -f`).

Icon packages, READMEs, docs and examples must not import, link to or describe premium code.

## Commands
- `pnpm install`, then `pnpm build` (generate every package from Iconify data and build the npm packages).
- `pnpm check` runs build, typecheck and lint.
