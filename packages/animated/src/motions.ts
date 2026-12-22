/**
 * Micro-animations for Solar Linear icons, driven by the Web Animations API on the icon's own parts (its paths and
 * circles, in document order). Nothing is redrawn: each motion moves, scales, rotates or strokes the original shapes,
 * so the artwork stays Solar's (CC BY 4.0, 480 Design) and only the motion is ours.
 *
 * Timing follows emil-design-eng: strong custom ease-out for things arriving, strong ease-in-out for things moving in
 * place, each step eased on its own, nothing past ~650ms (these are decorative, so a little over the 300ms UI rule),
 * and a plain opacity dip under prefers-reduced-motion. The check uses transitions.dev's success-check recipe
 * (10-success-check: stroke draw + rotate + overshooting Y-bob + blur) scaled down to a 24px icon.
 */

export const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)'
export const EASE_IN_OUT = 'cubic-bezier(0.77, 0, 0.175, 1)'
/** transitions.dev success check: --check-ease-out / --check-ease-path. */
const CHECK_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'
/** transitions.dev success check: --check-ease-bob, a small overshoot that settles. */
const CHECK_BOB = 'cubic-bezier(0.34, 1.35, 0.64, 1)'

type Part = SVGGraphicsElement
export type PlayOptions = { reduced: boolean; on: boolean }

export type Motion = {
  /** Solar icon name, as in every icons-d2 package (`bell-linear` is `BellLinear` in the component packages). */
  name: string
  /** What the motion shows, e.g. `Ring`. */
  label: string
  /** `hover` plays once on hover and click; `toggle` flips between two states on click. */
  trigger: 'hover' | 'toggle'
  play: (svg: SVGSVGElement, opts: PlayOptions) => Animation[]
}

/** The icon's drawable shapes in document order: index 0 is the first <path>/<circle> in the Solar SVG. */
export const partsOf = (svg: SVGSVGElement): Part[] => Array.from(svg.querySelectorAll<Part>('path, circle, rect, line, ellipse'))
/** The group that holds every part (Solar wraps multi-part icons in one <g>), or the svg itself. */
const rootOf = (svg: SVGSVGElement): Part => svg.querySelector<Part>(':scope > g') ?? svg

/**
 * Animates a part around a point given in the icon's 24×24 coordinates. With more than two keyframes the easing goes
 * on every step (each swing of a bell eases on its own) instead of stretching one curve over the whole motion.
 */
function move(el: Element, keyframes: Keyframe[], options: KeyframeAnimationOptions, origin = '12px 12px'): Animation {
  const style = (el as SVGElement).style
  style.transformBox = 'view-box'
  style.transformOrigin = origin
  if (keyframes.length <= 2) return el.animate(keyframes, options)
  const { easing = 'linear', ...rest } = options
  return el.animate(
    keyframes.map(k => ({ easing, ...k })),
    rest,
  )
}

/** The reduced-motion stand-in: a short dip in opacity that still confirms the interaction. */
const blink = (svg: SVGSVGElement) => [rootOf(svg).animate([{ opacity: 1 }, { opacity: 0.45 }, { opacity: 1 }], { duration: 220, easing: 'ease' })]

/** Draws a stroke on from its start, using a normalized path length so no measuring is needed. */
function drawOn(el: Part, options: KeyframeAnimationOptions): Animation {
  el.setAttribute('pathLength', '1')
  return el.animate(
    [
      { strokeDasharray: '1 1', strokeDashoffset: 1 },
      { strokeDasharray: '1 1', strokeDashoffset: 0 },
    ],
    options,
  )
}

