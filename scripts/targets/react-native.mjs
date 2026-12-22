// @icons-d2/react-native — one ES module per icon built on createIcon (packages/react-native/src/create-icon.ts),
// rendered with react-native-svg. Each icon set lives at its subpath (Solar at the package root, Pixelarticons at /pixelarticons):
//   packages/react-native/dist/<subpath>/icons/<name>.js + .d.ts   deep-importable (Metro does not tree-shake barrels)
//   packages/react-native/dist/<subpath>/index.js + index.d.ts     barrel of named re-exports (sideEffects: false)
//   packages/react-native/dist/<subpath>/manifest.json             name → component, style, category
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, posix } from 'node:path'
import { DEFAULT_STROKE_WIDTH } from '../lib/icon-sets.mjs'

export const id = 'react-native'

// Geometry attributes react-native-svg takes as numbers; everything else (d, transform, url refs) stays a string.
const NUMERIC = new Set(['cx', 'cy', 'r', 'rx', 'ry', 'x', 'y', 'width', 'height', 'opacity', 'fillOpacity', 'strokeOpacity', 'strokeWidth'])

const toNative = nodes =>
  nodes.map(([tag, attrs, children]) => {
    const out = {}
    for (const [key, value] of Object.entries(attrs)) out[key] = NUMERIC.has(key) && value !== '' && Number.isFinite(Number(value)) ? Number(value) : value
    return children ? [tag, out, toNative(children)] : [tag, out]
  })

export function generate({ sets, root }) {
  const pkgDir = join(root, 'packages/react-native')
  const pkg = JSON.parse(readFileSync(join(pkgDir, 'package.json'), 'utf8'))
  const dist = join(pkgDir, 'dist')
  // Ship the same notices as the repo root, so the package's icon credits never drift from LICENSE-ICONS.md.
  for (const f of ['LICENSE', 'LICENSE-ICONS.md']) copyFileSync(join(root, f), join(root, 'packages/react-native', f))
  const summary = []
  for (const set of sets) {
    const out = join(dist, set.subpath)
    const up = set.subpath ? '../' : ''
    rmSync(join(out, 'icons'), { recursive: true, force: true })
    mkdirSync(join(out, 'icons'), { recursive: true })

    const head = `/* ${set.banner(posix.join(pkg.name, set.subpath))} */\n`
    const strokeArg = set.defaultStrokeWidth === DEFAULT_STROKE_WIDTH ? '' : `, ${set.defaultStrokeWidth}`
    const index = [head]
    const indexTypes = [head, `import type { IconComponent } from '${up || './'}create-icon.js'`, `export * from '${up || './'}create-icon.js'`]
    for (const icon of set.icons) {
      const doc = `${set.label} \`${icon.name}\` (${icon.category}).${set.multicolor ? ' Multicolor: keeps its own colors, so `color` has no effect.' : ''}`
      const js = `${head}import { createIcon } from '../${up}create-icon.js'\n\nconst ${icon.component} = /*#__PURE__*/ createIcon('${icon.component}', '${icon.name}', ${JSON.stringify(toNative(icon.nodes))}${strokeArg})\n\nexport { ${icon.component} }\nexport default ${icon.component}\n`
      const dts = `${head}import type { IconComponent } from '../${up}create-icon.js'\n\n/** ${doc} Preview: https://icon-sets.iconify.design/${set.id}/${icon.name}/ */\ndeclare const ${icon.component}: IconComponent\nexport { ${icon.component} }\nexport default ${icon.component}\n`
      writeFileSync(join(out, 'icons', `${icon.name}.js`), js)
      writeFileSync(join(out, 'icons', `${icon.name}.d.ts`), dts)
      index.push(`export { ${icon.component} } from './icons/${icon.name}.js'`)
      indexTypes.push(`/** ${doc} */\nexport declare const ${icon.component}: IconComponent`)
    }
    writeFileSync(join(out, 'index.js'), `${index.join('\n')}\n`)
    writeFileSync(join(out, 'index.d.ts'), `${indexTypes.join('\n')}\n`)
    writeFileSync(
      join(out, 'manifest.json'),
      JSON.stringify({
        source: set.source,
        defaultStrokeWidth: set.defaultStrokeWidth,
        multicolor: set.multicolor,
        styles: set.styles,
        icons: set.icons.map(({ name, component, style, category }) => ({ name, component, style, category })),
      }),
    )
    summary.push(`${set.icons.length} ${set.label}`)
  }
  return `React Native components: ${summary.join(' + ')}`
}
