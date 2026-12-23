// Flutter package (packages/flutter, pub name `icons_d2`): SVG strings rendered with flutter_svg. One library per set:
//   Solar      package:icons_d2/icons_d2.dart    SolarIcon(SolarIcons.bellLinear)
//     packages/flutter/lib/src/icons/icons_<letter>.dart       const SolarIconData bellLinear = SolarIconData('bell-linear', r'<svg…>')
//     packages/flutter/lib/src/solar_icons.dart                abstract final class SolarIcons { static const bellLinear = … }
//   Pixelarticons  package:icons_d2/pixelarticons.dart   Pixelarticon(Pixelarticons.home)        (lib/src/pixelarticons/)
//   withicons Sticker  package:icons_d2/sticker.dart     StickerIcon(StickerIcons.home)          (lib/src/sticker/, multicolor)
//   Vadivam        package:icons_d2/vadivam.dart     VadivamIcon(VadivamIcons.bell)          (lib/src/vadivam/)
// The widgets (lib/src/solar_icon.dart, pixelarticon.dart, sticker_icon.dart, vadivam_icon.dart) and the library entries
// are hand-written.
// The SVG is normalized (see normalizeIcon in android.mjs) to the subset flutter_svg renders reliably: <path>, <g opacity>,
// <clipPath>. Masks become clip paths, <use> is inlined, circles/rects and transforms are baked, dashes are expanded.
import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { camelName } from '../lib/solar.mjs'
import { fmt, normalizeIcon, pathData } from './android.mjs'

export const id = 'flutter'

/**
 * A standalone SVG document for one normalized icon. Paint is `currentColor`, or the node's own fixed color in
 * multicolor sets (withicons Sticker); every stroke has its own stroke-width.
 */
export function toSvg(nodes) {
  const defs = []
  const body = []
  const emit = list => {
    for (const node of list) {
      const opacity = node.opacity !== 1 ? ` opacity="${fmt(node.opacity)}"` : ''
      if (node.kind === 'group') {
        let clip = ''
        if (node.clip) {
          const id = `c${defs.length}`
          defs.push(`<clipPath id="${id}"><path d="${pathData(node.clip)}"${node.clip.evenOdd ? ' clip-rule="evenodd"' : ''}/></clipPath>`)
          clip = ` clip-path="url(#${id})"`
        }
        body.push(`<g${opacity}${clip}>`)
        emit(node.children)
        body.push('</g>')
      } else if (node.kind === 'fill') {
        body.push(`<path d="${pathData(node)}" fill="${node.color ?? 'currentColor'}"${node.evenOdd ? ' fill-rule="evenodd"' : ''}${opacity}/>`)
      } else {
        const cap = node.cap !== 'butt' ? ` stroke-linecap="${node.cap}"` : ''
        const join = node.join !== 'miter' ? ` stroke-linejoin="${node.join}"` : ''
        body.push(`<path d="${pathData(node)}" stroke="${node.color ?? 'currentColor'}" stroke-width="${fmt(node.width)}"${cap}${join}${opacity}/>`)
      }
    }
  }
  emit(nodes)
  const defsMarkup = defs.length ? `<defs>${defs.join('')}</defs>` : ''
  return `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">${defsMarkup}${body.join('')}</svg>`
}

// Reserved words (never identifiers), await/yield (reserved in async and generator bodies), and Object's members (a
// static member may not share a name with an inherited instance member). Built-in identifiers such as `import`,
// `export`, `factory` and `library` are valid constant names (Flutter's own `Icons.factory`), so they are allowed.
const DART_RESERVED = new Set(
  'assert await break case catch class const continue default do else enum extends false final finally for if in is new null rethrow return super switch this throw true try var void while with yield hashCode runtimeType toString noSuchMethod'.split(' '),
)

/** Dart member for an icon: camelCase, with Flutter's trailing underscore for reserved words (`Icons.class_`). */
export const dartName = name => {
  const member = camelName(name)
  return DART_RESERVED.has(member) ? `${member}_` : member
}

