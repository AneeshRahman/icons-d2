# Installation

Install the package, import an icon, render it. Types ship in the package.

## Install

These commands are for React. For other platforms, see [Platforms](platforms.md).

```bash
npm i @icons-d2/react
```

```bash
pnpm add @icons-d2/react
```

```bash
yarn add @icons-d2/react
```

```bash
bun add @icons-d2/react
```

> **The package name is a placeholder.** `@icons-d2/react` is a working name until the project picks its final one.

## Requirements

- React 18 or newer. Works in Server Components.
- An ESM bundler or runtime (Vite, Next.js, webpack 5, Rollup, esbuild, Bun). The package is ESM only.
- TypeScript is optional. Types are included.

## Your first icon

```tsx
import { HomeLinear } from '@icons-d2/react'

export function Nav() {
  return <HomeLinear />
}
```

Names are the Solar name in PascalCase, style included: `home-linear` becomes `HomeLinear`. Browse Solar names at
[icon-sets.iconify.design/solar](https://icon-sets.iconify.design/solar/), or read the `manifest.json` that ships in
each package.

## Next steps

- [Usage](usage.md): names, styles, accessibility.
- [Props](props.md): `size`, `color`, `strokeWidth`, `title`.
- [License](license.md): Solar needs credit (CC BY 4.0). Pixelarticons, Sticker and Vadivam are MIT.