export const MOTIONS: Motion[] = [
  {
    name: 'bell-linear',
    label: 'Ring',
    trigger: 'hover',
    play(svg, { reduced }) {
      if (reduced) return blink(svg)
      const [body, clapper] = partsOf(svg)
      return [
        // A damped swing from the hanger at the top.
        move(body, [0, 14, -11, 7, -4, 2, 0].map(d => ({ transform: `rotate(${d}deg)` })), { duration: 620, easing: EASE_IN_OUT }, '12px 2px'),
        // The clapper lags the bell and swings the other way.
        move(clapper, [0, -2.2, 2, -1.2, 0.6, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 620, delay: 50, easing: EASE_IN_OUT }),
      ]
    },
  },
  {
    name: 'heart-linear',
    label: 'Beat',
    trigger: 'hover',
    play(svg, { reduced }) {
      if (reduced) return blink(svg)
      const [heart] = partsOf(svg)
      return [
        move(
          heart,
          [
            { transform: 'scale(1)' },
            { transform: 'scale(1.16)', offset: 0.18 },
            { transform: 'scale(0.96)', offset: 0.38 },
            { transform: 'scale(1.08)', offset: 0.56 },
            { transform: 'scale(1)' },
          ],
          { duration: 560, easing: EASE_OUT },
          '12px 13px',
        ),
      ]
    },
  },
  {
    name: 'magnifier-linear',
    label: 'Search',
    trigger: 'hover',
    play(svg, { reduced }) {
      if (reduced) return blink(svg)
      // The lens looks around in a small loop, then settles.
      const path = [
        [0, 0],
        [-1.6, -1.2],
        [1.4, -1.6],
        [1.2, 1.2],
        [0, 0],
      ]
      return [move(rootOf(svg), path.map(([x, y]) => ({ transform: `translate(${x}px, ${y}px)` })), { duration: 640, easing: EASE_IN_OUT })]
    },
  },
  {
    name: 'download-minimalistic-linear',
    label: 'Download',
    trigger: 'hover',
    play(svg, { reduced }) {
      if (reduced) return blink(svg)
      const [tray, arrow] = partsOf(svg)
      return [
        // The arrow drops into the tray and a new one falls in from above.
        move(
          arrow,
          [
            { transform: 'translateY(0)', opacity: 1 },
            { transform: 'translateY(5px)', opacity: 0, offset: 0.34 },
            { transform: 'translateY(-7px)', opacity: 0, offset: 0.35 },
            { transform: 'translateY(0)', opacity: 1 },
          ],
          { duration: 600, easing: EASE_OUT },
        ),
        // The tray dips as the arrow lands.
        move(
          tray,
          [
            { transform: 'translateY(0)' },
            { transform: 'translateY(0)', offset: 0.2 },
            { transform: 'translateY(1.2px)', offset: 0.34 },
            { transform: 'translateY(0)', offset: 0.6 },
            { transform: 'translateY(0)' },
          ],
          { duration: 600, easing: EASE_OUT },
        ),
      ]
    },
  },
  {
    name: 'check-circle-linear',
    label: 'Draw check',
    trigger: 'hover',
    play(svg, { reduced }) {
      if (reduced) return blink(svg)
      const [ring, check] = partsOf(svg)
      return [
        // The ring gives a small press, like the button that confirmed it.
        move(ring, [{ transform: 'scale(1)' }, { transform: 'scale(0.92)', offset: 0.3 }, { transform: 'scale(1)' }], { duration: 420, easing: EASE_OUT }),
        // transitions.dev success check, at icon scale: the tick rotates upright (from 80° → 24°), bobs up from 40px →
        // 3px below with a slight overshoot, sharpens from blur, and its stroke draws on 80ms in.
        move(check, [{ transform: 'rotate(24deg)', opacity: 0 }, { transform: 'rotate(0deg)', opacity: 1 }], { duration: 550, easing: CHECK_EASE, fill: 'backwards' }),
        check.animate([{ translate: '0 3px' }, { translate: '0 0' }], { duration: 450, easing: CHECK_BOB, fill: 'backwards' }),
        check.animate([{ filter: 'blur(1.5px)' }, { filter: 'blur(0)' }], { duration: 500, easing: CHECK_EASE, fill: 'backwards' }),
        drawOn(check, { duration: 550, delay: 80, easing: CHECK_EASE, fill: 'backwards' }),
      ]
    },
  },
  {
    name: 'settings-linear',
    label: 'Turn',
    trigger: 'hover',
    play(svg, { reduced }) {
      if (reduced) return blink(svg)
      const [hub, gear] = partsOf(svg)
      return [
        // The gear has six teeth, so a 120° turn ends exactly where it started.
        move(gear, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(120deg)' }], { duration: 640, easing: EASE_IN_OUT }),
        move(hub, [{ transform: 'scale(1)' }, { transform: 'scale(0.8)', offset: 0.5 }, { transform: 'scale(1)' }], { duration: 640, easing: EASE_IN_OUT }),
      ]
    },
  },
  {
    name: 'trash-bin-minimalistic-linear',
    label: 'Open lid',
    trigger: 'hover',
    play(svg, { reduced }) {
      if (reduced) return blink(svg)
      const [handle, lid] = partsOf(svg)
      // The lid hinges on its left end, lifts, and drops back with a small settle.
      const frames = [
        { transform: 'translateY(0) rotate(0deg)' },
        { transform: 'translateY(-2.5px) rotate(-14deg)', offset: 0.4 },
        { transform: 'translateY(0) rotate(2deg)', offset: 0.78 },
        { transform: 'translateY(0) rotate(0deg)' },
      ]
      const options = { duration: 580, easing: EASE_OUT }
      return [move(handle, frames, options, '3.5px 6px'), move(lid, frames, options, '3.5px 6px')]
    },
  },
  {
    name: 'hamburger-menu-linear',
    label: 'Menu ↔ close',
    trigger: 'toggle',
    play(svg, { reduced, on }) {
      const [top, middle, bottom] = partsOf(svg)
      const options: KeyframeAnimationOptions = { duration: reduced ? 0 : 260, easing: EASE_IN_OUT, fill: 'forwards' }
      // Single end keyframes: each animation starts from wherever the line is now, so rapid clicks reverse smoothly.
      return [
        move(top, [{ transform: on ? 'translateY(5px) rotate(45deg) scaleX(0.88)' : 'none' }], options, '12px 7px'),
        move(middle, [{ transform: on ? 'scaleX(0.2)' : 'none', opacity: on ? 0 : 1 }], options),
        move(bottom, [{ transform: on ? 'translateY(-5px) rotate(-45deg) scaleX(0.88)' : 'none' }], options, '12px 17px'),
      ]
    },
  },
  {
    name: 'refresh-linear',
    label: 'Spin',
    trigger: 'hover',
    play(svg, { reduced }) {
      if (reduced) return blink(svg)
      // Two arrows: the icon repeats every 180°.
      return [move(rootOf(svg), [{ transform: 'rotate(0deg)' }, { transform: 'rotate(180deg)' }], { duration: 560, easing: EASE_IN_OUT })]
    },
  },
  {
    name: 'eye-linear',
    label: 'Blink',
    trigger: 'hover',
    play(svg, { reduced }) {
      if (reduced) return blink(svg)
      const [lid, pupil] = partsOf(svg)
      const frames = [{ transform: 'scaleY(1)' }, { transform: 'scaleY(0.12)', offset: 0.4 }, { transform: 'scaleY(1)' }]
      return [
        move(lid, frames, { duration: 300, easing: EASE_IN_OUT }),
        move(pupil, frames, { duration: 300, easing: EASE_IN_OUT }),
        // After the blink the pupil glances aside and back.
        move(
          pupil,
          [
            { transform: 'translateX(0)' },
            { transform: 'translateX(2.2px)', offset: 0.45 },
            { transform: 'translateX(2.2px)', offset: 0.65 },
            { transform: 'translateX(0)' },
          ],
          { duration: 560, delay: 300, easing: EASE_IN_OUT, composite: 'add' },
        ),
      ]
    },
  },
]

/** Every icon name that has a motion. */
export const MOTION_NAMES: readonly string[] = MOTIONS.map(m => m.name)

/** The motion for a Solar icon name, or undefined when that icon has none. */
export const getMotion = (name: string): Motion | undefined => MOTIONS.find(m => m.name === name)

const prefersReducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Plays an icon's motion on a rendered icon: pass the `<svg>` element of the matching Solar icon from any icons-d2
 * package (React, Vue, Svelte, Angular, plain SVG). Returns the running animations, or an empty array when the name
 * has no motion. Reduced motion follows the user's setting unless you pass `reduced`. For `toggle` motions, pass
 * `on` to say which state to animate to.
 */
export function playMotion(svg: SVGSVGElement, name: string, { on = false, reduced = prefersReducedMotion() }: Partial<PlayOptions> = {}): Animation[] {
  const motion = getMotion(name)
  return motion ? motion.play(svg, { on, reduced }) : []
}
