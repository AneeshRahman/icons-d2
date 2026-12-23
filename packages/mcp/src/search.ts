// Ranked icon search over shape names, Iconify aliases and categories. No index needed: ~14k icons scan in a few ms.
import type { Icon, IconSet } from './data.js'

export type SearchOptions = { set?: string; style?: string; category?: string; limit?: number }
export type Hit = { icon: Icon; score: number }

const words = (text: string) => text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)

/** How well one candidate string matches the query: higher is better, 0 is no match. */
function scoreText(text: string, query: string, terms: string[]): number {
  if (text === query) return 100
  if (text.startsWith(query)) return 80 - Math.min(text.length - query.length, 20)
  const parts = words(text)
  if (terms.every(t => parts.includes(t))) return 60 - Math.min(parts.length - terms.length, 10)
  if (terms.every(t => parts.some(p => p.startsWith(t)))) return 45 - Math.min(parts.length - terms.length, 10)
  if (text.includes(query)) return 30
  if (terms.every(t => text.includes(t))) return 20
  // Some words match ("shopping cart" → cart-large): rank by the share of words found, below every full match.
  const found = terms.filter(t => parts.some(p => p.startsWith(t))).length
  return terms.length > 1 && found ? Math.round((15 * found) / terms.length) : 0
}

export function scoreIcon(icon: Icon, query: string): number {
  const q = query.trim().toLowerCase().replace(/\s+/g, '-')
  if (!q) return 1
  const terms = words(q)
  const base = scoreText(icon.base, q, terms)
  const name = scoreText(icon.name, q, terms)
  const alias = Math.max(0, ...icon.aliases.map(a => scoreText(a, q, terms) - 10))
  const category = terms.every(t => icon.category.toLowerCase().includes(t)) ? 15 : 0
  return Math.max(base, name, alias, category)
}

export function filterSets(sets: IconSet[], set?: string): IconSet[] {
  if (!set) return sets
  const wanted = resolveSetId(sets, set)
  return sets.filter(s => s.id === wanted)
}

/** Accepts the set id, its label or its package subpath: `sticker` and `withicons Sticker` both mean `withicons-sticker`. */
export function resolveSetId(sets: IconSet[], set: string): string | undefined {
  const s = set.trim().toLowerCase()
  return sets.find(x => x.id === s || x.label.toLowerCase() === s || (x.subpath && x.subpath === s))?.id
}

export function search(sets: IconSet[], query: string, { set, style, category, limit = 20 }: SearchOptions = {}): { hits: Hit[]; total: number } {
  const hits: Hit[] = []
  const cat = category?.toLowerCase()
  for (const s of filterSets(sets, set)) {
    for (const icon of s.icons) {
      if (style && icon.style !== style) continue
      if (cat && icon.category.toLowerCase() !== cat) continue
      const score = scoreIcon(icon, query)
      if (score > 0) hits.push({ icon, score })
    }
  }
  // Best score first; ties keep Solar ahead (set order), then shorter shape names, then the set's style order
  // (Linear before Bold), then alphabetical.
  const order = new Map(sets.map((s, i) => [s.id, i]))
  const styleRank = (icon: Icon) => icon.set.styles.findIndex(st => st.id === icon.style)
  hits.sort(
    (a, b) =>
      b.score - a.score ||
      order.get(a.icon.set.id)! - order.get(b.icon.set.id)! ||
      a.icon.base.length - b.icon.base.length ||
      a.icon.base.localeCompare(b.icon.base) ||
      styleRank(a.icon) - styleRank(b.icon),
  )
  return { hits: hits.slice(0, limit), total: hits.length }
}

/** Finds an icon by exact name (or alias), in one set or across all. */
export function findIcon(sets: IconSet[], name: string, set?: string): Icon | undefined {
  const n = name.trim().toLowerCase().replace(/\.svg$/, '')
  for (const s of filterSets(sets, set)) {
    const hit = s.byName.get(n) ?? s.icons.find(i => i.aliases.includes(n))
    if (hit) return hit
  }
  return undefined
}
