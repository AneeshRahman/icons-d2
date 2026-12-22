// The icons-d2 "Precision" refinement of Solar (CC BY 4.0, 480 Design): geometry changes applied at generation time.
//
//   Line styles (linear, line-duotone, line-dual, broken, outline) are scaled by 18.5/20 around the canvas centre, so
//   Solar's 20 px centreline frame (2 → 22) lands on 2.75 → 21.25 and the 1.5 px stroke's outer edge sits on whole
//   pixels (2 → 22, a 20 px live area with 2 px padding). Stroke widths are not scaled: they stay 1.5 (and Solar's
//   deliberate 1 px details stay 1). Bold styles keep Solar's size, which is already 20 px, so a container icon has the
//   same footprint in Line and Bold.
//   Line styles get round joins, except a few icons whose sharp tips Solar's own Outline style keeps.
//   `line-dual` is derived from `line-duotone`: the secondary parts lose their 0.5 opacity and carry
//   data-color="color-2" instead, so a second colour can be applied with CSS (`[data-color="color-2"] { color: … }`).
//
// Every coordinate is rewritten, including masks, clip paths and dash lengths; element transforms are re-anchored so
// the result equals scaling the whole drawing (strokes inside a transform keep their width).

export const SCALE = 18.5 / 20
const C = 12
export const SCALED_STYLES = new Set(['linear', 'line-duotone', 'line-dual', 'broken', 'outline'])
export const ROUND_JOIN_STYLES = new Set(['linear', 'line-duotone', 'line-dual', 'broken'])
/** Bases whose Linear corners are sharp on purpose (Solar's Outline keeps the miter tips). */
export const SHARP_JOIN_BASES = new Set(['atom', 'bluetooth', 'bluetooth-wave', 'brain', 'command', 'hourglass', 'hourglass-line', 'password', 'ruble', 'sun-fog', 'figma', 'star-angle'])

const fmt = v => {
  const s = (Math.round(v * 1000) / 1000).toString()
  return s === '-0' ? '0' : s
}
const NUM = /[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/y
const ARGS = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 }

/** Reads the arguments of one path command; arc flags may be written without separators ("0 01.5 2"). */
function readArgs(text, cmd) {
  const out = []
  let i = 0
  const skip = () => {
    while (i < text.length && /[\s,]/.test(text[i])) i++
  }
  for (;;) {
    skip()
    if (i >= text.length) break
    const slot = out.length % 7
    if (cmd === 'A' && (slot === 3 || slot === 4)) {
      out.push(Number(text[i]))
      i++
      continue
    }
    NUM.lastIndex = i
    const m = NUM.exec(text)
    if (!m) throw new Error(`Bad path data near "${text.slice(i, i + 12)}"`)
    out.push(Number(m[0]))
    i = NUM.lastIndex
  }
  return out
}

export function scalePath(d, s = SCALE) {
  const at = v => C + (v - C) * s
  let out = ''
  for (const [, cmd, rest] of d.matchAll(/([MmLlHhVvCcSsQqTtAaZz])([^MmLlHhVvCcSsQqTtAaZz]*)/g)) {
    const up = cmd.toUpperCase()
    const rel = cmd !== up
    const n = ARGS[up]
    if (!n) {
      out += cmd
      continue
    }
    const args = readArgs(rest, up)
    if (args.length % n) throw new Error(`Path command ${cmd} has ${args.length} arguments`)
    const groups = []
    for (let i = 0; i < args.length; i += n) {
      const g = args.slice(i, i + n)
      if (up === 'A') groups.push([fmt(g[0] * s), fmt(g[1] * s), fmt(g[2]), g[3], g[4], fmt(rel ? g[5] * s : at(g[5])), fmt(rel ? g[6] * s : at(g[6]))].join(' '))
      else groups.push(g.map(v => fmt(rel ? v * s : at(v))).join(' '))
    }
    out += cmd + groups.join(' ')
  }
  return out
}

