// Android library module (packages/android): one Vector Drawable per icon, every icon set in the same module, each
// namespaced by its set's `prefix`:
//   packages/android/src/main/res/drawable/solar_<snake_name>.xml   e.g. solar_bell_linear.xml → R.drawable.solar_bell_linear
//   packages/android/src/main/res/drawable/px_<snake_name>.xml      e.g. px_home.xml → R.drawable.px_home
//
// This file also holds the SVG geometry normalizer shared with swift.mjs and flutter.mjs (`normalizeIcon`): it resolves
// inheritance, <use>, masks and clip paths, converts circle/ellipse/rect to path data, bakes transforms and dash arrays
// into absolute M/L/C/Z path data, and returns a small tree every native target can serialize.
import { copyFileSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { snakeName } from '../lib/solar.mjs'

export const id = 'android'

// ---------------------------------------------------------------------------------------------------------------------
// Shared geometry
// ---------------------------------------------------------------------------------------------------------------------

/** Rounds to 4 decimals (1/10000 of a 24-unit canvas) and drops the leading zero: 0.5 → '.5', -0.25 → '-.25'. */
export const fmt = n => {
  const r = Math.round(n * 10000) / 10000
  if (Object.is(r, -0) || r === 0) return '0'
  return String(r).replace(/^(-?)0\./, '$1.')
}

const IDENTITY = [1, 0, 0, 1, 0, 0]
const multiply = ([a1, b1, c1, d1, e1, f1], [a2, b2, c2, d2, e2, f2]) => [
  a1 * a2 + c1 * b2,
  b1 * a2 + d1 * b2,
  a1 * c2 + c1 * d2,
  b1 * c2 + d1 * d2,
  a1 * e2 + c1 * f2 + e1,
  b1 * e2 + d1 * f2 + f1,
]
const isIdentity = m => m.every((v, i) => Math.abs(v - IDENTITY[i]) < 1e-12)

function parseTransform(value) {
  let m = IDENTITY
  for (const [, fn, rawArgs] of value.matchAll(/([a-zA-Z]+)\s*\(([^)]*)\)/g)) {
    const a = rawArgs.trim().split(/[\s,]+/).map(Number)
    let t
    if (fn === 'matrix' && a.length === 6) t = a
    else if (fn === 'translate') t = [1, 0, 0, 1, a[0], a[1] ?? 0]
    else if (fn === 'scale') t = [a[0], 0, 0, a[1] ?? a[0], 0, 0]
    else if (fn === 'rotate') {
      const r = (a[0] * Math.PI) / 180
      const [cos, sin] = [Math.cos(r), Math.sin(r)]
      const [cx, cy] = [a[1] ?? 0, a[2] ?? 0]
      t = [cos, sin, -sin, cos, cx - cos * cx + sin * cy, cy - sin * cx - cos * cy]
    } else throw new Error(`Unsupported transform: ${value}`)
    m = multiply(m, t)
  }
  return m
}

// Path segments: { c: 'M' | 'L' | 'C' | 'Z', p: [x, y, ...] }, absolute coordinates.

