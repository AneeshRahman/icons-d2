// Starts the built server (dist/cli.js) over stdio and calls every tool, as an MCP client would.
// Run after `pnpm build`: `pnpm --filter @icons-d2/mcp test`.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { after, before, test } from 'node:test'
import { fileURLToPath } from 'node:url'

const cli = fileURLToPath(new URL('../dist/cli.js', import.meta.url))
let child
let init
let nextId = 1
const pending = new Map()

function request(method, params = {}) {
  const id = nextId++
  child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`)
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject })
    setTimeout(() => reject(new Error(`timeout: ${method}`)), 10_000).unref()
  })
}

const call = async (name, args = {}) => {
  const res = await request('tools/call', { name, arguments: args })
  const body = res.content[0].text
  return { isError: res.isError ?? false, text: body, data: res.isError ? undefined : JSON.parse(body) }
}

before(async () => {
  child = spawn(process.execPath, [cli], { stdio: ['pipe', 'pipe', 'pipe'] })
  let buffer = ''
  child.stdout.on('data', chunk => {
    buffer += chunk
    let nl
    while ((nl = buffer.indexOf('\n')) >= 0) {
      const line = buffer.slice(0, nl)
      buffer = buffer.slice(nl + 1)
      if (!line.trim()) continue
      const msg = JSON.parse(line)
      const p = pending.get(msg.id)
      if (!p) continue
      pending.delete(msg.id)
      if (msg.error) p.reject(new Error(JSON.stringify(msg.error)))
      else p.resolve(msg.result)
    }
  })
  init = await request('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'smoke', version: '0' } })
  assert.equal(init.serverInfo.name, 'icons-d2')
  child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' })}\n`)
})

after(() => child?.kill())

test('lists the four tools', async () => {
  const { tools } = await request('tools/list')
  assert.deepEqual(tools.map(t => t.name).sort(), ['get_icon', 'list_animations', 'list_icon_sets', 'search_icons'])
  assert.ok(tools.find(t => t.name === 'get_icon').inputSchema.properties.platform.enum.includes('flutter'))
})

test('tells the agent to match stroke widths when mixing sets', async () => {
  const { tools } = await request('tools/list')
  for (const text of [init.instructions, tools.find(t => t.name === 'get_icon').description]) assert.match(text, /more than one set, pass the same strokeWidth/)
})

test('one strokeWidth gives Solar and Vadivam the same stroke', async () => {
  for (const [name, set] of [['bell-linear', 'solar'], ['bell', 'vadivam']]) {
    const { data } = await call('get_icon', { name, set, strokeWidth: 1.75 })
    const widths = [...data.code.matchAll(/stroke-width="([\d.]+)"/g)].map(m => m[1])
    assert.ok(widths.length > 0 && widths.every(w => w === '1.75'), `${set}: ${widths}`)
  }
})

test('list_icon_sets reports every set', async () => {
  const { data } = await call('list_icon_sets')
  assert.deepEqual(data.map(s => s.id), ['solar', 'pixelarticons', 'withicons-sticker', 'vadivam'])
  assert.equal(data[0].icons, 10157)
  assert.equal(data[0].license.attributionRequired, true)
})

test('search_icons ranks the exact shape first', async () => {
  const { data } = await call('search_icons', { query: 'bell', style: 'linear' })
  assert.deepEqual(data.results[0].icons, ['bell-linear'])
  const sticker = await call('search_icons', { query: 'home', set: 'sticker' })
  assert.ok(sticker.data.results.every(r => r.set === 'withicons-sticker'))
  assert.equal((await call('search_icons', { query: 'x', set: 'nope' })).isError, true)
  const partial = await call('search_icons', { query: 'shopping cart', style: 'linear' })
  assert.ok(partial.data.results.some(r => r.shape.includes('cart')))
  const home = await call('search_icons', { query: 'home' })
  assert.equal(home.data.results[0].shape, 'home')
  assert.equal(home.data.results[0].icons.length, 7)
  assert.equal(home.data.results[0].icons[0], 'home-linear')
})

