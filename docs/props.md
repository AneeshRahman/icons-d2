# Props

Four icon props. Everything else is forwarded to the `<svg>` element. This page covers the React package,
`@icons-d2/react`. Each platform's own props are in [Platforms](platforms.md).

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `size` | `number \| string` | `24` | Width and height. Numbers are pixels; strings pass through, e.g. `"1em"`. |
| `color` | `string` | `currentColor` | Any CSS color. The default follows the surrounding text color. |
| `strokeWidth` | `number \| string` | `1.5` | Stroke width for Linear, Line Duotone, Line Dual and Broken. Filled styles ignore it. |
| `title` | `string` | — | Accessible name. Adds `role="img"`; without it the icon is `aria-hidden`. |
| `className` | `string` | — | Classes on the `<svg>`. |
| `ref` | `Ref<SVGSVGElement>` | — | Forwarded to the `<svg>` element. |

## Types

```tsx
// types.d.ts
import type { IconComponent, IconProps } from '@icons-d2/react'

interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'ref' | 'color'> {
  size?: number | string        // default 24
  color?: string                // default 'currentColor'
  strokeWidth?: number | string // default 1.5, stroked styles only
  title?: string                // accessible name
}

type IconComponent = ForwardRefExoticComponent<IconProps & RefAttributes<SVGSVGElement>> & {
  readonly iconName: string     // e.g. 'home-linear'
}
```

## What the component renders

```html
<HomeLinear size={20} />

// renders
<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"
     fill="none" color="currentColor" focusable="false" data-icon="home-linear" aria-hidden="true">
  <g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5">…</g>
</svg>
```

`data-icon` holds the Solar name, for tests and CSS selectors. Mask and clip-path ids are unique per instance.
