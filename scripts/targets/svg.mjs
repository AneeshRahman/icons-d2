// @icons-d2/svg — plain SVG files and per-style sprites, for any stack (HTML, CSS, server templates, design tools).
// Solar at the package root, Pixelarticons under pixelarticons/:
//   packages/svg/<subpath>/svg/<name>.svg          one standalone file per icon (24×24, currentColor)
//   packages/svg/<subpath>/sprite/<style>.svg      <symbol id="<shape>"> per icon of that style, for <use href="…#bell">
//   packages/svg/<subpath>/manifest.json           name → style, category
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join, posix } from 'node:path'
import { svgDocument } from '../lib/icon-sets.mjs'

export const id = 'svg'

// Ids inside a sprite share one document, so each icon's mask/clipPath ids get its own prefix.
const scopeIds = (body, prefix) =>
  body
    .replace(/\bid="([^"]+)"/g, (_, v) => `id="${prefix}-${v}"`)
    .replace(/url\(#([^)]+)\)/g, (_, v) => `url(#${prefix}-${v})`)
    .replace(/href="#([^"]+)"/g, (_, v) => `href="#${prefix}-${v}"`)

export function generate({ sets, root }) {
  const pkgDir = join(root, 'packages/svg')
  const summary = []
  for (const set of sets) {
    const out = join(pkgDir, set.subpath)
    for (const dir of ['svg', 'sprite']) rmSync(join(out, dir), { recursive: true, force: true })
    mkdirSync(join(out, 'svg'), { recursive: true })
    mkdirSync(join(out, 'sprite'), { recursive: true })
    const note = `<!-- ${set.banner(posix.join('@icons-d2/svg', set.subpath))} -->`

    for (const icon of set.icons) writeFileSync(join(out, 'svg', `${icon.name}.svg`), `${svgDocument(icon.body)}\n`)
    for (const style of set.styles) {
      const symbols = set.icons
        .filter(i => i.style === style.id)
        .map(i => `<symbol id="${i.base}" viewBox="0 0 24 24">${scopeIds(i.body, i.name)}</symbol>`)
      writeFileSync(join(out, 'sprite', `${style.id}.svg`), `<svg xmlns="http://www.w3.org/2000/svg">${note}${symbols.join('')}</svg>\n`)
    }
    writeFileSync(
      join(out, 'manifest.json'),
      JSON.stringify({ source: set.source, multicolor: set.multicolor, styles: set.styles, icons: set.icons.map(({ name, base, style, category }) => ({ name, base, style, category })) }),
    )
    summary.push(`${set.icons.length} ${set.label} files + ${set.styles.length} sprites`)
  }
  for (const f of ['LICENSE', 'LICENSE-ICONS.md']) copyFileSync(join(root, f), join(pkgDir, f))
  return summary.join(', ')
}
