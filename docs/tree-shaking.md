# Tree-shaking

Only the icons you import end up in your bundle. This page covers the React package, `@icons-d2/react`.

## How the package is built

- One ES module per icon in `dist/icons/`, sharing one `createIcon` (about 1 KB).
- The root `index.js` only re-exports them. Every icon is marked `/*#__PURE__*/`.
- `"sideEffects": false` in `package.json`.

## Measured

| Import | Minified | Gzip |
| --- | --- | --- |
| `{ HomeLinear, StarBold, HeartBoldDuotone }` | 4.0 KB | 2.0 KB |
| `export *` (all 10,157 Solar icons) | 12.9 MB | 2.4 MB |

Vite 8 library build, React external, minified. Reproduce with `pnpm build:icons` and any bundler.

## Bundler notes

### Vite

Production builds tree-shake by default. For faster dev startup, use deep imports or exclude the package from
`optimizeDeps`.

### Next.js

Add the package to `experimental.optimizePackageImports`.

```ts
// next.config.ts
export default {
  experimental: { optimizePackageImports: ['@icons-d2/react'] },
}
```

### webpack, Rollup, esbuild

Production mode tree-shakes named imports. If the whole set ends up in your bundle, check for `import *`, lookups by
string, or CommonJS interop.

> **Avoid importing everything.** `import * as Icons` with `Icons[name]` keeps every icon. Use a map (see
> [Usage](usage.md#picking-icons-at-runtime)).
