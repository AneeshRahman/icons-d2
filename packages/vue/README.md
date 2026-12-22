# @icons-d2/vue

> Package name is a placeholder until the project picks its final one.

[Solar](https://icon-sets.iconify.design/solar/), [Pixelarticons](https://icon-sets.iconify.design/pixelarticons/),
[withicons Sticker](https://icon-sets.iconify.design/withicons-sticker/) and [Vadivam](https://icon-sets.iconify.design/vadivam/)
icons as tree-shakeable, typed Vue 3 components. Solar (10,157 icons in seven styles: Linear, Line Duotone, Line Dual, Broken,
Outline, Bold, Bold Duotone) is at the package root, Pixelarticons (1,036 icons in three styles) at
[`/pixelarticons`](#pixelarticons), withicons Sticker (1,000 multicolor icons) at [`/sticker`](#withicons-sticker) and
Vadivam (2,070 outline icons) at [`/vadivam`](#vadivam).

```bash
npm i @icons-d2/vue
```

```vue
<script setup lang="ts">
import { HomeLinear, StarBold } from '@icons-d2/vue'
</script>

<template>
  <HomeLinear />
  <StarBold :size="20" color="#ffb575" :stroke-width="2" title="Favorite" />
</template>
```

| Prop          | Type               | Default          | Notes                                                 |
| ------------- | ------------------ | ---------------- | ----------------------------------------------------- |
| `size`        | `number \| string` | `24`             | Width and height                                      |
| `color`       | `string`           | `'currentColor'` | Any CSS color                                         |
| `strokeWidth` | `number \| string` | set's native     | Stroked styles only. Solar `1.5`, Sticker `2`, Vadivam `2` |
| `title`       | `string`           | —                | Accessible name; without it the icon is `aria-hidden` |

Other attributes (`class`, `style`, `aria-*`, listeners) fall through to the `<svg>`, and the default slot renders
extra SVG content inside it. Deep imports work too: `import HomeLinear from '@icons-d2/vue/icons/home-linear'`.
Requires Vue 3.5 or later (icons with masks use `useId()` for SSR-safe unique ids).

## Pixelarticons

[Pixelarticons](https://icon-sets.iconify.design/pixelarticons/) by Gerrit Halfmann (1,036 icons: 652 shapes in three
styles) live at the `/pixelarticons` subpath, with the same props as Solar. Names can repeat across sets, so each set
has its own entry point.

```vue
<script setup lang="ts">
import { Home, HomeSharp, MugSolid } from '@icons-d2/vue/pixelarticons'
</script>

<template>
  <Home />
  <MugSolid :size="48" color="#ffb575" title="Coffee" />
</template>
```

Deep imports: `import Home from '@icons-d2/vue/pixelarticons/icons/home'`.

Regular has no name suffix (`home` → `Home`); Sharp adds `-sharp` (332 icons, `HomeSharp`) and Solid adds `-solid` (53
icons, `MugSolid`). The icons are filled shapes on a 24-unit pixel grid, so `strokeWidth` does nothing; sizes that are
multiples of 24 keep every pixel crisp. They paint in `currentColor`, so `color` works as for Solar.

## withicons Sticker

[withicons Sticker](https://icon-sets.iconify.design/withicons-sticker/) by Evergrow (1,000 icons in one style) lives at
the `/sticker` subpath.

```vue
<script setup lang="ts">
import { Home, Search } from '@icons-d2/vue/sticker'
</script>

<template>
  <Home :size="48" :stroke-width="2.5" title="Home" />
</template>
```

Deep imports: `import Home from '@icons-d2/vue/sticker/icons/home'`.

Names have no suffix (`home` → `Home`). The icons are multicolor: each keeps its own palette (dark outline, colored
line, white fill, shine, soft shadow, sparkles), so `color` has no effect. `strokeWidth` defaults to `2`, the colored
line; the outline (3.1) and shine (0.64) scale with it, so `:stroke-width="3"` thickens every stroke by the same ratio.

## Vadivam

[Vadivam](https://icon-sets.iconify.design/vadivam/) by Praveen Juge (2,070 icons in one style, Outline) lives at the
`/vadivam` subpath.

```vue
<script setup lang="ts">
import { Bell, Search } from '@icons-d2/vue/vadivam'
</script>

<template>
  <Bell :size="48" color="#ffb575" :stroke-width="2.5" title="Notifications" />
</template>
```

Deep imports: `import Bell from '@icons-d2/vue/vadivam/icons/bell'`.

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
