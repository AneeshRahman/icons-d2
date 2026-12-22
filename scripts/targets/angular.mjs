// @icons-d2/angular — icon data as plain ES modules, drawn by the hand-written <solar-icon> component
// (packages/angular/src/solar-icon.ts, built by ng-packagr into packages/angular/dist/lib).
// Each icon set lives at its subpath (Solar at the package root, Pixelarticons at /pixelarticons):
//   packages/angular/dist/<subpath>/icons/<name>.js + .d.ts   `export const BellLinear: SolarIconData`, deep-importable
//   packages/angular/dist/<subpath>/index.js + index.d.ts     component + every icon as named exports (sideEffects: false)
//   packages/angular/dist/<subpath>/manifest.json             name → export, style, category
// The icon modules stay outside ng-packagr on purpose: they are plain data, and ~28,000 entries would only slow it down.
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, posix } from 'node:path'
import { DEFAULT_STROKE_WIDTH, compact } from '../lib/icon-sets.mjs'

export const id = 'angular'

// Where ng-packagr (dest: dist/lib) puts the component's ESM bundle and its type declarations, from dist/.
const LIB_JS = 'lib/fesm2022/icons-d2-angular.mjs'
const LIB_TYPES = 'lib/types/icons-d2-angular.js'

export function generate({ sets, root }) {
  const pkgDir = join(root, 'packages/angular')
  const pkg = JSON.parse(readFileSync(join(pkgDir, 'package.json'), 'utf8'))
  const dist = join(pkgDir, 'dist')
  // Ship the same notices as the repo root, so the package's icon credits never drift from LICENSE-ICONS.md.
  for (const f of ['LICENSE', 'LICENSE-ICONS.md']) copyFileSync(join(root, f), join(root, 'packages/angular', f))
  const summary = []
  for (const set of sets) {
    const out = join(dist, set.subpath)
    const up = set.subpath ? '../' : ''
    rmSync(join(out, 'icons'), { recursive: true, force: true })
    mkdirSync(join(out, 'icons'), { recursive: true })

    const head = `/* ${set.banner(posix.join(pkg.name, set.subpath))} */\n`
    const index = [head, `export * from '${up || './'}${LIB_JS}'`]
    const indexTypes = [head, `import type { SolarIconData } from '${up || './'}${LIB_TYPES}'`, `export * from '${up || './'}${LIB_TYPES}'`]
    for (const icon of set.icons) {
      // SVG attribute names as written (kebab-case): the component sets them with Renderer2.setAttribute.
      // Sets not drawn at Solar's 1.5 carry their native width, so the component scales strokes from it.
      const data = { name: icon.name, nodes: compact(icon.elements) }
      if (set.defaultStrokeWidth !== DEFAULT_STROKE_WIDTH) data.baseStrokeWidth = set.defaultStrokeWidth
      const doc = `/** ${set.label} \`${icon.name}\` (${icon.category}).${set.multicolor ? ' Multicolor: keeps its own colors, so `color` has no effect.' : ''} Preview: https://icon-sets.iconify.design/${set.id}/${icon.name}/ */`
      writeFileSync(
        join(out, 'icons', `${icon.name}.js`),
        `${head}${doc}\nexport const ${icon.component} = ${JSON.stringify(data)}\nexport default ${icon.component}\n`,
      )
      writeFileSync(
        join(out, 'icons', `${icon.name}.d.ts`),
        `import type { SolarIconData } from '../${up}${LIB_TYPES}'\n\n${doc}\nexport declare const ${icon.component}: SolarIconData\nexport default ${icon.component}\n`,
      )
      index.push(`export { ${icon.component} } from './icons/${icon.name}.js'`)
      indexTypes.push(`/** ${set.label} \`${icon.name}\` (${icon.category}). */\nexport declare const ${icon.component}: SolarIconData`)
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
  return `Angular icon data modules: ${summary.join(' + ')}`
}
