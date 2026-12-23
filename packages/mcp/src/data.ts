// Loads data/icons.json, written by scripts/targets/mcp.mjs from the same Iconify sets every icons-d2 package uses.
import { readFileSync } from 'node:fs'

export type License = {
  spdx: string
  title: string
  url: string
  author: string
  authorUrl: string
  attributionRequired: boolean
}

export type Style = { id: string; label: string; suffix: string; stroked: boolean }

export type IconSet = {
  /** `solar`, `pixelarticons`, `withicons-sticker`, `vadivam`. */
  id: string
  label: string
  /** Where the set lives in each npm package: `''` is the package root (Solar), else `pixelarticons`, `sticker`, `vadivam`. */
  subpath: string
  /** Android drawable prefix: `solar`, `px`, `wis`, `vad`. */
  prefix: string
  version: string
  defaultStrokeWidth: number
  /** Icons keep their own palette; `color` does not recolor them. */
  multicolor: boolean
  /** The artwork was refined by icons-d2 (Solar). */
  modified: boolean
  license: License
  styles: Style[]
  icons: Icon[]
  byName: Map<string, Icon>
}

export type Icon = {
  set: IconSet
  /** Iconify name, also the file name: `bell-linear`. */
  name: string
  /** Shape name shared by the styles: `bell`. */
  base: string
  style: string
  category: string
  aliases: string[]
  /** Inner SVG markup on a 24×24 grid, in currentColor. */
  body: string
  /** Flutter member when it is not plain camelCase (Dart reserved words). */
  dart?: string
}

type RawSet = Omit<IconSet, 'icons' | 'byName'> & {
  dart: Record<string, string>
  icons: [name: string, base: string, style: string, category: string, aliases: string[], body: string][]
}

export function loadSets(file = new URL('../data/icons.json', import.meta.url)): IconSet[] {
  let raw: { sets: RawSet[] }
  try {
    raw = JSON.parse(readFileSync(file, 'utf8'))
  } catch (error) {
    throw new Error(`icons-d2 MCP: cannot read the icon data at ${file}. Run \`pnpm generate\` in the icons-d2 repo first.`, { cause: error })
  }
  return raw.sets.map(({ dart, icons, ...meta }) => {
    const set: IconSet = { ...meta, icons: [], byName: new Map() }
    for (const [name, base, style, category, aliases, body] of icons) {
      const icon: Icon = { set, name, base, style, category, aliases, body, dart: dart[name] }
      set.icons.push(icon)
      set.byName.set(name, icon)
    }
    return set
  })
}
