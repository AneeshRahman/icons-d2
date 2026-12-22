# @icons-d2/react

> Package name is a placeholder until the project picks its final one.

Tree-shakeable, typed React components for four open-source icon sets:

- [Solar](https://icon-sets.iconify.design/solar/) at the package root: 10,157 icons in seven styles (Linear, Line Duotone, Line Dual,
  Broken, Outline, Bold, Bold Duotone).
- [Pixelarticons](https://icon-sets.iconify.design/pixelarticons/) at `@icons-d2/react/pixelarticons`: 1,036 pixel-art
  icons in three styles.
- [withicons Sticker](https://icon-sets.iconify.design/withicons-sticker/) at `@icons-d2/react/sticker`: 1,000
  multicolor sticker icons.
- [Vadivam](https://icon-sets.iconify.design/vadivam/) at `@icons-d2/react/vadivam`: 2,070 outline icons.

```bash
npm i @icons-d2/react
```

```tsx
import { HomeLinear, StarBold } from '@icons-d2/react'

export function Example() {
  return (
    <>
      <HomeLinear />
      <StarBold size={20} color="#ffb575" title="Favorite" />
    </>
  )
}
```

| Prop          | Type               | Default          | Notes                                                 |
| ------------- | ------------------ | ---------------- | ----------------------------------------------------- |
| `size`        | `number \| string` | `24`             | Width and height                                      |
| `color`       | `string`           | `'currentColor'` | Any CSS color                                         |
| `strokeWidth` | `number \| string` | `1.5` / `2`      | Stroked styles only. Solar 1.5, Sticker 2, Vadivam 2  |
| `title`       | `string`           | —                | Accessible name; without it the icon is `aria-hidden` |

Other props go to the `<svg>`. Deep imports work too: `import HomeLinear from '@icons-d2/react/icons/home-linear'`.

## Pixelarticons

```tsx
import { Home, HomeSharp, MugSolid } from '@icons-d2/react/pixelarticons'
import Home from '@icons-d2/react/pixelarticons/icons/home' // deep import

<MugSolid size={48} color="#ffb575" title="Coffee" />
```

Styles are Regular (no suffix: `home` → `Home`), Sharp (`-sharp`, 332 icons: `HomeSharp`) and Solid (`-solid`, 53
icons: `MugSolid`). The icons are filled shapes on a 24-unit pixel grid: `strokeWidth` does nothing, and sizes that are
multiples of 24 keep every pixel crisp. `color` works as for Solar.

## withicons Sticker

```tsx
import { Home, Search } from '@icons-d2/react/sticker'
import Home from '@icons-d2/react/sticker/icons/home' // deep import

<Home size={48} strokeWidth={2.5} title="Home" />
```

One style, no name suffix (`home` → `Home`). The icons are multicolor: each carries its own palette (dark outline,
colored line, white fill, shine, soft shadow, sparkles), so `color` has no effect. `strokeWidth` defaults to `2` (the
colored line); the outline (3.1) and shine (0.64) scale with it.

## Vadivam

```tsx
import { Bell, Search } from '@icons-d2/react/vadivam'
import Bell from '@icons-d2/react/vadivam/icons/bell' // deep import

<Bell size={48} color="#ffb575" strokeWidth={2.5} title="Notifications" />
```

One style, Outline, with no name suffix (`bell` → `Bell`). The icons are single-color strokes with round caps in
`currentColor`, so `color` works as for Solar. `strokeWidth` defaults to `2`, the set's native width.

## License

- Code: MIT (`LICENSE`).
- Solar icons: **Solar by 480 Design, CC BY 4.0** (`LICENSE-ICONS.md`). Credit the authors when you share the icons.
- Pixelarticons: **Pixelarticons by Gerrit Halfmann, MIT** (`LICENSE-ICONS.md`). Keep its notice in copies of the icons.
- withicons Sticker: **withicons Sticker by Evergrow, MIT** (`LICENSE-ICONS.md`). Keep its notice in copies of the
  icons.
- Vadivam: **Vadivam by Praveen Juge, MIT** (`LICENSE-ICONS.md`). Keep its notice in copies of the icons.
