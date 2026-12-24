// Ranked icon search over shape names, Iconify aliases, categories and related words. No index needed: ~14k icons scan
// in a few ms.
import type { Icon, IconSet } from './data.js'
import { CONCEPTS } from './related.js'

export type SearchOptions = { set?: string; style?: string; category?: string; limit?: number }
export type Hit = { icon: Icon; score: number }

/** A query word with its related name terms, best first. */
type Term = { word: string; related: readonly { term: string; set?: string }[] }
type Query = { text: string; terms: Term[] }

// Score tiers, best first. Each stays above the next whatever is subtracted for extra words or a lower rank.
const EXACT = 100 //         the whole name: `bell`
const LEADING = 80 //        the name starts with the query as whole words: `bell-ring`
const WHOLE_WORDS = 60 //    every query word is a word of the name: `school-bell`
const WORD_STARTS = 45 //    every query word starts a word of the name: `mail` in `mailbox`
const RELATED = 34 //        every query word matches by name or by related word: `email` for `letter`
const SHORT_START = 20 //    as WORD_STARTS, for words too short to trust: `car` in `card`
const CONTAINS = 18 //       the letters appear somewhere: `bell` in `dumbbell`
const PARTIAL = 15 //        only some of the query words match, scaled by their share

/** Shorter words start too many unrelated names (`car` → `card`, `ai` → `airbuds`). */
const MIN_START = 4
/** A related term that only starts a word (`mail` in `mailbox`) ranks a few places lower. */
const START_PENALTY = 5
const MAX_RELATED_RANK = 13

/** Words that say "an icon", not which one: "email icon" means "email". */
const FILLER = new Set(['icon', 'icons', 'symbol', 'symbols', 'logo', 'logos', 'svg', 'svgs'])

const words = (text: string) => text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)

/** Folds simple English plurals: boxes → box, notifications → notification, categories → category. */
function singular(word: string): string {
  if (word.length > 4 && word.endsWith('ies')) return `${word.slice(0, -3)}y`
  if (word.length > 4 && /(x|ch|sh|ss)es$/.test(word)) return word.slice(0, -2)
  if (word.length > 3 && word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1)
  return word
}

const sameWord = (a: string, b: string) => a === b || singular(a) === singular(b)

const relatedTerms = CONCEPTS.map(c => ({
  words: c.words,
  terms: c.terms.map(raw => {
    const [term, set] = raw.split('@') as [string, string?]
    return { term, set }
  }),
}))

function relatedTo(word: string): Term['related'] {
  const byWord = relatedTerms.filter(c => c.words.some(w => sameWord(w, word)))
  const concepts = byWord.length ? byWord : relatedTerms.filter(c => c.terms.some(t => sameWord(t.term, word)))
  return concepts.flatMap(c => c.terms)
}

function parseText(text: string): Query {
  return { text, terms: words(text).map(word => ({ word, related: relatedTo(word) })) }
}

/** The query as typed, plus the same query without filler words when that leaves something to search for. */
function parseQuery(query: string): { typed: Query; plain: Query } {
  const typed = parseText(query.trim().toLowerCase().replace(/\s+/g, '-'))
  const kept = typed.terms.map(t => t.word).filter(w => !FILLER.has(w))
  return { typed, plain: kept.length && kept.length < typed.terms.length ? parseText(kept.join('-')) : typed }
}

/** How well one candidate string matches the query by its own letters: higher is better, 0 is no match. */
function scoreText(text: string, { text: query, terms }: Query): number {
  if (text === query) return EXACT
  if (text.startsWith(`${query}-`)) return LEADING - Math.min(text.length - query.length, 20)
  const parts = words(text)
  const extra = Math.min(Math.max(parts.length - terms.length, 0), 10)
  if (terms.every(t => parts.some(p => sameWord(p, t.word)))) return WHOLE_WORDS - extra
  if (terms.every(t => parts.some(p => p.startsWith(t.word)))) return terms.every(t => t.word.length >= MIN_START || parts.includes(t.word)) ? WORD_STARTS - extra : SHORT_START
  return terms.every(t => text.includes(t.word)) ? CONTAINS : 0
}

