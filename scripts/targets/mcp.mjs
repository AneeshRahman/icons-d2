// @icons-d2/mcp: the icon data the MCP server searches and serves, in one JSON file.
//   packages/mcp/data/icons.json   { generated, sets: [{ …meta, icons: [[name, base, style, category, aliases, body]] }] }
// Bodies are the same refined SVG markup every other package draws. `dart` lists the few icons whose Flutter member
// is not plain camelCase (Dart reserved words get a trailing underscore), so the server's snippets match the package.
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { camelName } from '../lib/icon-sets.mjs'
import { dartName } from './flutter.mjs'

export const id = 'mcp'

export function generate({ sets, root }) {
  const pkgDir = join(root, 'packages/mcp')
  mkdirSync(join(pkgDir, 'data'), { recursive: true })
  const data = {
    sets: sets.map(set => ({
      id: set.id,
      label: set.label,
      subpath: set.subpath,
      prefix: set.prefix,
      version: set.setVersion,
      defaultStrokeWidth: set.defaultStrokeWidth,
      multicolor: set.multicolor,
      modified: set.banner('').includes('Modified by icons-d2'),
      license: set.license,
      styles: set.styles.map(({ id, label, suffix, stroked }) => ({ id, label, suffix, stroked })),
      dart: Object.fromEntries(set.icons.filter(i => dartName(i.name) !== camelName(i.name)).map(i => [i.name, dartName(i.name)])),
      icons: set.icons.map(i => [i.name, i.base, i.style, i.category, i.aliases, i.body]),
    })),
  }
  writeFileSync(join(pkgDir, 'data/icons.json'), JSON.stringify(data))
  for (const f of ['LICENSE', 'LICENSE-ICONS.md']) copyFileSync(join(root, f), join(pkgDir, f))
  return `${sets.reduce((n, s) => n + s.icons.length, 0)} icons in ${sets.length} sets`
}
