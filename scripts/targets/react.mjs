// @icons-d2/react — one ES module per icon built on createIcon (packages/icons/src/create-icon.ts).
// Each icon set lives at its subpath (Solar at the package root, Pixelarticons at /pixelarticons):
//   packages/icons/dist/<subpath>/icons/<name>.js + .d.ts   deep-importable, tree-shakeable
//   packages/icons/dist/<subpath>/index.js + index.d.ts     barrel of named re-exports (sideEffects: false)
//   packages/icons/dist/<subpath>/manifest.json             name → component, style, category
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, posix } from 'node:path'
import { DEFAULT_STROKE_WIDTH } from '../lib/icon-sets.mjs'

export const id = 'react'

export function generate({ sets, root }) {
  const pkg = JSON.parse(readFileSync(join(root, 'packages/icons/package.json'), 'utf8'))
  const dist = join(root, 'packages/icons/dist')
  // Ship the same notices as the repo root, so the package's icon credits never drift from LICENSE-ICONS.md.
  for (const f of ['LICENSE', 'LICENSE-ICONS.md']) copyFileSync(join(root, f), join(root, 'packages/icons', f))
  const summary = []
  for (const set of sets) {
    const out = join(dist, set.subpath)
    const up = set.subpath ? '../' : ''
    rmSync(join(out, 'icons'), { recursive: true, force: true })
    mkdirSync(join(out, 'icons'), { recursive: true })

    const pkgName = posix.join(pkg.name, set.subpath)
    const head = `/* ${set.banner(pkgName)} */\n`
    const strokeArg = set.defaultStrokeWidth === DEFAULT_STROKE_WIDTH ? '' : `, ${set.defaultStrokeWidth}`
    const index = [head]
    const indexTypes = [head, `import type { IconComponent } from '${up || './'}create-icon.js'`, `export * from '${up || './'}create-icon.js'`]
    for (const icon of set.icons) {
      const js = `${head}import { createIcon } from '../${up}create-icon.js'\n\nconst ${icon.component} = /*#__PURE__*/ createIcon('${icon.component}', '${icon.name}', ${JSON.stringify(icon.nodes)}${strokeArg})\n\nexport { ${icon.component} }\nexport default ${icon.component}\n`
      const dts = `import type { IconComponent } from '../${up}create-icon.js'\n\n/** ${set.label} \`${icon.name}\` (${icon.category}).${set.multicolor ? ' Multicolor: keeps its own colors, so `color` has no effect.' : ''} Preview: https://icon-sets.iconify.design/${set.id}/${icon.name}/ */\ndeclare const ${icon.component}: IconComponent\nexport { ${icon.component} }\nexport default ${icon.component}\n`
      writeFileSync(join(out, 'icons', `${icon.name}.js`), js)
      writeFileSync(join(out, 'icons', `${icon.name}.d.ts`), dts)
      index.push(`export { ${icon.component} } from './icons/${icon.name}.js'`)
      indexTypes.push(`/** ${set.label} \`${icon.name}\` (${icon.category}). */\nexport declare const ${icon.component}: IconComponent`)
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
  return `React components: ${summary.join(' + ')}`
}