/** Parses SVG path data (every command, relative or absolute) into absolute M/L/C/Z segments. */
export function parsePathData(d) {
  const segs = []
  let i = 0
  const n = d.length
  const skip = () => {
    while (i < n && /[\s,]/.test(d[i])) i++
  }
  const number = () => {
    skip()
    const m = /^[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/.exec(d.slice(i, i + 40))
    if (!m) throw new Error(`Bad number at ${i} in path: ${d.slice(i, i + 20)}`)
    i += m[0].length
    return Number(m[0])
  }
  const flag = () => {
    skip()
    const ch = d[i++]
    if (ch !== '0' && ch !== '1') throw new Error(`Bad arc flag in path: ${d}`)
    return ch === '1'
  }
  const hasNumber = () => {
    skip()
    return i < n && /[-+.\d]/.test(d[i])
  }
  let x = 0
  let y = 0
  let sx = 0
  let sy = 0
  let prevCubic = null
  let prevQuad = null
  let cmd = null
  while (true) {
    skip()
    if (i >= n) break
    if (/[a-zA-Z]/.test(d[i])) cmd = d[i++]
    else if (!cmd) throw new Error(`Path data must start with a command: ${d}`)
    const rel = cmd === cmd.toLowerCase()
    const C = cmd.toUpperCase()
    const ox = rel ? x : 0
    const oy = rel ? y : 0
    let nextCubic = null
    let nextQuad = null
    if (C === 'Z') {
      segs.push({ c: 'Z', p: [] })
      x = sx
      y = sy
      cmd = null
    } else if (C === 'M') {
      x = ox + number()
      y = oy + number()
      sx = x
      sy = y
      segs.push({ c: 'M', p: [x, y] })
      cmd = rel ? 'l' : 'L' // implicit lineto after the first pair
    } else if (C === 'L' || C === 'H' || C === 'V') {
      if (C !== 'V') x = (C === 'L' ? ox : rel ? x : 0) + number()
      if (C !== 'H') y = (C === 'L' ? oy : rel ? y : 0) + number()
      segs.push({ c: 'L', p: [x, y] })
    } else if (C === 'C' || C === 'S') {
      let x1
      let y1
      if (C === 'C') {
        x1 = ox + number()
        y1 = oy + number()
      } else [x1, y1] = prevCubic ? [2 * x - prevCubic[0], 2 * y - prevCubic[1]] : [x, y]
      const x2 = ox + number()
      const y2 = oy + number()
      x = ox + number()
      y = oy + number()
      segs.push({ c: 'C', p: [x1, y1, x2, y2, x, y] })
      nextCubic = [x2, y2]
    } else if (C === 'Q' || C === 'T') {
      let qx
      let qy
      if (C === 'Q') {
        qx = ox + number()
        qy = oy + number()
      } else [qx, qy] = prevQuad ? [2 * x - prevQuad[0], 2 * y - prevQuad[1]] : [x, y]
      const ex = ox + number()
      const ey = oy + number()
      segs.push({ c: 'C', p: [x + (2 / 3) * (qx - x), y + (2 / 3) * (qy - y), ex + (2 / 3) * (qx - ex), ey + (2 / 3) * (qy - ey), ex, ey] })
      x = ex
      y = ey
      nextQuad = [qx, qy]
    } else if (C === 'A') {
      const rx = number()
      const ry = number()
      const rot = number()
      const large = flag()
      const sweep = flag()
      const ex = ox + number()
      const ey = oy + number()
      segs.push(...arcToCubics(x, y, rx, ry, rot, large, sweep, ex, ey))
      x = ex
      y = ey
    } else throw new Error(`Unknown path command ${cmd} in ${d}`)
    prevCubic = nextCubic
    prevQuad = nextQuad
    if (cmd && !hasNumber()) cmd = null
  }
  return segs
}

/** SVG endpoint arc → cubic Béziers (≤ 90° each). */
function arcToCubics(x1, y1, rx, ry, angle, large, sweep, x2, y2) {
  if (x1 === x2 && y1 === y2) return []
  rx = Math.abs(rx)
  ry = Math.abs(ry)
  if (!rx || !ry) return [{ c: 'L', p: [x2, y2] }]
  const phi = (angle * Math.PI) / 180
  const [cos, sin] = [Math.cos(phi), Math.sin(phi)]
  const dx = (x1 - x2) / 2
  const dy = (y1 - y2) / 2
  const x1p = cos * dx + sin * dy
  const y1p = -sin * dx + cos * dy
  const lambda = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry)
  if (lambda > 1) {
    rx *= Math.sqrt(lambda)
    ry *= Math.sqrt(lambda)
  }
  const num = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p
  const den = rx * rx * y1p * y1p + ry * ry * x1p * x1p
  const coef = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, num / den))
  const cxp = (coef * rx * y1p) / ry
  const cyp = (-coef * ry * x1p) / rx
  const cx = cos * cxp - sin * cyp + (x1 + x2) / 2
  const cy = sin * cxp + cos * cyp + (y1 + y2) / 2
  const ang = (ux, uy, vx, vy) => {
    const a = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy)
    return a
  }
  const theta1 = ang(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry)
  let delta = ang((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry)
  if (!sweep && delta > 0) delta -= 2 * Math.PI
  if (sweep && delta < 0) delta += 2 * Math.PI
  const count = Math.max(1, Math.ceil(Math.abs(delta) / (Math.PI / 2) - 1e-9))
  const step = delta / count
  const k = (4 / 3) * Math.tan(step / 4)
  const point = t => [cx + rx * Math.cos(t) * cos - ry * Math.sin(t) * sin, cy + rx * Math.cos(t) * sin + ry * Math.sin(t) * cos]
  const deriv = t => [-rx * Math.sin(t) * cos - ry * Math.cos(t) * sin, -rx * Math.sin(t) * sin + ry * Math.cos(t) * cos]
  const out = []
  for (let s = 0; s < count; s++) {
    const t1 = theta1 + s * step
    const t2 = t1 + step
    const [p1x, p1y] = point(t1)
    const [p2x, p2y] = s === count - 1 ? [x2, y2] : point(t2)
    const [d1x, d1y] = deriv(t1)
    const [d2x, d2y] = deriv(t2)
    out.push({ c: 'C', p: [p1x + k * d1x, p1y + k * d1y, p2x - k * d2x, p2y - k * d2y, p2x, p2y] })
  }
  return out
}

const KAPPA = 0.5522847498307936

/** Ellipse as four cubics, starting at (cx + rx, cy) and running toward +y, as the SVG spec defines. */
function ellipseSegs(cx, cy, rx, ry) {
  const kx = rx * KAPPA
  const ky = ry * KAPPA
  return [
    { c: 'M', p: [cx + rx, cy] },
    { c: 'C', p: [cx + rx, cy + ky, cx + kx, cy + ry, cx, cy + ry] },
    { c: 'C', p: [cx - kx, cy + ry, cx - rx, cy + ky, cx - rx, cy] },
    { c: 'C', p: [cx - rx, cy - ky, cx - kx, cy - ry, cx, cy - ry] },
    { c: 'C', p: [cx + kx, cy - ry, cx + rx, cy - ky, cx + rx, cy] },
    { c: 'Z', p: [] },
  ]
}

