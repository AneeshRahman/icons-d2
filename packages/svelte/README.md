# @icons-d2/svelte

> Package name is a placeholder until the project picks its final one.

[Solar](https://icon-sets.iconify.design/solar/), [Pixelarticons](https://icon-sets.iconify.design/pixelarticons/),
[withicons Sticker](https://icon-sets.iconify.design/withicons-sticker/) and [Vadivam](https://icon-sets.iconify.design/vadivam/)
icons as typed Svelte 5 components. Solar (10,157 icons in seven styles: Linear, Line Duotone, Line Dual, Broken, Outline, Bold, Bold
Duotone) is at the package root, Pixelarticons (1,036 icons in three styles) at [`/pixelarticons`](#pixelarticons),
withicons Sticker (1,000 multicolor icons) at [`/sticker`](#withicons-sticker) and Vadivam (2,070 outline icons) at
[`/vadivam`](#vadivam).
Each icon is a `.svelte` file with its SVG markup written out (no `{@html}`), so it compiles, server-renders and
hydrates like your own components.

```bash
npm i @icons-d2/svelte
```

```svelte
<script lang="ts">
  import { HomeLinear, StarBold } from '@icons-d2/svelte'
</script>

<HomeLinear />
<StarBold size={20} color="#ffb575" strokeWidth={2} title="Favorite" />
```

| Prop          | Type               | Default          | Notes                                                 |
| ------------- | ------------------ | ---------------- | ----------------------------------------------------- |
| `size`        | `number \| string` | `24`             | Width and height                                      |
| `color`       | `string`           | `'currentColor'` | Any CSS color                                         |
| `strokeWidth` | `number \| string` | set's native     | Stroked styles only. Solar `1.5`, Sticker `2`, Vadivam `2` |
| `title`       | `string`           | —                | Accessible name; without it the icon is `aria-hidden` |

Other attributes (`class`, `style`, `aria-*`, `onclick`, …) go to the `<svg>`, and children render inside it after the
icon's shapes. Deep imports compile only the icons you use, which keeps the dev server fast:
`import HomeLinear from '@icons-d2/svelte/icons/home-linear'`. Requires Svelte 5.20 or later (icons with masks use
`$props.id()` for unique ids).

## Pixelarticons

[Pixelarticons](https://icon-sets.iconify.design/pixelarticons/) by Gerrit Halfmann (1,036 icons: 652 shapes in three
styles) live at the `/pixelarticons` subpath, with the same props as Solar. Names can repeat across sets, so each set
has its own entry point.

```svelte
<script lang="ts">
  import { Home, HomeSharp, MugSolid } from '@icons-d2/svelte/pixelarticons'
</script>

<Home />
<MugSolid size={48} color="#ffb575" title="Coffee" />
```

Deep imports: `import Home from '@icons-d2/svelte/pixelarticons/icons/home'`.

Regular has no name suffix (`home` → `Home`); Sharp adds `-sharp` (332 icons, `HomeSharp`) and Solid adds `-solid` (53
icons, `MugSolid`). The icons are filled shapes on a 24-unit pixel grid, so `strokeWidth` does nothing; sizes that are
multiples of 24 keep every pixel crisp. They paint in `currentColor`, so `color` works as for Solar.

## withicons Sticker

[withicons Sticker](https://icon-sets.iconify.design/withicons-sticker/) by Evergrow (1,000 icons in one style) lives at
the `/sticker` subpath.

```svelte
<script lang="ts">
  import { Home, Search } from '@icons-d2/svelte/sticker'
</script>

<Home size={48} strokeWidth={2.5} title="Home" />
```

Deep imports: `import Home from '@icons-d2/svelte/sticker/icons/home'`.

Names have no suffix (`home` → `Home`). The icons are multicolor: each keeps its own palette (dark outline, colored
line, white fill, shine, soft shadow, sparkles), so `color` has no effect. `strokeWidth` defaults to `2`, the colored
line; the outline (3.1) and shine (0.64) scale with it, so `strokeWidth={3}` thickens every stroke by the same ratio.

## Vadivam

[Vadivam](https://icon-sets.iconify.design/vadivam/) by Praveen Juge (2,070 icons in one style, Outline) lives at the
`/vadivam` subpath.

```svelte
<script lang="ts">
  import { Bell, Search } from '@icons-d2/svelte/vadivam'
</script>

<Bell size={48} color="#ffb575" strokeWidth={2.5} title="Notifications" />
```

Deep imports: `import Bell from '@icons-d2/svelte/vadivam/icons/bell'`.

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