const isSegment = (base: string, term: string) => `-${base}-`.includes(`-${term}-`)

const usedTerms = new WeakMap<IconSet, Map<string, boolean>>()

/** Whether any shape of the set is named with the term. */
function setUses(set: IconSet, term: string): boolean {
  let known = usedTerms.get(set)
  if (!known) usedTerms.set(set, (known = new Map()))
  let used = known.get(term)
  if (used === undefined) known.set(term, (used = set.icons.some(i => isSegment(i.base, term))))
  return used
}

/**
 * Place of the first related term the shape name uses, 0 is best; -1 when it uses none. Only terms the set uses take a
 * place, so Solar's `letter` is as good an answer to "email" as another set's `mail`.
 */
function relatedRank(icon: Icon, parts: string[], { related }: Term): number {
  let best = -1
  let place = 0
  for (const { term, set } of related) {
    if (set && set !== icon.set.id) continue
    const whole = isSegment(icon.base, term)
    if (whole || (term.length >= MIN_START && parts.some(p => p.startsWith(term)))) {
      const rank = whole ? place : place + START_PENALTY
      if (best < 0 || rank < best) best = rank
    }
    if (setUses(icon.set, term)) place++
  }
  return best
}

/** Matches each query word by name or by related word. Finding only some of the words ranks below every full match. */
function scoreRelated(icon: Icon, { terms }: Query): number {
  const nameParts = words(icon.name)
  const baseParts = words(icon.base)
  let found = 0
  let rank = 0
  for (const t of terms) {
    const literal = nameParts.some(p => sameWord(p, t.word) || (t.word.length >= MIN_START && p.startsWith(t.word)))
    const r = literal ? 0 : relatedRank(icon, baseParts, t)
    if (r < 0) continue
    found++
    rank += r
  }
  if (!found) return 0
  return found === terms.length ? RELATED - Math.min(rank, MAX_RELATED_RANK) : Math.round((PARTIAL * found) / terms.length)
}

const scoreLiteral = (icon: Icon, query: Query) =>
  Math.max(scoreText(icon.base, query), scoreText(icon.name, query), ...icon.aliases.map(a => scoreText(a, query) - 10))

function scoreParsed(icon: Icon, { typed, plain }: ReturnType<typeof parseQuery>): number {
  if (!typed.text) return 1
  if (!typed.terms.length) return 0
  // The typed query counts by name only, so "icon category" still finds `icon-category`.
  const literal = Math.max(scoreLiteral(icon, plain), plain === typed ? 0 : scoreLiteral(icon, typed))
  if (literal >= RELATED) return literal
  const category = plain.terms.every(t => icon.category.toLowerCase().includes(t.word)) ? PARTIAL : 0
  return Math.max(literal, category, scoreRelated(icon, plain))
}

export const scoreIcon = (icon: Icon, query: string): number => scoreParsed(icon, parseQuery(query))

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

/** Accepts a style id or its label, in any case: `bold-duotone` and `Bold Duotone` both mean `bold-duotone`. */
export function resolveStyleId(sets: IconSet[], style: string): string | undefined {
  const s = style.trim().toLowerCase()
  return sets.flatMap(x => x.styles).find(x => x.id === s || x.label.toLowerCase() === s)?.id
}

export function search(sets: IconSet[], query: string, { set, style, category, limit = 20 }: SearchOptions = {}): { hits: Hit[]; total: number } {
  const hits: Hit[] = []
  const cat = category?.toLowerCase()
  const parsed = parseQuery(query)
  const searched = filterSets(sets, set)
  const styleId = style ? resolveStyleId(searched, style) : undefined
  if (style && !styleId) return { hits, total: 0 }
  for (const s of searched) {
    for (const icon of s.icons) {
      if (styleId && icon.style !== styleId) continue
      if (cat && icon.category.toLowerCase() !== cat) continue
      const score = scoreParsed(icon, parsed)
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
