# Usage

Libraries, names, styles and accessibility. Examples use the React package, `@icons-d2/react`. For other platforms,
see [Platforms](platforms.md).

## Four libraries, one package

Solar is at the package root. Pixelarticons, Sticker and Vadivam have their own subpaths (`pixelarticons`, `sticker`,
`vadivam`), so names never clash.

| Library | Import from | Styles | Stroke width | License |
| --- | --- | --- | --- | --- |
| Solar | `@icons-d2/react` | 7: Linear, Line Duotone, Line Dual, Broken, Outline, Bold, Bold Duotone | 1.5 | CC BY 4.0 |
| Pixelarticons | `@icons-d2/react/pixelarticons` | 3: Regular, Sharp, Solid | — (filled pixels) | MIT |
| withicons Sticker | `@icons-d2/react/sticker` | 1: Sticker (multicolor) | 2 | MIT |
| Vadivam | `@icons-d2/react/vadivam` | 1: Outline | 2 | MIT |

```tsx
// libraries.ts
import { BellLinear } from '@icons-d2/react'            // Solar
import { Home, HomeSharp } from '@icons-d2/react/pixelarticons' // Pixelarticons
import { Search } from '@icons-d2/react/sticker'               // withicons Sticker
import { Bell } from '@icons-d2/react/vadivam'                 // Vadivam
```

Pixelarticons' Regular style has no suffix (`home` → `Home`). The other styles add theirs (`home-sharp` →
`HomeSharp`). `strokeWidth` defaults to each set's own width. Pixelarticons are filled, so `strokeWidth` does nothing.
Use multiples of 24px to keep them crisp. Sticker icons keep their own colors, so `color` does nothing.

## Names and styles

Solar has seven styles. The style is part of the component name.

| Style | Suffix | Component | Drawing |
| --- | --- | --- | --- |
| Linear | `-linear` | `HomeLinear` | Stroke 1.5, round caps |
| Line Duotone | `-line-duotone` | `HomeLineDuotone` | Stroke, secondary strokes at 50% opacity |
| Line Dual | `-line-dual` | `HomeLineDual` | Line Duotone with the secondary strokes at full opacity, marked `data-color="color-2"` so you can give them a second color |
| Broken | `-broken` | `HomeBroken` | Stroke with deliberate gaps |
| Outline | `-outline` | `HomeOutline` | The linear shape, expanded to fills |
| Bold | `-bold` | `HomeBold` | Solid fill |
| Bold Duotone | `-bold-duotone` | `HomeBoldDuotone` | Solid fill, secondary shapes at 50% opacity |

1,451 shapes in seven styles: 10,157 icons. Names that start with a digit get an `Icon` prefix.

## Named and deep imports

```tsx
// imports.ts
// Named import from the package root (tree-shaken by your bundler)
import { HomeLinear, StarBold } from '@icons-d2/react'

// Deep import: one module, no barrel to parse
import HomeLinear from '@icons-d2/react/icons/home-linear'
```

## Accessibility

Icons are `aria-hidden` by default. If an icon means something on its own, pass `title` or `aria-label`.

```tsx
// a11y.tsx
// Decorative: the button's text already says it
<button><TrashBinTrashLinear /> Delete</button>

// Icon-only control: label the button, not the icon
<button aria-label="Delete"><TrashBinTrashLinear /></button>

// Meaningful on its own
<DangerTriangleBold title="Failed" color="#ff6b61" />
```

## Styling

Other props go to the `<svg>`: `className`, `style`, events, `ref`. With Tailwind, use `size-*` and `text-*`.

```tsx
<HomeLinear className="size-6 text-violet-400" />
<StarBold size="2em" color="#ffb575" />
<HeartBoldDuotone size={40} style={{ color: '#ff75e3' }} />
```

## Picking icons at runtime

Use a map of the icons you need. Looking icons up by string from the whole package adds megabytes.

```tsx
// NavIcon.tsx
import { BellLinear, HomeLinear, SettingsLinear, type IconComponent } from '@icons-d2/react'

const ICONS = { home: HomeLinear, bell: BellLinear, settings: SettingsLinear } satisfies Record<string, IconComponent>

export function NavIcon({ name }: { name: keyof typeof ICONS }) {
  const Icon = ICONS[name]
  return <Icon size={20} />
}
```
