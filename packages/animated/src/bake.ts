import { getMotion, type Motion } from './motions.js'

/** Sampling step: one keyframe per 60fps frame before simplification. */
const FRAME_MS = 1000 / 60
/** Pause after each played phase before the loop continues, so the copied icon breathes like a hover does. */
const REST_MS = 1000
/** How far (in the value's own units) a dropped frame may sit from the straight line between its neighbours. */
const TOLERANCE = 0.002

const NUMBER = /-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi
const kebab = (prop: string) => prop.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`)
const round = (value: string) => value.replace(NUMBER, n => String(+Number(n).toFixed(3) || 0))
const KEYFRAME_META = new Set(['offset', 'computedOffset', 'easing', 'composite'])

type Track = { el: Element; props: string[] }
type Frame = { time: number; values: string[][] }
/** A Solar icon with its motion baked in as CSS keyframes. */
export type BakedIcon = {
  /** Icon name, e.g. `bell-linear`. */
  name: string
  /** Standalone SVG with an inline <style>: works pasted into a file, an <img> or a page. */
  svg: string
  /** The same SVG without its <style>, one element per line. */
  markup: string
  /** The CSS the <style> holds, one rule per line, for platforms that keep styles apart from markup. */
  css: string
}

/**
 * Bakes an icon's motion into a standalone SVG that animates on its own with CSS keyframes, so it needs no script.
 * Pass the icon's untouched SVG markup, e.g. `@icons-d2/svg/svg/linear/bell.svg` or the outerHTML of a rendered icon
 * before any motion played. Hover motions loop with a rest between plays; toggle motions loop on → off. The result
 * honours prefers-reduced-motion. Runs in a browser: it plays the motion offscreen and reads back computed styles.
 * Returns undefined when the name has no motion.
 */
export function bakeMotion(name: string, svgMarkup: string): BakedIcon | undefined {
  const motion = getMotion(name)
  if (!motion) return undefined
  const { svg, rules } = bake(motion, svgMarkup)
  return { name, svg, markup: pretty(svg.replace(/<style>[\s\S]*?<\/style>/, '')), css: rules.join('\n') }
}

/**
 * Nothing here knows about a particular icon: the motion's own `play` runs on an offscreen copy, and every property it
 * animates is read back from the computed style frame by frame. Easing, delays, fills and composited animations come
 * out exactly as the browser plays them, and a motion added to MOTIONS later bakes with no extra code.
 */
function bake(motion: Motion, markup: string): { svg: string; rules: string[] } {
  const host = document.createElement('div')
  host.setAttribute('aria-hidden', 'true')
  host.style.cssText = 'position:fixed;left:-10000px;top:0;visibility:hidden;pointer-events:none'
  host.innerHTML = markup
  document.body.append(host)
  try {
    const svg = host.querySelector('svg')!
    const phases = motion.trigger === 'toggle' ? [true, false] : [false]
    const run = (on: boolean) => {
      const animations = motion.play(svg, { reduced: false, on })
      animations.forEach(a => a.pause())
      return animations
    }

    // Pass 1: find which elements and properties the motion touches.
    const tracks: Track[] = []
    const discovered = phases.flatMap(run)
    for (const a of discovered) {
      const effect = a.effect as KeyframeEffect | null
      if (!effect?.target) continue
      const props = effect.getKeyframes().flatMap(k => Object.keys(k).filter(p => !KEYFRAME_META.has(p)).map(kebab))
      let track = tracks.find(t => t.el === effect.target)
      if (!track) tracks.push((track = { el: effect.target, props: [] }))
      for (const p of props) if (!track.props.includes(p)) track.props.push(p)
    }
    discovered.forEach(a => a.cancel())
    if (!tracks.length) return { svg: markup, rules: [] }

    // Pass 2: play each phase from the start and read the computed values every frame.
    const frames: Frame[] = []
    const sample = (time: number) =>
      frames.push({
        time,
        values: tracks.map(({ el, props }) => {
          const style = getComputedStyle(el)
          return props.map(p => round(style.getPropertyValue(p)))
        }),
      })
    let start = 0
    for (const on of phases) {
      const animations = run(on)
      const end = Math.max(0, ...animations.map(a => Number(a.effect?.getComputedTiming().endTime ?? 0)))
      for (let t = 0; ; t = Math.min(end, t + FRAME_MS)) {
        animations.forEach(a => (a.currentTime = t))
        sample(start + t)
        if (t >= end) break
      }
      // Animations stay paused at their end, so forward fills carry into the next phase as they do on the card.
      start += end + REST_MS
    }
    frames.push({ time: start, values: frames[frames.length - 1].values })

    const total = Math.round(start)
    const rules: string[] = []
    const names: string[] = []
    tracks.forEach(({ el, props }, i) => {
      const name = `${motion.name}-${i}`
      names.push(`.${name}`)
      el.classList.add(name)
      const steps = simplify(frames, i)
        .map(f => `${+((f.time / start) * 100).toFixed(3)}%{${props.map((p, j) => `${p}:${f.values[i][j]}`).join(';')}}`)
        .join('')
      rules.push(`@keyframes ${name}{${steps}}`, `.${name}{animation:${name} ${total}ms linear infinite}`)
    })
    rules.push(`@media (prefers-reduced-motion:reduce){${names.join(',')}{animation:none}}`)

    const style = document.createElementNS('http://www.w3.org/2000/svg', 'style')
    style.textContent = rules.join('')
    svg.prepend(style)
    return { svg: new XMLSerializer().serializeToString(svg), rules }
  } finally {
    host.remove()
  }
}

/** One element per line, children indented. The markup has no text nodes once its <style> is out. */
function pretty(markup: string): string {
  let depth = 0
  return (markup.match(/<[^>]+>/g) ?? [])
    .map(tag => {
      if (tag.startsWith('</')) depth--
      const line = `${'  '.repeat(Math.max(0, depth))}${tag}`
      if (!tag.startsWith('</') && !tag.endsWith('/>')) depth++
      return line
    })
    .join('\n')
}

/** Numbers in a computed value, plus the text around them; values with different text can't be interpolated. */
const parse = (value: string) => ({ shape: value.replace(NUMBER, '#'), nums: (value.match(NUMBER) ?? []).map(Number) })

/**
 * Drops frames that linear interpolation between the frames kept around them already reproduces, so holds become two
 * keyframes and straight stretches a handful, while curves keep the samples they need.
 */
function simplify(frames: Frame[], track: number): Frame[] {
  const kept = [frames[0]]
  let anchor = 0
  for (let i = 1; i < frames.length - 1; i++) {
    const next = i + 1
    const fits = frames.slice(anchor + 1, next).every(f => onLine(frames[anchor], f, frames[next], track))
    if (!fits) {
      kept.push(frames[i])
      anchor = i
    }
  }
  kept.push(frames[frames.length - 1])
  return kept
}

function onLine(a: Frame, m: Frame, b: Frame, track: number): boolean {
  const k = (m.time - a.time) / (b.time - a.time)
  return a.values[track].every((value, j) => {
    const [pa, pm, pb] = [parse(value), parse(m.values[track][j]), parse(b.values[track][j])]
    if (pa.shape !== pm.shape || pm.shape !== pb.shape) return value === m.values[track][j] && value === b.values[track][j]
    return pm.nums.every((n, x) => Math.abs(pa.nums[x] + (pb.nums[x] - pa.nums[x]) * k - n) <= TOLERANCE)
  })
}
