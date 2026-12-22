#!/usr/bin/env node
// Generates every platform package from the Iconify icon sets (Solar, Pixelarticons, withicons Sticker, Vadivam).
//
//   node scripts/generate-icons.mjs              all targets
//   node scripts/generate-icons.mjs react vue    only the named targets
//
// Each file in scripts/targets/ exports `id` and `generate(ctx)`. ctx = { sets, root } plus, for older targets, the
// Solar set's own fields spread at the top level (icons, styles, source, banner…). See scripts/lib/icon-sets.mjs.
// Every output carries its set's license notice (Solar: CC BY 4.0, Pixelarticons and Sticker: MIT).
import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { loadSets, root } from './lib/icon-sets.mjs'

const sets = loadSets()
const ctx = { ...sets[0], sets, root }
const wanted = process.argv.slice(2)
const dir = join(root, 'scripts/targets')
const targets = []
for (const file of readdirSync(dir).filter(f => f.endsWith('.mjs')).sort()) targets.push(await import(pathToFileURL(join(dir, file)).href))
const unknown = wanted.filter(w => !targets.some(t => t.id === w))
if (unknown.length) throw new Error(`Unknown target(s): ${unknown.join(', ')}. Known: ${targets.map(t => t.id).join(', ')}`)

for (const target of targets) {
  if (wanted.length && !wanted.includes(target.id)) continue
  const started = performance.now()
  const summary = await target.generate(ctx)
  console.log(`  ${target.id.padEnd(14)} ${summary ?? 'done'} (${Math.round(performance.now() - started)}ms)`)
}
console.log(`Generated from ${sets.map(s => `${s.iconify}@${s.setVersion} (${s.icons.length} icons)`).join(', ')}.`)
