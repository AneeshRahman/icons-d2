# Animated icons

`@icons-d2/animated` adds micro-animations to [Solar](https://icon-sets.iconify.design/solar/) Linear icons. Each
motion moves, scales, rotates or draws the icon's own shapes with the Web Animations API. The artwork stays Solar's;
only the motion is added. It works on the `<svg>` of the matching icon from any icons-d2 package: React, React Native
Web, Vue, Svelte, Angular or plain SVG.

> **The package name is a placeholder** until the project picks its final one.

## Install

```bash
npm i @icons-d2/animated
```

## Motions

| Icon | Motion | Trigger |
| --- | --- | --- |
| `bell-linear` | Ring | hover |
| `heart-linear` | Beat | hover |
| `magnifier-linear` | Search | hover |
| `download-minimalistic-linear` | Download | hover |
| `check-circle-linear` | Draw check | hover |
| `settings-linear` | Turn | hover |
| `trash-bin-minimalistic-linear` | Open lid | hover |
| `hamburger-menu-linear` | Menu ↔ close | toggle |
| `refresh-linear` | Spin | hover |
| `eye-linear` | Blink | hover |

`hover` motions play once per trigger. `toggle` motions animate between two states: pass `on` to say which one. Every
motion is under about 650ms. When the user prefers reduced motion, hover motions become a short opacity dip and
toggles switch instantly.

## Play a motion

```tsx
import { useRef } from 'react'
import { BellLinear } from '@icons-d2/react'
import { playMotion } from '@icons-d2/animated'

export function BellButton() {
  const ref = useRef<SVGSVGElement>(null)
  return (
    <button type="button" aria-label="Notifications" onPointerEnter={() => ref.current && playMotion(ref.current, 'bell-linear')}>
      <BellLinear ref={ref} />
    </button>
  )
}
```

`playMotion(svg, name, { on, reduced })` returns the running `Animation`s, or `[]` when the icon has no motion. `on`
defaults to `false`. `reduced` defaults to the user's `prefers-reduced-motion` setting. Let a hover motion finish
before you start it again: check `animations.some(a => a.playState === 'running')`.

Plain HTML works the same way:

```js
import { playMotion } from '@icons-d2/animated'

const svg = document.querySelector('#menu-button svg')
let open = false
document.querySelector('#menu-button').addEventListener('click', () => {
  open = !open
  playMotion(svg, 'hamburger-menu-linear', { on: open })
})
```

## Bake a motion into an SVG file

`bakeMotion(name, svgMarkup)` returns the icon as a standalone SVG that animates on a loop with CSS keyframes and no
script. Use it for an `<img>`, a design tool or a platform without the Web Animations API. Pass the icon's untouched
SVG markup. It runs in a browser, and returns `undefined` when the name has no motion.

```js
import bellSvg from '@icons-d2/svg/svg/bell-linear.svg?raw'
import { bakeMotion } from '@icons-d2/animated'

const baked = bakeMotion('bell-linear', bellSvg)
baked.svg    // standalone SVG with an inline <style>
baked.markup // the SVG without its <style>
baked.css    // the keyframes on their own
```

## API

- `MOTIONS`: every motion (`name`, `label`, `trigger`, `play`).
- `MOTION_NAMES`: the icon names that have a motion.
- `getMotion(name)`: one motion, or `undefined`.
- `playMotion(svg, name, options?)`: plays a motion on a rendered icon.
- `bakeMotion(name, svgMarkup)`: bakes a motion into CSS keyframes.
- `partsOf(svg)`, `EASE_OUT`, `EASE_IN_OUT`: helpers for writing your own motions.

### Types

```ts
type PlayOptions = { reduced: boolean; on: boolean }

type Motion = {
  name: string
  label: string
  trigger: 'hover' | 'toggle'
  play: (svg: SVGSVGElement, opts: PlayOptions) => Animation[]
}

type BakedIcon = {
  name: string   // icon name, e.g. 'bell-linear'
  svg: string    // standalone SVG with an inline <style>
  markup: string // the same SVG without its <style>, one element per line
  css: string    // the CSS the <style> holds, one rule per line
}

function playMotion(svg: SVGSVGElement, name: string, options?: Partial<PlayOptions>): Animation[]
function getMotion(name: string): Motion | undefined
function bakeMotion(name: string, svgMarkup: string): BakedIcon | undefined
```

## License

The code is MIT. The icons are Solar by 480 Design, CC BY 4.0. Full notices are in the package's `LICENSE` and
`LICENSE-ICONS.md`. See [License](license.md).