/** Dart names per set: the generated data type and class, the hand-written runtime file, the data folder. */
const LIBRARIES = {
  solar: { data: 'SolarIconData', cls: 'SolarIcons', widget: 'SolarIcon', runtime: 'solar_icon', classFile: 'solar_icons', dir: 'icons', example: 'bellLinear' },
  pixelarticons: { data: 'PixelarticonData', cls: 'Pixelarticons', widget: 'Pixelarticon', runtime: 'pixelarticon', classFile: 'pixelarticons', dir: 'pixelarticons', example: 'home' },
  'withicons-sticker': { data: 'StickerIconData', cls: 'StickerIcons', widget: 'StickerIcon', runtime: 'sticker_icon', classFile: 'sticker_icons', dir: 'sticker', example: 'home' },
  vadivam: { data: 'VadivamIconData', cls: 'VadivamIcons', widget: 'VadivamIcon', runtime: 'vadivam_icon', classFile: 'vadivam_icons', dir: 'vadivam', example: 'bell' },
}

/**
 * Sanity check for generated Dart (no Dart SDK here): every line must match one of the exact shapes this generator
 * writes, raw strings must not contain a quote, identifiers must be valid, non-reserved and unique.
 */
export function checkGeneratedDart(source, kind, lib = LIBRARIES.solar) {
  const names = new Set()
  const lines = source.split('\n')
  const ident = name => {
    if (!/^[a-z][A-Za-z0-9]*_?$/.test(name) || DART_RESERVED.has(name)) throw new Error(`Bad Dart identifier ${name}`)
    if (names.has(name)) throw new Error(`Duplicate Dart identifier ${name}`)
    names.add(name)
  }
  for (const [n, line] of lines.entries()) {
    if (line === '' || line.startsWith('// ') || line.startsWith('/// ')) continue
    if (kind === 'data') {
      if (line === `import '../${lib.runtime}.dart';`) continue
      const m = new RegExp(`^const ${lib.data} ([A-Za-z0-9]+_?) = ${lib.data}\\('([a-z0-9-]+)', r'([^'\\n\\r\\\\$]*)'(, stroked: true)?\\);$`).exec(line)
      if (!m) throw new Error(`Unexpected Dart line ${n + 1}: ${line.slice(0, 120)}`)
      ident(m[1])
      if (!m[3].startsWith('<svg ') || !m[3].endsWith('</svg>')) throw new Error(`Bad SVG for ${m[2]}`)
    } else {
      if (new RegExp(`^import '(?:${lib.runtime}|${lib.dir}/icons_[a-z0-9]+)\\.dart'(?: as icons_[a-z0-9]+)?;$`).test(line)) continue
      if (line === `abstract final class ${lib.cls} {` || line === '}') continue
      const m = new RegExp(`^ {2}static const ${lib.data} ([A-Za-z0-9]+_?) = icons_[a-z0-9]+\\.([A-Za-z0-9]+_?);$`).exec(line)
      if (!m || m[1] !== m[2]) throw new Error(`Unexpected Dart line ${n + 1}: ${line.slice(0, 120)}`)
      ident(m[1])
    }
  }
  // Bracket balance outside string literals (raw strings were validated above to have no quotes inside).
  const stripped = source.replace(/r?'[^'\n]*'/g, "''").replace(/\/\/.*$/gm, '')
  const pairs = { ')': '(', ']': '[', '}': '{' }
  const stack = []
  for (const ch of stripped) {
    if ('([{'.includes(ch)) stack.push(ch)
    else if (pairs[ch] && stack.pop() !== pairs[ch]) throw new Error('Unbalanced brackets in generated Dart')
  }
  if (stack.length) throw new Error('Unclosed brackets in generated Dart')
  return names
}