function rectSegs(a) {
  const x = Number(a.x ?? 0)
  const y = Number(a.y ?? 0)
  const w = Number(a.width)
  const h = Number(a.height)
  let rx = a.rx !== undefined ? Number(a.rx) : undefined
  let ry = a.ry !== undefined ? Number(a.ry) : undefined
  rx ??= ry ?? 0
  ry ??= rx
  rx = Math.min(rx, w / 2)
  ry = Math.min(ry, h / 2)
  if (!rx || !ry) {
    return [
      { c: 'M', p: [x, y] },
      { c: 'L', p: [x + w, y] },
      { c: 'L', p: [x + w, y + h] },
      { c: 'L', p: [x, y + h] },
      { c: 'Z', p: [] },
    ]
  }
  const kx = rx * KAPPA
  const ky = ry * KAPPA
  return [
    { c: 'M', p: [x + rx, y] },
    { c: 'L', p: [x + w - rx, y] },
    { c: 'C', p: [x + w - rx + kx, y, x + w, y + ry - ky, x + w, y + ry] },
    { c: 'L', p: [x + w, y + h - ry] },
    { c: 'C', p: [x + w, y + h - ry + ky, x + w - rx + kx, y + h, x + w - rx, y + h] },
    { c: 'L', p: [x + rx, y + h] },
    { c: 'C', p: [x + rx - kx, y + h, x, y + h - ry + ky, x, y + h - ry] },
    { c: 'L', p: [x, y + ry] },
    { c: 'C', p: [x, y + ry - ky, x + rx - kx, y, x + rx, y] },
    { c: 'Z', p: [] },
  ]
}

function shapeSegs(tag, a) {
  if (tag === 'path') return parsePathData(a.d)
  if (tag === 'circle') return ellipseSegs(Number(a.cx ?? 0), Number(a.cy ?? 0), Number(a.r), Number(a.r))
  if (tag === 'ellipse') return ellipseSegs(Number(a.cx ?? 0), Number(a.cy ?? 0), Number(a.rx), Number(a.ry))
  if (tag === 'rect') return rectSegs(a)
  throw new Error(`Unsupported shape <${tag}>`)
}

const transformSegs = (segs, m) => {
  if (isIdentity(m)) return segs
  const [a, b, c, d, e, f] = m
  return segs.map(({ c: cmd, p }) => {
    const q = []
    for (let k = 0; k < p.length; k += 2) q.push(a * p[k] + c * p[k + 1] + e, b * p[k] + d * p[k + 1] + f)
    return { c: cmd, p: q }
  })
}

// --- Dash arrays → explicit sub-paths (VectorDrawable and the Swift renderer have no dashing) -------------------------

const lerp = (a, b, t) => a + (b - a) * t
function splitCubic(p, t) {
  const [x0, y0, x1, y1, x2, y2, x3, y3] = p
  const ax = lerp(x0, x1, t), ay = lerp(y0, y1, t), bx = lerp(x1, x2, t), by = lerp(y1, y2, t), cx = lerp(x2, x3, t), cy = lerp(y2, y3, t)
  const dx = lerp(ax, bx, t), dy = lerp(ay, by, t), ex = lerp(bx, cx, t), ey = lerp(by, cy, t)
  const fx = lerp(dx, ex, t), fy = lerp(dy, ey, t)
  return [
    [x0, y0, ax, ay, dx, dy, fx, fy],
    [fx, fy, ex, ey, cx, cy, x3, y3],
  ]
}
const cubicPoint = (p, t) => {
  const mt = 1 - t
  return [
    mt * mt * mt * p[0] + 3 * mt * mt * t * p[2] + 3 * mt * t * t * p[4] + t * t * t * p[6],
    mt * mt * mt * p[1] + 3 * mt * mt * t * p[3] + 3 * mt * t * t * p[5] + t * t * t * p[7],
  ]
}
const SAMPLES = 64

