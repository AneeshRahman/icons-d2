// @icons-d2/svelte — one Svelte 5 component per icon with the SVG markup written out, rendered through IconBase
// (packages/svelte/src/IconBase.svelte, packaged into dist by svelte-package).
// Each icon set lives at its subpath (Solar at the package root, Pixelarticons at /pixelarticons):
//   packages/svelte/dist/<subpath>/icons/<name>.svelte + .svelte.d.ts   deep-importable
//   packages/svelte/dist/<subpath>/index.js + index.d.ts               barrel of named re-exports (sideEffects: false)
//   packages/svelte/dist/<subpath>/manifest.json                       name → component, style, category
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, posix } from 'node:path'
import { DEFAULT_STROKE_WIDTH } from '../lib/icon-sets.mjs'

export const id = 'svelte'

const escape = value => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/\{/g, '&#123;').replace(/\}/g, '&#125;')

// One attribute as Svelte markup. Stroke widths go through sw() so the strokeWidth prop can scale them; ids and
// references to them get the per-instance prefix from $props.id().
function attribute(name, value) {
  if (name === 'stroke-width') return `stroke-width={sw(${Number(value)})}`
  if (name === 'id') return `id="{uid}-${escape(value)}"`
  if (name === 'href' && value.startsWith('#')) return `href="#{uid}-${escape(value.slice(1))}"`
  return `${name}="${escape(value).replace(/url\(#([^)]+)\)/g, 'url(#{uid}-$1)')}"`
}

function markup(elements, indent) {
  return elements
    .map(([tag, attrs, children]) => {
      const open = `${indent}<${tag}${Object.entries(attrs).map(([k, v]) => ` ${attribute(k, v)}`).join('')}`
      if (!children.length) return `${open} />`
      return `${open}>\n${markup(children, `${indent}  `)}\n${indent}</${tag}>`
    })
    .join('\n')
}

export function generate({ sets, root }) {
  const pkgDir = join(root, 'packages/svelte')
  const pkg = JSON.parse(readFileSync(join(pkgDir, 'package.json'), 'utf8'))
  const dist = join(pkgDir, 'dist')
  // Ship the same notices as the repo root, so the package's icon credits never drift from LICENSE-ICONS.md.
  for (const f of ['LICENSE', 'LICENSE-ICONS.md']) copyFileSync(join(root, f), join(root, 'packages/svelte', f))
  const summary = []
  for (const set of sets) {
    const out = join(dist, set.subpath)
    const up = set.subpath ? '../' : ''
    const here = up || './'
    rmSync(join(out, 'icons'), { recursive: true, force: true })
    mkdirSync(join(out, 'icons'), { recursive: true })

    const note = set.banner(posix.join(pkg.name, set.subpath))
    const head = `/* ${note} */\n`
    // IconBase scales strokes relative to 1.5 unless the icon says it is drawn at another width.
    const baseAttr = set.defaultStrokeWidth === DEFAULT_STROKE_WIDTH ? '' : ` baseStrokeWidth={${set.defaultStrokeWidth}}`
    const index = [head, `export * from '${here}icon.js'`, `export { default as IconBase } from '${here}IconBase.svelte'`]
    const indexTypes = [
      head,
      `import type { IconComponent } from '${here}icon.js'`,
      `export * from '${here}icon.js'`,
      `export { default as IconBase } from '${here}IconBase.svelte'`,
    ]
    for (const icon of set.icons) {
      const doc = `${set.label} \`${icon.name}\` (${icon.category}).${set.multicolor ? ' Multicolor: keeps its own colors, so `color` has no effect.' : ''}`
      const usesIds = /\sid="/.test(icon.body)
      const usesStroke = /\sstroke-width="/.test(icon.body)
      const script = [`  import IconBase from '../${up}IconBase.svelte'`, '', `  /** @type {import('../${up}icon.js').IconProps} */`, '  let props = $props()']
      if (usesIds) script.push('  // Mask and clip-path ids must be unique per instance.', '  const uid = $props.id()')
      const svelte = [
        `<!-- ${note} -->`,
        `<!-- ${doc} Preview: https://icon-sets.iconify.design/${set.id}/${icon.name}/ -->`,
        '<svelte:options namespace="svg" />',
        '',
        '<script>',
        ...script,
        '</script>',
        '',
        `<IconBase {...props} iconName="${icon.name}"${baseAttr}>`,
        `  {#snippet body(${usesStroke ? '{ sw }' : ''})}`,
        markup(icon.elements, '    '),
        '  {/snippet}',
        '</IconBase>',
        '',
      ].join('\n')
      const dts = `${head}import type { IconComponent } from '../${up}icon.js'\n\n/** ${doc} Preview: https://icon-sets.iconify.design/${set.id}/${icon.name}/ */\ndeclare const ${icon.component}: IconComponent\ntype ${icon.component} = ReturnType<typeof ${icon.component}>\nexport default ${icon.component}\n`
      writeFileSync(join(out, 'icons', `${icon.name}.svelte`), svelte)
      writeFileSync(join(out, 'icons', `${icon.name}.svelte.d.ts`), dts)
      index.push(`export { default as ${icon.component} } from './icons/${icon.name}.svelte'`)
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
  return `Svelte components: ${summary.join(' + ')}`
}
