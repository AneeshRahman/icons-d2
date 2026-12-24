// Ranking of search() over the real icon data. Run after `pnpm build`: `pnpm --filter @icons-d2/mcp test`.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { CONCEPTS, loadSets, search } from '../dist/index.js'

const sets = loadSets()

/** Shape names in rank order, one per shape, as search_icons returns them. */
const shapes = (query, options) => [...new Set(search(sets, query, { limit: Number.POSITIVE_INFINITY, ...options }).hits.map(h => h.icon.base))]

const assertBefore = (list, first, second) => {
  assert.ok(list.includes(first), `${first} is missing`)
  assert.ok(list.includes(second), `${second} is missing`)
  assert.ok(list.indexOf(first) < list.indexOf(second), `${first} should rank before ${second}`)
}

test('a word finds icons that are named differently', () => {
  const email = shapes('email', { set: 'solar' })
  assert.equal(email[0], 'letter')
  assert.ok(email.includes('inbox'))
  assert.equal(shapes('gear', { set: 'solar' })[0], 'settings')
})

test('plurals find the same icons as the singular', () => {
  assert.equal(shapes('emails', { set: 'solar' })[0], 'letter')
  assert.equal(shapes('bells')[0], 'bell')
})

test('whole-word matches rank before names that only start with the query', () => {
  assertBefore(shapes('car', { set: 'solar' }), 'car-battery', 'card')
})

test('related icons rank after literal whole-word matches', () => {
  assertBefore(shapes('bell', { set: 'solar' }), 'bell-ring', 'notification-unread')
})

test('related icons rank before names that only contain the letters', () => {
  assertBefore(shapes('bell'), 'notification-unread', 'dumbbell')
})

test('related icons rank before loose starts of a short query', () => {
  assertBefore(shapes('ai', { set: 'solar' }), 'magic-wand', 'airbuds')
})

test('every word of a query can match by name or by related word', () => {
  assert.equal(shapes('email unread', { set: 'solar' })[0], 'letter-unread')
  assertBefore(shapes('paper plane', { set: 'solar' }), 'plane', 'cup-paper')
})

test('a related word still counts when another word matches nothing', () => {
  assert.ok(shapes('email zzzz', { set: 'solar' }).includes('letter'))
})

test('a related word combines with a style name', () => {
  assert.equal(search(sets, 'email bold', { set: 'solar' }).hits[0].icon.name, 'letter-bold')
})

test('a term tagged with a set applies only to that set', () => {
  // Solar's `letter` is an envelope; in the other sets `letter-x` is a character.
  assert.ok(!shapes('email', { set: 'pixelarticons' }).some(s => s.startsWith('letter')))
})

test('related terms rank by what each set uses, so Solar stays first', () => {
  // Solar has no `mail` icon: `letter` is its best match and must not trail the other sets' `mail-*` icons.
  const [first] = search(sets, 'email').hits
  assert.equal(`${first.icon.set.id}:${first.icon.base}`, 'solar:letter')
})

test('filler words do not change the results', () => {
  for (const query of ['email icon', 'email icons', 'icon email', 'email svg icon', 'email symbol', 'email logo']) assert.deepEqual(shapes(query), shapes('email'), query)
  assert.deepEqual(shapes('shopping cart icon'), shapes('shopping cart'))
})

test('a filler word still finds icons named with it', () => {
  assert.equal(shapes('icon category')[0], 'icon-category')
  assert.equal(shapes('icons')[0], 'icons')
  assert.ok(shapes('svg icon').includes('icons'))
})

test('a word that means nothing still finds nothing', () => {
  assert.deepEqual(shapes('zzzz'), [])
})

test('every related term matches at least one icon', () => {
  const missing = CONCEPTS.flatMap(c => c.terms).filter(raw => {
    const [term, only] = raw.split('@')
    return !sets.some(s => (!only || s.id === only) && s.icons.some(i => `-${i.base}-`.includes(`-${term}-`) || (term.length >= 4 && !term.includes('-') && `-${i.base}`.includes(`-${term}`))))
  })
  assert.deepEqual(missing, [])
})