function dashSegs(segs, pattern) {
  if (pattern.length % 2) pattern = [...pattern, ...pattern]
  const total = pattern.reduce((s, v) => s + v, 0)
  if (!(total > 0)) return segs
  // Split into sub-paths of pieces: { line: [x0,y0,x1,y1] } | { cubic: [8 numbers], table: cumulative lengths }
  const subpaths = []
  let cur = null
  let x = 0
  let y = 0
  let sx = 0
  let sy = 0
  for (const { c, p } of segs) {
    if (c === 'M') {
      cur = []
      subpaths.push(cur)
      x = sx = p[0]
      y = sy = p[1]
    } else if (c === 'L') {
      cur.push({ kind: 'L', p: [x, y, p[0], p[1]] })
      ;[x, y] = p
    } else if (c === 'C') {
      cur.push({ kind: 'C', p: [x, y, ...p] })
      ;[x, y] = [p[4], p[5]]
    } else if (c === 'Z') {
      if (x !== sx || y !== sy) cur.push({ kind: 'L', p: [x, y, sx, sy] })
      x = sx
      y = sy
    }
  }
  const out = []
  for (const pieces of subpaths) {
    let start = 0
    for (const piece of pieces) {
      if (piece.kind === 'L') piece.length = Math.hypot(piece.p[2] - piece.p[0], piece.p[3] - piece.p[1])
      else {
        piece.table = [0]
        let [px, py] = [piece.p[0], piece.p[1]]
        for (let s = 1; s <= SAMPLES; s++) {
          const [qx, qy] = cubicPoint(piece.p, s / SAMPLES)
          piece.table.push(piece.table.at(-1) + Math.hypot(qx - px, qy - py))
          ;[px, py] = [qx, qy]
        }
        piece.length = piece.table.at(-1)
      }
      piece.start = start
      start += piece.length
    }
    const length = start
    const tAt = (piece, len) => {
      if (piece.kind === 'L') return piece.length ? len / piece.length : 0
      const t = piece.table
      let k = 1
      while (k < t.length - 1 && t[k] < len) k++
      const span = t[k] - t[k - 1]
      return (k - 1 + (span ? (len - t[k - 1]) / span : 0)) / SAMPLES
    }
    const extract = (a, b) => {
      let first = true
      for (const piece of pieces) {
        const s0 = Math.max(a, piece.start)
        const s1 = Math.min(b, piece.start + piece.length)
        if (s1 < s0 || (s1 === s0 && piece.length > 0)) continue
        const t0 = tAt(piece, s0 - piece.start)
        const t1 = tAt(piece, s1 - piece.start)
        if (piece.kind === 'L') {
          const [x0, y0, x1, y1] = piece.p
          if (first) out.push({ c: 'M', p: [lerp(x0, x1, t0), lerp(y0, y1, t0)] })
          out.push({ c: 'L', p: [lerp(x0, x1, t1), lerp(y0, y1, t1)] })
        } else {
          const right = splitCubic(piece.p, t0)[1]
          const sub = t0 < 1 ? splitCubic(right, (t1 - t0) / (1 - t0))[0] : right
          if (first) out.push({ c: 'M', p: [sub[0], sub[1]] })
          out.push({ c: 'C', p: sub.slice(2) })
        }
        first = false
      }
    }
    let pos = 0
    let k = 0
    while (pos < length) {
      const len = pattern[k % pattern.length]
      if (k % 2 === 0) extract(pos, Math.min(pos + len, length))
      pos += len
      k++
    }
  }
  return out
}

// --- Tree normalization ----------------------------------------------------------------------------------------------