/** SVG transform list → [a, b, c, d, e, f]. */
function parseTransform(value) {
  let m = [1, 0, 0, 1, 0, 0]
  const mul = (p, q) => [p[0] * q[0] + p[2] * q[1], p[1] * q[0] + p[3] * q[1], p[0] * q[2] + p[2] * q[3], p[1] * q[2] + p[3] * q[3], p[0] * q[4] + p[2] * q[5] + p[4], p[1] * q[4] + p[3] * q[5] + p[5]]
  for (const [, fn, raw] of value.matchAll(/(matrix|translate|scale|rotate|skewX|skewY)\s*\(([^)]*)\)/g)) {
    const a = raw.split(/[\s,]+/).filter(Boolean).map(Number)
    let t
    if (fn === 'matrix') t = a
    else if (fn === 'translate') t = [1, 0, 0, 1, a[0], a[1] ?? 0]
    else if (fn === 'scale') t = [a[0], 0, 0, a[1] ?? a[0], 0, 0]
    else if (fn === 'rotate') {
      const r = (a[0] * Math.PI) / 180
      const [cx, cy] = [a[1] ?? 0, a[2] ?? 0]
      t = mul(mul([1, 0, 0, 1, cx, cy], [Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), 0, 0]), [1, 0, 0, 1, -cx, -cy])
    } else if (fn === 'skewX') t = [1, 0, Math.tan((a[0] * Math.PI) / 180), 1, 0, 0]
    else t = [1, Math.tan((a[0] * Math.PI) / 180), 0, 1, 0, 0]
    m = mul(m, t)
  }
  return m
}

/**
 * New transform for an element whose own coordinates are scaled about the centre, such that the rendered result equals
 * scaling the original rendering: the linear part stays, the translation becomes s·t + (1 − s)(c − L·c).
 */
function scaleTransform(value, s) {
  const [a, b, c, d, e, f] = parseTransform(value)
  const lx = a * C + c * C
  const ly = b * C + d * C
  const fine = v => {
    const t = (Math.round(v * 1e6) / 1e6).toString()
    return t === '-0' ? '0' : t
  }
  return `matrix(${[a, b, c, d, s * e + (1 - s) * (C - lx), s * f + (1 - s) * (C - ly)].map(fine).join(' ')})`
}

const POINT = new Set(['cx', 'cy', 'x', 'y', 'x1', 'y1', 'x2', 'y2'])
/** Position attributes that default to 0 and so must be written out once the drawing is scaled. */
const DEFAULT_POINTS = { rect: ['x', 'y'], circle: ['cx', 'cy'], ellipse: ['cx', 'cy'], line: ['x1', 'y1', 'x2', 'y2'] }
const LENGTH = new Set(['r', 'rx', 'ry', 'width', 'height'])

/** Scales every coordinate in an icon body about the canvas centre; stroke widths are left alone. */
export function scaleBody(body, s = SCALE) {
  return body.replace(/<([a-zA-Z]+)((?:\s+[a-zA-Z:-]+="[^"]*")*)(\s*\/?)>/g, (_, tag, attrs, end) => {
    for (const a of DEFAULT_POINTS[tag] ?? []) if (!new RegExp(`\\s${a}="`).test(attrs)) attrs += ` ${a}="0"`
    const next = attrs.replace(/(\s+)([a-zA-Z:-]+)="([^"]*)"/g, (whole, sp, name, value) => {
      if (name === 'd') return `${sp}d="${scalePath(value, s)}"`
      if (name === 'transform') return `${sp}transform="${scaleTransform(value, s)}"`
      if (name === 'stroke-dasharray' && value !== 'none') return `${sp}${name}="${value.split(/[\s,]+/).map(v => fmt(Number(v) * s)).join(' ')}"`
      if (POINT.has(name) && /^[-+.\d]/.test(value) && !value.endsWith('%')) return `${sp}${name}="${fmt(C + (Number(value) - C) * s)}"`
      if (LENGTH.has(name) && /^[-+.\d]/.test(value) && !value.endsWith('%')) return `${sp}${name}="${fmt(Number(value) * s)}"`
      return whole
    })
    return `<${tag}${next}${end}>`
  })
}

/** Round joins on every stroked element: drop element-level joins, set round on whatever declares the stroke. */
export function roundJoins(body) {
  return body
    .replace(/\s+stroke-linejoin="[^"]*"/g, '')
    .replace(/(<[a-zA-Z]+(?:\s+[a-zA-Z:-]+="[^"]*")*?\s+stroke="(?!none)[^"]*")/g, '$1 stroke-linejoin="round"')
}

/** `line-duotone` → `line-dual`: the 0.5-opacity secondary parts become data-color="color-2" at full opacity. */
export function dualBody(body, name) {
  const out = body.replace(/\s+opacity="(?:0)?\.5"/g, ' data-color="color-2"')
  if (/\sopacity="/.test(out)) throw new Error(`${name}: unexpected opacity in a duotone icon`)
  return out
}

/** The refinement for one Solar icon body. */
export function refineSolar(body, style, base) {
  let out = body
  if (SCALED_STYLES.has(style)) out = scaleBody(out, SCALE)
  if (ROUND_JOIN_STYLES.has(style) && !SHARP_JOIN_BASES.has(base)) out = roundJoins(out)
  return out
}
