# @icons-d2/react-native

> Package name is a placeholder until the project picks its final one.

[Solar](https://icon-sets.iconify.design/solar/), [Pixelarticons](https://icon-sets.iconify.design/pixelarticons/),
[withicons Sticker](https://icon-sets.iconify.design/withicons-sticker/) and [Vadivam](https://icon-sets.iconify.design/vadivam/)
icons as typed React Native components built on [react-native-svg](https://github.com/software-mansion/react-native-svg).
Solar (10,157 icons in seven styles: Linear, Line Duotone, Line Dual, Broken, Outline, Bold, Bold Duotone) is at the package root,
Pixelarticons (1,036 icons in three styles) at [`/pixelarticons`](#pixelarticons), withicons Sticker (1,000 multicolor
icons) at [`/sticker`](#withicons-sticker) and Vadivam (2,070 outline icons) at [`/vadivam`](#vadivam).
Works with Expo and react-native-web.

```bash
npm i @icons-d2/react-native react-native-svg
# Expo: npx expo install react-native-svg
```

```tsx
import HomeLinear from '@icons-d2/react-native/icons/home-linear'
import StarBold from '@icons-d2/react-native/icons/star-bold'

export function Example() {
  return (
    <>
      <HomeLinear />
      <StarBold size={20} color="#ffb575" strokeWidth={2} title="Favorite" />
    </>
  )
}
```

Named imports work too (`import { HomeLinear, StarBold } from '@icons-d2/react-native'`), but Metro does not
tree-shake, so the barrel pulls every icon into your bundle. Prefer the deep imports above:
`import HomeLinear from '@icons-d2/react-native/icons/home-linear'`.

| Prop          | Type               | Default          | Notes                                                                   |
| ------------- | ------------------ | ---------------- | ----------------------------------------------------------------------- |
| `size`        | `number \| string` | `24`             | Width and height                                                        |
| `color`       | `ColorValue`       | `'currentColor'` | Any React Native color                                                  |
| `strokeWidth` | `number \| string` | set's native     | Stroked styles only. Solar `1.5`, Sticker `2`, Vadivam `2`              |
| `title`       | `string`           | —                | Accessibility label; without it the icon is hidden from screen readers |

Other props (`style`, `onPress`, `testID`, accessibility props, …) go to react-native-svg's `<Svg>`, and `ref` gives you
the `Svg` instance. With a `title` or `accessibilityLabel` the icon is `accessible` with role `image`; otherwise it is
excluded from the accessibility tree. Each component also has a static `iconName` (`HomeLinear.iconName === 'home-linear'`).

## Pixelarticons

[Pixelarticons](https://icon-sets.iconify.design/pixelarticons/) by Gerrit Halfmann (1,036 icons: 652 shapes in three
styles) live at the `/pixelarticons` subpath, with the same props as Solar. Names can repeat across sets, so each set
has its own entry point.

```tsx
import Home from '@icons-d2/react-native/pixelarticons/icons/home'
import MugSolid from '@icons-d2/react-native/pixelarticons/icons/mug-solid'

export function Coffee() {
  return (
    <>
      <Home />
      <MugSolid size={48} color="#ffb575" title="Coffee" />
    </>
  )
}
```

The barrel works too (`import { Home, HomeSharp, MugSolid } from '@icons-d2/react-native/pixelarticons'`); prefer deep
imports for the same Metro reason.

Regular has no name suffix (`home` → `Home`); Sharp adds `-sharp` (332 icons, `HomeSharp`) and Solid adds `-solid` (53
icons, `MugSolid`). The icons are filled shapes on a 24-unit pixel grid, so `strokeWidth` does nothing; sizes that are
multiples of 24 keep every pixel crisp. They paint in `currentColor`, so `color` works as for Solar.

## withicons Sticker

[withicons Sticker](https://icon-sets.iconify.design/withicons-sticker/) by Evergrow (1,000 icons in one style) lives at
the `/sticker` subpath.

```tsx
import Home from '@icons-d2/react-native/sticker/icons/home'

export function HomeTab() {
  return <Home size={48} strokeWidth={2.5} title="Home" />
}
```

The barrel is `@icons-d2/react-native/sticker`; prefer deep imports.

Names have no suffix (`home` → `Home`). The icons are multicolor: each keeps its own palette (dark outline, colored
line, white fill, shine, soft shadow, sparkles), so `color` has no effect. `strokeWidth` defaults to `2`, the colored
line; the outline (3.1) and shine (0.64) scale with it, so `strokeWidth={3}` thickens every stroke by the same ratio.

## Vadivam

[Vadivam](https://icon-sets.iconify.design/vadivam/) by Praveen Juge (2,070 icons in one style, Outline) lives at the
`/vadivam` subpath.

```tsx
import Bell from '@icons-d2/react-native/vadivam/icons/bell'

export function Notifications() {
  return <Bell size={48} color="#ffb575" strokeWidth={2.5} title="Notifications" />
}
```

The barrel is `@icons-d2/react-native/vadivam`; prefer deep imports.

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