const INHERITED = ['fill', 'fill-rule', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray', 'clip-rule']
// `data-color` marks a dual-colour icon's secondary parts for CSS; native outputs draw them in the icon's one colour.
const KNOWN = new Set([...INHERITED, 'opacity', 'transform', 'clip-path', 'mask', 'id', 'href', 'd', 'cx', 'cy', 'r', 'rx', 'ry', 'x', 'y', 'width', 'height', 'data-color'])
const INITIAL = { fill: '#000', 'fill-rule': 'nonzero', 'fill-opacity': '1', stroke: 'none', 'stroke-opacity': '1', 'stroke-width': '1', 'stroke-linecap': 'butt', 'stroke-linejoin': 'miter', 'stroke-dasharray': 'none', 'clip-rule': 'nonzero' }
const SHAPES = new Set(['path', 'circle', 'ellipse', 'rect'])
const NAMED_COLORS = { white: '#ffffff', black: '#000000' }

/** '#fff' / '#FFFFFF' / 'white' → '#ffffff'; anything else (gradients, rgb(), other names) → null. */
export function parseColor(value) {
  const v = NAMED_COLORS[value.toLowerCase()] ?? value.toLowerCase()
  if (/^#[0-9a-f]{6}$/.test(v)) return v
  if (/^#[0-9a-f]{3}$/.test(v)) return `#${[...v.slice(1)].map(c => c + c).join('')}`
  return null
}
const WHITE = new Set(['#fff', '#ffffff', 'white'])

/**
 * Normalizes one icon into a tree of
 *   { kind: 'group', opacity, clip: { segs, evenOdd } | null, children }
 *   { kind: 'fill', color, segs, evenOdd, opacity }
 *   { kind: 'stroke', color, segs, width, cap, join, opacity }
 * with absolute M/L/C/Z segments in the 24×24 viewBox. `color` is null for currentColor (the caller's color) or a fixed
 * '#rrggbb'; fixed colors are only accepted with `allowColor` (multicolor sets), so a stray hex in a single-color set
 * still fails the build. A leaf's `opacity` is
 * its fill-opacity / stroke-opacity times the element's own opacity when that could be pushed down to it.
 * A clip path that is exactly the 24×24 viewport is dropped unless `keepViewportClips` (every renderer clips there).
 */
export function normalizeIcon(icon, { keepViewportClips = false, allowColor = false } = {}) {
  const ids = new Map()
  const collect = els => {
    for (const el of els) {
      if (el[1].id) ids.set(el[1].id, el)
      collect(el[2])
    }
  }
  collect(icon.elements)
  const ref = value => {
    const m = /^url\(#([^)]+)\)$/.exec(value ?? '')
    const el = m && ids.get(m[1])
    if (!el) throw new Error(`${icon.name}: unresolved reference ${value}`)
    return el
  }
  const fail = msg => {
    throw new Error(`${icon.name}: ${msg}`)
  }
  // false = no paint, null = currentColor (the caller's color), '#rrggbb' = a fixed color (multicolor sets).
  const paint = value => {
    if (value === 'none') return false
    if (value === 'currentColor') return null
    return parseColor(value) ?? fail(`unsupported paint "${value}" on a rendered element`)
  }

  // A clip path or a plain white mask (luminance 1, alpha 1 inside the shape) is the same clip: keep the shape.
  const clipFrom = (attrs, ctx) => {
    if (attrs['clip-path'] && attrs.mask) fail('clip-path and mask on one element')
    if (attrs['clip-path']) {
      const [, cpAttrs, kids] = ref(attrs['clip-path'])
      if (kids.length !== 1 || !SHAPES.has(kids[0][0])) fail('clipPath must hold exactly one shape')
      const [tag, a] = kids[0]
      const m = multiply(multiply(ctx.transform, cpAttrs.transform ? parseTransform(cpAttrs.transform) : IDENTITY), a.transform ? parseTransform(a.transform) : IDENTITY)
      const viewport = tag === 'rect' && !Number(a.x ?? 0) && !Number(a.y ?? 0) && Number(a.width) === 24 && Number(a.height) === 24 && !a.rx && !a.ry && isIdentity(m)
      if (viewport && !keepViewportClips) return null
      const rule = a['clip-rule'] ?? cpAttrs['clip-rule'] ?? ctx['clip-rule']
      return { segs: transformSegs(shapeSegs(tag, a), m), d: tag === 'path' && isIdentity(m) ? a.d : null, evenOdd: rule === 'evenodd' }
    }
    if (attrs.mask) {
      const [, mAttrs, kids] = ref(attrs.mask)
      if (kids.length !== 1 || !SHAPES.has(kids[0][0])) fail('mask must hold exactly one shape')
      const [tag, a] = kids[0]
      const fill = a.fill ?? mAttrs.fill
      const stroke = a.stroke ?? mAttrs.stroke ?? 'none'
      if (!WHITE.has(fill) || stroke !== 'none' || a.opacity || mAttrs.opacity) fail('only opaque white filled masks are supported')
      const m = multiply(ctx.transform, a.transform ? parseTransform(a.transform) : IDENTITY)
      const rule = a['fill-rule'] ?? mAttrs['fill-rule'] ?? 'nonzero'
      return { segs: transformSegs(shapeSegs(tag, a), m), d: tag === 'path' && isIdentity(m) ? a.d : null, evenOdd: rule === 'evenodd' }
    }
    return null
  }

  const walk = (els, parent) => {
    const out = []
    for (const [tag, attrs, children] of els) {
      if (tag === 'defs' || tag === 'mask' || tag === 'clipPath') continue
      for (const k of Object.keys(attrs)) if (!KNOWN.has(k)) fail(`unsupported attribute ${k}`)
      const ctx = { ...parent }
      for (const k of INHERITED) if (attrs[k] !== undefined) ctx[k] = attrs[k]
      if (attrs.transform) ctx.transform = multiply(parent.transform, parseTransform(attrs.transform))
      const clip = clipFrom(attrs, ctx)
      const opacity = attrs.opacity !== undefined ? Number(attrs.opacity) : 1
      let content
      if (tag === 'g') content = walk(children, ctx)
      else if (tag === 'use') {
        if (attrs.x || attrs.y) fail('<use> with x/y')
        const target = ids.get((attrs.href ?? '').replace(/^#/, ''))
        if (!target) fail(`unresolved <use href="${attrs.href}">`)
        content = walk([target], ctx)
      } else if (SHAPES.has(tag)) {
        let segs = shapeSegs(tag, attrs)
        const fill = paint(ctx.fill)
        const stroke = paint(ctx.stroke)
        if ((fill || stroke) && !allowColor) fail(`fixed color ${fill || stroke} in a single-color set`)
        content = []
        // The source path data is kept verbatim (`d`) where nothing was baked into it; `segs` always has M/L/C/Z.
        const raw = tag === 'path' && isIdentity(ctx.transform) ? attrs.d : null
        if (fill !== false) content.push({ kind: 'fill', color: fill, segs: transformSegs(segs, ctx.transform), d: raw, evenOdd: ctx['fill-rule'] === 'evenodd', opacity: Number(ctx['fill-opacity']) })
        if (stroke !== false) {
          const dashed = ctx['stroke-dasharray'] !== 'none'
          if (dashed) segs = dashSegs(segs, ctx['stroke-dasharray'].trim().split(/[\s,]+/).map(Number))
          const [a, b, c, d] = ctx.transform
          const scale = Math.sqrt(Math.abs(a * d - b * c))
          if (Math.abs(a * a + b * b - (c * c + d * d)) > 1e-9 || Math.abs(a * c + b * d) > 1e-9) fail('non-uniform transform on a stroke')
          content.push({ kind: 'stroke', color: stroke, segs: transformSegs(segs, ctx.transform), d: dashed ? null : raw, width: Number(ctx['stroke-width']) * scale, cap: ctx['stroke-linecap'], join: ctx['stroke-linejoin'], opacity: Number(ctx['stroke-opacity']) })
        }
      } else fail(`unsupported element <${tag}>`)
      // Opacity applies to the element as a whole: a lone leaf can carry it, anything else needs a group (layer).
      if (!clip && opacity === 1) out.push(...content)
      else if (!clip && content.length === 1 && content[0].kind !== 'group') out.push({ ...content[0], opacity: content[0].opacity * opacity })
      else if (content.length) out.push({ kind: 'group', opacity, clip, children: content })
    }
    return out
  }
  return walk(icon.elements, { ...INITIAL, transform: IDENTITY })
}

/** Path data for a fill/stroke/clip node: the source `d` when it was kept verbatim, else the baked segments. */
export const pathData = node => node.d ?? segsToD(node.segs)

/** Absolute M/L/C/Z segments → compact path data ('M2 3L4 5C…Z'). Valid SVG and VectorDrawable pathData. */
export function segsToD(segs) {
  let out = ''
  for (const { c, p } of segs) {
    out += c
    for (let k = 0; k < p.length; k++) {
      const s = fmt(p[k])
      out += k === 0 || s.startsWith('-') ? s : ` ${s}`
    }
  }
  return out
}

// ---------------------------------------------------------------------------------------------------------------------
// Android target
// ---------------------------------------------------------------------------------------------------------------------

// --- even-odd → nonzero ---------------------------------------------------------------------------------------------
// Framework VectorDrawable ignores android:fillType before API 24. When a path's contours never cross, even-odd equals
// nonzero with each contour oriented by nesting depth (outer +, holes −, islands +, …), so no fillType is needed.

function subpathsOf(segs) {
  const subs = []
  for (const seg of segs) {
    if (seg.c === 'M') subs.push({ start: seg.p, edges: [], closed: false })
    else if (seg.c === 'Z') subs.at(-1).closed = true
    else subs.at(-1).edges.push(seg)
  }
  return subs
}

function flattenSub({ start, edges }) {
  const pts = [start]
  let [x, y] = start
  for (const { c, p } of edges) {
    if (c === 'L') pts.push(p)
    else {
      const q = [x, y, ...p]
      for (let s = 1; s <= 12; s++) pts.push(cubicPoint(q, s / 12))
    }
    ;[x, y] = p.slice(-2)
  }
  return pts
}

const cross = (ax, ay, bx, by, cx, cy) => (bx - ax) * (cy - ay) - (by - ay) * (cx - ax)
const EPS = 1e-9
function properCrossing(a, b, c, d) {
  const d1 = cross(c[0], c[1], d[0], d[1], a[0], a[1])
  const d2 = cross(c[0], c[1], d[0], d[1], b[0], b[1])
  const d3 = cross(a[0], a[1], b[0], b[1], c[0], c[1])
  const d4 = cross(a[0], a[1], b[0], b[1], d[0], d[1])
  return ((d1 > EPS && d2 < -EPS) || (d1 < -EPS && d2 > EPS)) && ((d3 > EPS && d4 < -EPS) || (d3 < -EPS && d4 > EPS))
}

/** Whether any two edges of the closed polygons cross (adjacent edges of one polygon excluded). Grid-bucketed. */
function anyCrossing(polys) {
  const cells = new Map()
  const edges = []
  polys.forEach((pts, pi) => {
    for (let k = 0; k < pts.length; k++) {
      const a = pts[k]
      const b = pts[(k + 1) % pts.length]
      const e = { pi, k, n: pts.length, a, b }
      edges.push(e)
      for (let gx = Math.floor(Math.min(a[0], b[0])); gx <= Math.floor(Math.max(a[0], b[0])); gx++)
        for (let gy = Math.floor(Math.min(a[1], b[1])); gy <= Math.floor(Math.max(a[1], b[1])); gy++) {
          const key = `${gx},${gy}`
          if (!cells.has(key)) cells.set(key, [])
          cells.get(key).push(e)
        }
    }
  })
  for (const list of cells.values())
    for (let i = 0; i < list.length; i++)
      for (let j = i + 1; j < list.length; j++) {
        const e = list[i]
        const f = list[j]
        if (e.pi === f.pi && (Math.abs(e.k - f.k) <= 1 || Math.abs(e.k - f.k) === e.n - 1)) continue
        if (properCrossing(e.a, e.b, f.a, f.b)) return true
      }
  return false
}

const signedArea = pts => {
  let a = 0
  for (let k = 0; k < pts.length; k++) {
    const [x0, y0] = pts[k]
    const [x1, y1] = pts[(k + 1) % pts.length]
    a += x0 * y1 - x1 * y0
  }
  return a / 2
}
const inside = ([x, y], pts) => {
  let odd = false
  for (let k = 0, j = pts.length - 1; k < pts.length; j = k++) {
    const [xi, yi] = pts[k]
    const [xj, yj] = pts[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) odd = !odd
  }
  return odd
}

function reverseSub({ start, edges, closed }) {
  const chain = [...edges]
  const last = chain.length ? chain.at(-1).p.slice(-2) : start
  if (closed && (last[0] !== start[0] || last[1] !== start[1])) chain.push({ c: 'L', p: start })
  const out = []
  let from = start
  const steps = chain.map(seg => {
    const step = { seg, from }
    from = seg.p.slice(-2)
    return step
  })
  out.push({ c: 'M', p: from })
  for (const { seg, from: prev } of steps.reverse()) {
    if (seg.c === 'L') out.push({ c: 'L', p: prev })
    else out.push({ c: 'C', p: [seg.p[2], seg.p[3], seg.p[0], seg.p[1], ...prev] })
  }
  if (closed) out.push({ c: 'Z', p: [] })
  return out
}

/** Even-odd segments rewritten for the nonzero rule, or null when contours cross (then fillType must stay). */
export function evenOddToNonZero(segs) {
  const subs = subpathsOf(segs).filter(s => s.edges.length)
  const polys = subs.map(flattenSub)
  if (anyCrossing(polys)) return null
  const areas = polys.map(signedArea)
  const out = []
  subs.forEach((sub, i) => {
    // Depth = how many other contours contain this one; probe a few points in case one lies on a boundary.
    const probes = [0.5, 0.25, 0.75].map(t => polys[i][Math.floor(t * (polys[i].length - 1))])
    let depth = 0
    polys.forEach((other, j) => {
      if (j === i) return
      const votes = probes.filter(pt => inside(pt, other)).length
      if (votes >= 2) depth++
    })
    const wantPositive = depth % 2 === 0
    if (areas[i] > 0 === wantPositive || areas[i] === 0) out.push({ c: 'M', p: sub.start }, ...sub.edges, ...(sub.closed ? [{ c: 'Z', p: [] }] : []))
    else out.push(...reverseSub(sub))
  })
  return out
}

/**
 * pathData for a drawable: the source `d`, unless it has arcs or run-together decimals (`.64.64`, a compact
 * form). Those are written as the baked absolute segments instead: Android's PathParser misreads compact arc flags
 * (`a1 1 0 011 1`), the Java parser of API 21–23 is not reliable with `.64.64`, and the checker below accepts no arcs.
 */
const drawablePathData = node => (node.d && !/[Aa]|\.\d*\./.test(node.d) ? node.d : segsToD(node.segs))

/** Attribute numbers keep the leading zero ('0.5'), the form Android's own tools emit. */
const attr = n => fmt(n).replace(/^(-?)\./, '$10.')

/** Single-color icons draw black and are tinted by the caller; multicolor icons keep their own colors (#AARRGGBB). */
const androidColor = color => (color ? `#FF${color.slice(1).toUpperCase()}` : '#FF000000')

const ANDROID_CAP = { butt: null, round: 'round', square: 'square' }
const ANDROID_JOIN = { miter: null, round: 'round', bevel: 'bevel' }

/**
 * Inside a translucent group, consecutive strokes with the same style become one path: one path's stroke covers each
 * pixel once, so overlapping caps don't double up when the group alpha is pushed down to them.
 */
function mergeStrokes(children) {
  const out = []
  for (const node of children) {
    const prev = out.at(-1)
    if (node.kind === 'stroke' && prev?.kind === 'stroke' && prev.width === node.width && prev.cap === node.cap && prev.join === node.join && prev.opacity === node.opacity) {
      const d = n => (/^\s*M/.test(n.d ?? '') ? drawablePathData(n) : segsToD(n.segs))
      out[out.length - 1] = { ...prev, segs: [...prev.segs, ...node.segs], d: d(prev) + d(node) }
    } else out.push(node)
  }
  return out
}

/**
 * Vector Drawables have no group alpha, so a group's opacity is multiplied into each child's fillAlpha/strokeAlpha
 * (strokes of one style are merged first). That equals SVG group opacity wherever the children don't overlap, which
 * holds for Solar's duotone halves up to antialiased edges where two filled shapes touch.
 */
/** Iconify names of icons that still need android:fillType="evenOdd" (crossing contours), collected by vectorDrawable. */
export const evenOddIcons = new Set()

export function vectorDrawable(icon, nodes, set = { label: 'Solar', license: { author: '480 Design', title: 'CC BY 4.0' } }) {
  const lines = []
  const emit = (list, alpha, indent) => {
    for (const node of list) {
      if (node.kind === 'group') {
        const a = alpha * node.opacity
        const children = node.opacity < 1 ? mergeStrokes(node.children) : node.children
        if (node.clip) {
          lines.push(`${indent}<group>`)
          // <clip-path> has no fillType: even-odd clips must be rewritten as nonzero.
          const clipSegs = node.clip.evenOdd ? evenOddToNonZero(node.clip.segs) : null
          if (node.clip.evenOdd && !clipSegs) throw new Error(`${icon.name}: even-odd clip path with crossing contours`)
          lines.push(`${indent}  <clip-path android:pathData="${clipSegs ? segsToD(clipSegs) : drawablePathData(node.clip)}"/>`)
          emit(children, a, `${indent}  `)
          lines.push(`${indent}</group>`)
        } else emit(children, a, indent)
        continue
      }
      const a = alpha * node.opacity
      // Even-odd fills become nonzero fills where that is exact, so they render the same before API 24.
      const nonZero = node.kind === 'fill' && node.evenOdd ? evenOddToNonZero(node.segs) : null
      const evenOdd = node.kind === 'fill' && node.evenOdd && !nonZero
      if (evenOdd) evenOddIcons.add(icon.name)
      const attrs = [`android:pathData="${nonZero ? segsToD(nonZero) : drawablePathData(node)}"`]
      if (node.kind === 'fill') {
        attrs.push(`android:fillColor="${androidColor(node.color)}"`)
        if (a !== 1) attrs.push(`android:fillAlpha="${attr(a)}"`)
        if (evenOdd) attrs.push('android:fillType="evenOdd"')
      } else {
        attrs.push(`android:strokeColor="${androidColor(node.color)}"`, `android:strokeWidth="${attr(node.width)}"`)
        if (a !== 1) attrs.push(`android:strokeAlpha="${attr(a)}"`)
        if (ANDROID_CAP[node.cap]) attrs.push(`android:strokeLineCap="${ANDROID_CAP[node.cap]}"`)
        if (ANDROID_JOIN[node.join]) attrs.push(`android:strokeLineJoin="${ANDROID_JOIN[node.join]}"`)
      }
      lines.push(`${indent}<path ${attrs.join(' ')}/>`)
    }
  }
  emit(nodes, 1, '  ')
  return [
    '<?xml version="1.0" encoding="utf-8"?>',
    `<!-- ${set.label} "${icon.name}" by ${set.license.author}, ${set.license.title}. Generated by scripts/targets/android.mjs. -->`,
    '<vector xmlns:android="http://schemas.android.com/apk/res/android"',
    '    android:width="24dp"',
    '    android:height="24dp"',
    '    android:viewportWidth="24"',
    '    android:viewportHeight="24">',
    ...lines,
    '</vector>',
    '',
  ].join('\n')
}

/** Checks pathData: SVG commands with the right argument counts and plain decimal numbers. Throws otherwise. */
export function checkPathData(d) {
  if (!/^\s*[Mm]/.test(d)) throw new Error(`pathData must start with M: ${d.slice(0, 40)}`)
  const NUM = /[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][-+]?\d+)?/g
  const rest = d.replace(NUM, '').replace(/[MmLlHhVvCcSsQqTtZz\s,]/g, '')
  if (rest) throw new Error(`Invalid pathData characters "${rest.slice(0, 20)}" in ${d.slice(0, 40)}`)
  const arity = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, Z: 0 }
  for (const m of d.matchAll(/([MmLlHhVvCcSsQqTtZz])([^MmLlHhVvCcSsQqTtZz]*)/g)) {
    const n = (m[2].match(NUM) ?? []).length
    const k = arity[m[1].toUpperCase()]
    if (k === 0 ? n !== 0 : n === 0 || n % k) throw new Error(`${m[1]} with ${n} numbers in ${d.slice(0, 60)}`)
    for (const v of m[2].match(NUM) ?? []) if (!Number.isFinite(Number(v))) throw new Error(`Bad number ${v}`)
  }
}

/** Resource name for an icon: the set's prefix plus the snake_case Iconify name (`solar_bell_linear`, `px_home`). */
export const resourceName = (set, icon) => `${set.prefix}_${snakeName(icon.name)}`

export function generate({ sets, root }) {
  const pkg = join(root, 'packages/android')
  const drawable = join(pkg, 'src/main/res/drawable')
  rmSync(drawable, { recursive: true, force: true })
  mkdirSync(drawable, { recursive: true })
  const names = new Set()
  const evenOdd = []
  const counts = []
  let bytes = 0
  for (const set of sets) {
    evenOddIcons.clear()
    for (const icon of set.icons) {
      const xml = vectorDrawable(icon, normalizeIcon(icon, { allowColor: set.multicolor }), set)
      for (const m of xml.matchAll(/android:pathData="([^"]*)"/g)) checkPathData(m[1])
      const file = resourceName(set, icon)
      if (!/^[a-z][a-z0-9_]*$/.test(file)) throw new Error(`Invalid Android resource name: ${file}`)
      if (names.has(file)) throw new Error(`Duplicate Android resource name: ${file}`)
      names.add(file)
      writeFileSync(join(drawable, `${file}.xml`), xml)
      bytes += xml.length
    }
    for (const name of [...evenOddIcons].sort()) evenOdd.push(resourceName(set, { name }))
    counts.push(`${set.icons.length} ${set.label}`)
  }
  if (readdirSync(drawable).length !== names.size) throw new Error('Drawable count mismatch')
  for (const f of ['LICENSE', 'LICENSE-ICONS.md']) copyFileSync(join(root, f), join(pkg, f))
  writeFileSync(
    join(pkg, 'even-odd-icons.txt'),
    `# Drawables that keep android:fillType="evenOdd" (API 24+ in framework views; Compose renders it everywhere).\n${evenOdd.join('\n')}\n`,
  )
  return `${names.size} vector drawables (${counts.join(' + ')}, ${(bytes / 1048576).toFixed(1)} MB), ${evenOdd.length} keep fillType="evenOdd"`
}