test('get_icon returns SVG with size, color and scaled stroke', async () => {
  const { data } = await call('get_icon', { name: 'bell-linear', size: 32, color: '#9875ff', strokeWidth: 3 })
  assert.match(data.code, /^<svg [^>]*width="32" height="32"[^>]*color="#9875ff"/)
  assert.match(data.code, /stroke-width="3"/)
  assert.match(data.license.credit, /480 Design/)
  assert.match(data.animated, /Ring/)
  assert.ok(data.otherStyles.includes('bell-bold'))
})

test('get_icon writes each platform snippet', async () => {
  const expect = {
    react: "import { BellLinear } from '@icons-d2/react'",
    'react-native': "import BellLinear from '@icons-d2/react-native/icons/bell-linear'",
    vue: "import { BellLinear } from '@icons-d2/vue'",
    svelte: "import { BellLinear } from '@icons-d2/svelte'",
    angular: "import { SolarIcon, BellLinear } from '@icons-d2/angular'",
    astro: "import BellLinear from '@icons-d2/svg/svg/bell-linear.svg'",
    swift: 'SolarIconView(.bellLinear, color: Color(red: 0.596, green: 0.459, blue: 1)',
    flutter: 'SolarIcon(SolarIcons.bellLinear, color: Color(0xFF9875FF)',
    android: 'IconsR.drawable.solar_bell_linear',
    'html-sprite': '<use href="/icons/linear.svg#bell" />',
  }
  for (const [platform, needle] of Object.entries(expect)) {
    const { data } = await call('get_icon', { name: 'bell-linear', platform, color: '#9875ff' })
    assert.ok(data.code.includes(needle), `${platform}: ${data.code}`)
  }
})

test('get_icon escapes labels for each platform', async () => {
  const cases = [
    ['react', 'Bell', 'title="Bell"'],
    ['react', 'Say "hi"', 'title={"Say \\"hi\\""}'],
    ['react-native', 'Say "hi"', 'title={"Say \\"hi\\""}'],
    ['svelte', 'Say "hi"', 'title={"Say \\"hi\\""}'],
    ['svelte', 'Use {name}', 'title={"Use {name}"}'],
    ['astro', 'Say "hi"', 'aria-label={"Say \\"hi\\""}'],
    ['vue', 'Say "hi"', 'title="Say &quot;hi&quot;"'],
    ['angular', "it's `x`", 'title="it\'s &#96;x&#96;"'],
    ['angular', 'Pay ${x}', 'title="Pay &#36;{x}"'],
    ['angular', 'Use {{ x }}', '[title]="\'Use &#92;u007b&#92;u007b x }}\'"'],
    ['swift', 'Say "hi"', 'label: "Say \\"hi\\""'],
    ['flutter', "it's $amount", "semanticLabel: 'it\\'s \\$amount'"],
    ['android', 'Pay $amount', 'contentDescription = "Pay \\$amount"'],
  ]
  for (const [platform, label, needle] of cases) {
    const { data } = await call('get_icon', { name: 'bell-linear', platform, label })
    assert.ok(data.code.includes(needle), `${platform}: ${data.code}`)
  }
})

test('get_icon handles other sets and their naming rules', async () => {
  const px = await call('get_icon', { name: 'home', set: 'pixelarticons', platform: 'react' })
  assert.match(px.data.code, /import \{ Home \} from '@icons-d2\/react\/pixelarticons'/)
  const sticker = await call('get_icon', { name: 'home', set: 'withicons-sticker', platform: 'android', color: '#ff0000' })
  assert.match(sticker.data.code, /wis_home/)
  assert.match(sticker.data.code, /Color\.Unspecified/)
  assert.ok(sticker.data.notes.some(n => n.includes('own colors')))
  const dart = await call('get_icon', { name: 'switch', set: 'pixelarticons', platform: 'flutter' })
  assert.match(dart.data.code, /Pixelarticons\.switch_/)
})

test('get_icon suggests close names for an unknown icon', async () => {
  const res = await call('get_icon', { name: 'bel-linear' })
  assert.equal(res.isError, true)
  assert.match(res.text, /Closest:/)
})

test('list_animations lists the motions', async () => {
  const { data } = await call('list_animations')
  assert.ok(data.motions.some(m => m.icon === 'bell-linear' && m.trigger === 'hover'))
  assert.ok(data.motions.some(m => m.icon === 'hamburger-menu-linear' && m.trigger === 'toggle'))
})