/** Well-formedness check for the SVG subset written by toSvg. */
function checkSvg(svg) {
  const stack = []
  const ids = new Set()
  const refs = []
  const rest = svg.replace(/<(\/?)([a-zA-Z]+)((?:\s+[a-zA-Z:-]+="[^"<>]*")*)\s*(\/?)>/g, (_, close, tag, attrs, self) => {
    for (const [, k, v] of attrs.matchAll(/([a-zA-Z:-]+)="([^"]*)"/g)) {
      if (k === 'id') ids.add(v)
      if (k === 'clip-path') refs.push(v.slice(5, -1))
    }
    if (close) {
      if (stack.pop() !== tag) throw new Error(`Mismatched </${tag}>`)
    } else if (!self) stack.push(tag)
    return ''
  })
  if (rest.trim() || stack.length) throw new Error(`Malformed SVG: ${svg.slice(0, 80)}`)
  for (const r of refs) if (!ids.has(r)) throw new Error(`Dangling clip-path ${r}`)
}

function generateSet(set, pkg) {
  const lib = LIBRARIES[set.id]
  if (!lib) throw new Error(`No Flutter library for icon set ${set.id}`)
  const dir = join(pkg, `lib/src/${lib.dir}`)
  rmSync(dir, { recursive: true, force: true })
  mkdirSync(dir, { recursive: true })
  const head = `// ${set.banner('icons_d2')}\n// Generated by scripts/targets/flutter.mjs. Do not edit.\n`

  const files = new Map()
  let bytes = 0
  for (const icon of set.icons) {
    const member = dartName(icon.name)
    const svg = toSvg(normalizeIcon(icon, { keepViewportClips: true, allowColor: set.multicolor }))
    checkSvg(svg)
    if (/['\n\r\\$]/.test(svg)) throw new Error(`${icon.name}: SVG cannot be a raw Dart string`)
    const letter = /^[a-z]/.test(icon.name) ? icon.name[0] : '0'
    if (!files.has(letter)) files.set(letter, [])
    files.get(letter).push({ member, line: `/// ${set.label} \`${icon.name}\` (${icon.category}).\nconst ${lib.data} ${member} = ${lib.data}('${icon.name}', r'${svg}'${icon.stroked ? ', stroked: true' : ''});` })
    bytes += svg.length
  }

  const imports = []
  const members = []
  const all = new Set()
  for (const [letter, entries] of [...files].sort(([a], [b]) => a.localeCompare(b))) {
    const source = `${head}\nimport '../${lib.runtime}.dart';\n\n${entries.map(e => e.line).join('\n')}\n`
    for (const name of checkGeneratedDart(source, 'data', lib)) all.add(name)
    writeFileSync(join(dir, `icons_${letter}.dart`), source)
    imports.push(`import '${lib.dir}/icons_${letter}.dart' as icons_${letter};`)
    for (const e of entries) members.push(`  static const ${lib.data} ${e.member} = icons_${letter}.${e.member};`)
  }
  if (all.size !== set.icons.length) throw new Error('Dart member count mismatch')
  const classSource = `${head}\nimport '${lib.runtime}.dart';\n${imports.join('\n')}\n\n/// Every ${set.label} icon: \`${lib.widget}(${lib.cls}.${lib.example})\`. Unused icons are tree-shaken from release builds.\nabstract final class ${lib.cls} {\n${members.join('\n')}\n}\n`
  checkGeneratedDart(classSource, 'class', lib)
  writeFileSync(join(pkg, `lib/src/${lib.classFile}.dart`), classSource)
  if (readdirSync(dir).length !== files.size) throw new Error(`Unexpected files in lib/src/${lib.dir}`)
  return `${set.icons.length} ${set.label} in ${files.size} files (${(bytes / 1048576).toFixed(1)} MB of SVG)`
}

export function generate({ sets, root }) {
  const pkg = join(root, 'packages/flutter')
  const summary = sets.map(set => generateSet(set, pkg))
  for (const f of ['LICENSE', 'LICENSE-ICONS.md']) copyFileSync(join(root, f), join(pkg, f))
  // pub.dev shows LICENSE; keep the icon licenses (Solar CC BY 4.0, the MIT sets with their full notices) in it too.
  writeFileSync(join(pkg, 'LICENSE'), `${readFileSync(join(root, 'LICENSE'), 'utf8').trimEnd()}\n\n---\n\n${readFileSync(join(root, 'LICENSE-ICONS.md'), 'utf8')}`)
  return `Flutter icons: ${summary.join(', ')}`
}
