# @icons-d2/angular

> Package name is a placeholder until the project picks its final one.

[Solar](https://icon-sets.iconify.design/solar/), [Pixelarticons](https://icon-sets.iconify.design/pixelarticons/),
[withicons Sticker](https://icon-sets.iconify.design/withicons-sticker/) and [Vadivam](https://icon-sets.iconify.design/vadivam/)
icons for Angular: one standalone `<solar-icon>` component and tree-shakeable icon data. Solar (10,157 icons in seven
styles: Linear, Line Duotone, Line Dual, Broken, Outline, Bold, Bold Duotone) is at the package root, Pixelarticons (1,036 icons in
three styles) at [`/pixelarticons`](#pixelarticons), withicons Sticker (1,000 multicolor icons) at
[`/sticker`](#withicons-sticker) and Vadivam (2,070 outline icons) at [`/vadivam`](#vadivam), all drawn with the same
component. Icons are plain data objects, so your bundle only gets the ones you import. The component builds the SVG with `Renderer2` (no
`innerHTML`), so it is safe and works with server-side rendering.

```bash
npm i @icons-d2/angular
```

Requires Angular 17.1 or later (signal inputs).

```ts
import { Component } from '@angular/core'
import { BellLinear, HomeBold, SolarIcon } from '@icons-d2/angular'

@Component({
  selector: 'app-example',
  imports: [SolarIcon],
  template: `
    <solar-icon [icon]="BellLinear" />
    <solar-icon [icon]="HomeBold" [size]="20" color="#ffb575" title="Home" />
    <solar-icon [icon]="BellLinear" size="1.5rem" [strokeWidth]="2" label="Notifications" />
  `,
})
export class Example {
  protected readonly BellLinear = BellLinear
  protected readonly HomeBold = HomeBold
}
```

On Angular 17 and 18, also add `standalone: true` to the component.

| Input         | Type               | Default          | Notes                                                       |
| ------------- | ------------------ | ---------------- | ----------------------------------------------------------- |
| `icon`        | `SolarIconData`    | (required)       | Any icon export of any set, e.g. `BellLinear`, `MugSolid`   |
| `size`        | `number \| string` | `24`             | Width and height                                            |
| `color`       | `string`           | `'currentColor'` | Any CSS color                                               |
| `strokeWidth` | `number \| string` | set's native     | Stroked styles only. Solar `1.5`, Sticker `2`, Vadivam `2`  |
| `title`       | `string`           | —                | Accessible name as `<title>` (also shows as a tooltip)      |
| `label`       | `string`           | —                | Accessible name as `aria-label`, no tooltip                 |

With a `title` or `label` the `<svg>` gets `role="img"`; without one it is `aria-hidden`. The host `<solar-icon>`
element is `display: inline-flex`; put classes and styles on it, and the icon follows its text color.

Deep imports work too: `import { BellLinear } from '@icons-d2/angular/icons/bell-linear'`.

## Pixelarticons

[Pixelarticons](https://icon-sets.iconify.design/pixelarticons/) by Gerrit Halfmann (1,036 icons: 652 shapes in three
styles) live at the `/pixelarticons` subpath, with the same props as Solar. Names can repeat across sets, so each set
has its own entry point.

```ts
import { Component } from '@angular/core'
import { Home, MugSolid, SolarIcon } from '@icons-d2/angular/pixelarticons'

@Component({
  selector: 'app-coffee',
  imports: [SolarIcon],
  template: `
    <solar-icon [icon]="Home" />
    <solar-icon [icon]="MugSolid" [size]="48" color="#ffb575" title="Coffee" />
  `,
})
export class Coffee {
  protected readonly Home = Home
  protected readonly MugSolid = MugSolid
}
```

Deep imports: `import { Home } from '@icons-d2/angular/pixelarticons/icons/home'`.

Regular has no name suffix (`home` → `Home`); Sharp adds `-sharp` (332 icons, `HomeSharp`) and Solid adds `-solid` (53
icons, `MugSolid`). The icons are filled shapes on a 24-unit pixel grid, so `strokeWidth` does nothing; sizes that are
multiples of 24 keep every pixel crisp. They paint in `currentColor`, so `color` works as for Solar.

## withicons Sticker

[withicons Sticker](https://icon-sets.iconify.design/withicons-sticker/) by Evergrow (1,000 icons in one style) lives at
the `/sticker` subpath.

```ts
import { Component } from '@angular/core'
import { Home, SolarIcon } from '@icons-d2/angular/sticker'

@Component({
  selector: 'app-home-tab',
  imports: [SolarIcon],
  template: `<solar-icon [icon]="Home" [size]="48" [strokeWidth]="2.5" title="Home" />`,
})
export class HomeTab {
  protected readonly Home = Home
}
```

Deep imports: `import { Home } from '@icons-d2/angular/sticker/icons/home'`. Each Sticker data object carries
`baseStrokeWidth: 2`.

Names have no suffix (`home` → `Home`). The icons are multicolor: each keeps its own palette (dark outline, colored
line, white fill, shine, soft shadow, sparkles), so `color` has no effect. `strokeWidth` defaults to `2`, the colored
line; the outline (3.1) and shine (0.64) scale with it, so `[strokeWidth]="3"` thickens every stroke by the same ratio.

## Vadivam

[Vadivam](https://icon-sets.iconify.design/vadivam/) by Praveen Juge (2,070 icons in one style, Outline) lives at the
`/vadivam` subpath.

```ts
import { Component } from '@angular/core'
import { Bell, SolarIcon } from '@icons-d2/angular/vadivam'

@Component({
  selector: 'app-notifications',
  imports: [SolarIcon],
  template: `<solar-icon [icon]="Bell" [size]="48" color="#ffb575" [strokeWidth]="2.5" title="Notifications" />`,
})
export class Notifications {
  protected readonly Bell = Bell
}
```

Deep imports: `import { Bell } from '@icons-d2/angular/vadivam/icons/bell'`. Each Vadivam data object carries
`baseStrokeWidth: 2`.

Names have no suffix (`bell` → `Bell`). The icons are single-color strokes with round caps, painted in `currentColor`,
so `color` works as for Solar. `strokeWidth` defaults to `2`, the set's native width.

## License

- Code: MIT (`LICENSE`).
- Icons (`LICENSE-ICONS.md`):
  - **Solar by 480 Design, CC BY 4.0** (package root). Credit the authors when you share the icons.
  - **Pixelarticons by Gerrit Halfmann, MIT** (`/pixelarticons`). Keep the copyright and permission notice with copies
    of the icons; no visible credit is required.
  - **withicons Sticker by Evergrow, MIT** (`/sticker`). Keep the copyright and permission notice with copies of the
    icons; no visible credit is required.
  - **Vadivam by Praveen Juge, MIT** (`/vadivam`). Keep the copyright and permission notice with copies of the icons;
    no visible credit is required.
