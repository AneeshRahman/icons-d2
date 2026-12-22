// Server-renders <solar-icon> with @angular/platform-server (JIT, against the built dist/) and checks the markup.
//   node test/ssr.mjs        (after `node scripts/generate-icons.mjs angular` and `pnpm build`)
import '@angular/compiler'
import assert from 'node:assert/strict'
import { Component, provideZonelessChangeDetection, signal } from '@angular/core'
import { bootstrapApplication } from '@angular/platform-browser'
import { provideServerRendering, renderApplication } from '@angular/platform-server'
import { BellLinear, HouseBold, QrCodeLinear, SolarIcon } from '@icons-d2/angular'
import { Home as StickerHome } from '@icons-d2/angular/sticker'
import { MailCheck } from '@icons-d2/angular/sticker/icons/mail-check'

const document = '<!doctype html><html><head></head><body><app-root></app-root></body></html>'
const render = (App, after) =>
  renderApplication(
    async context => {
      const ref = await bootstrapApplication(App, { providers: [provideZonelessChangeDetection(), provideServerRendering()] }, context)
      after?.(ref.components[0].instance)
      return ref
    },
    { document },
  )
const svgs = html => [...html.matchAll(/<solar-icon[^>]*>(<svg[\s\S]*?<\/svg>)<\/solar-icon>/g)].map(m => m[1])
const attr = (svg, name) => svg.match(new RegExp(`<svg[^>]*\\s${name}="([^"]*)"`))?.[1]
const strokeWidths = svg => [...svg.matchAll(/stroke-width="([^"]*)"/g)].map(m => m[1])

// 1. Defaults, size/color/strokeWidth/title/label, two masked icons on one page.
class App {
  bell = BellLinear
  house = HouseBold
  qr = QrCodeLinear
}
Component({
  selector: 'app-root',
  standalone: true,
  imports: [SolarIcon],
  template: `
    <solar-icon [icon]="bell" />
    <solar-icon [icon]="bell" [size]="32" color="#ff0000" [strokeWidth]="3" title="Notifications" />
    <solar-icon [icon]="house" size="1.5rem" label="Home" />
    <solar-icon [icon]="house" title="Home again" />
    <solar-icon [icon]="qr" strokeWidth="1" />
  `,
})(App)

const html = await render(App)
const [plain, bell, house1, house2, qr] = svgs(html)
assert.equal(svgs(html).length, 5)
assert.ok(!html.includes('innerHTML'))

assert.equal(attr(plain, 'width'), '24')
assert.equal(attr(plain, 'height'), '24')
assert.equal(attr(plain, 'color'), 'currentColor')
assert.equal(attr(plain, 'viewBox'), '0 0 24 24')
assert.equal(attr(plain, 'data-icon'), 'bell-linear')
assert.equal(attr(plain, 'aria-hidden'), 'true')
assert.equal(attr(plain, 'role'), undefined)
assert.ok(strokeWidths(plain).length > 0 && strokeWidths(plain).every(w => w === '1.5'), `default strokes: ${strokeWidths(plain)}`)

assert.equal(attr(bell, 'width'), '32')
assert.equal(attr(bell, 'height'), '32')
assert.equal(attr(bell, 'color'), '#ff0000')
assert.equal(attr(bell, 'role'), 'img')
assert.equal(attr(bell, 'aria-hidden'), undefined)
assert.match(bell, /^<svg[^>]*><title>Notifications<\/title>/)
assert.ok(strokeWidths(bell).every(w => w === '3'), `scaled strokes: ${strokeWidths(bell)}`)

assert.equal(attr(house1, 'width'), '1.5rem')
assert.equal(attr(house1, 'aria-label'), 'Home')
assert.equal(attr(house1, 'role'), 'img')
assert.ok(!house1.includes('<title>'))
assert.match(house2, /<title>Home again<\/title>/)
assert.ok(!/<solar-icon[^>]*\stitle=/.test(html), 'static title must not stay on the host element')

// Unique ids: house-bold has <path id> + <use href="#…">; two copies must not share ids.
const ids = svg => [...svg.matchAll(/\sid="([^"]*)"/g)].map(m => m[1])
const hrefs = svg => [...svg.matchAll(/\shref="#([^"]*)"/g)].map(m => m[1])
assert.equal(ids(house1).length, 1)
assert.notEqual(ids(house1)[0], ids(house2)[0])
assert.ok(hrefs(house1).length === 2 && hrefs(house1).every(h => h === ids(house1)[0]))
assert.ok(hrefs(house2).every(h => h === ids(house2)[0]))
// qr-code-linear: mask ids, url(#…) references rewritten, strokes 1.5 → 1.
const qrIds = ids(qr)
const qrUrls = [...qr.matchAll(/url\(#([^)]*)\)/g)].map(m => m[1])
assert.ok(qrIds.length > 0 && qrUrls.length > 0 && qrUrls.every(u => qrIds.includes(u)), `qr ids ${qrIds} urls ${qrUrls}`)
assert.ok(new Set([...ids(house1), ...ids(house2), ...qrIds]).size === ids(house1).length + ids(house2).length + qrIds.length)
const qrSource = JSON.stringify(QrCodeLinear.nodes).match(/"stroke-width":"[^"]*"/g).map(m => Number(m.slice(16, -1)))
assert.deepEqual(strokeWidths(qr).map(Number), qrSource.map(w => (w * 1) / 1.5), `qr strokes: ${strokeWidths(qr)} from ${qrSource}`)

// 2. Inputs changing after the first render (ngOnChanges update path).
class Live {
  icon = signal(BellLinear)
  size = signal(24)
  title = signal('Bell')
}
Component({
  selector: 'app-root',
  standalone: true,
  imports: [SolarIcon],
  template: `<solar-icon [icon]="icon()" [size]="size()" [title]="title()" />`,
})(Live)
const live = svgs(
  await render(Live, app => {
    app.icon.set(HouseBold)
    app.size.set(48)
    app.title.set(undefined)
  }),
)
assert.equal(live.length, 1)
assert.equal(attr(live[0], 'data-icon'), 'house-bold')
assert.equal(attr(live[0], 'width'), '48')
assert.equal(attr(live[0], 'aria-hidden'), 'true')
assert.ok(!live[0].includes('<title>') && !live[0].includes('stroke-width'))
assert.equal((live[0].match(/<svg/g) ?? []).length, 1)

// 3. withicons Sticker (drawn at stroke width 2, multicolor): strokes keep their drawn widths by default, strokeWidth 3
//    scales them ×1.5, and the icon's own colors and opacities survive.
assert.equal(StickerHome.baseStrokeWidth, 2)
assert.equal(BellLinear.baseStrokeWidth, undefined)
class Sticker {
  home = StickerHome
  check = MailCheck
}
Component({
  selector: 'app-root',
  standalone: true,
  imports: [SolarIcon],
  template: `
    <solar-icon [icon]="home" />
    <solar-icon [icon]="home" [size]="20" [strokeWidth]="3" title="Home" />
    <solar-icon [icon]="home" [strokeWidth]="2" />
    <solar-icon [icon]="check" />
  `,
})(Sticker)
const sticker = svgs(await render(Sticker))
const [home, home3, home2, check] = sticker
assert.equal(sticker.length, 4)
assert.equal(attr(home, 'data-icon'), 'home')
assert.deepEqual(strokeWidths(home), ['.32', '1.5'])
assert.deepEqual(strokeWidths(home3), ['0.48', '2.25'])
assert.deepEqual(strokeWidths(home2), ['.32', '1.5'])
assert.equal(attr(home3, 'width'), '20')
assert.match(home3, /<title>Home<\/title>/)
assert.match(home, /fill="#5bc6ff"/)
assert.match(home, /fill-opacity="\.22"/)
assert.equal(attr(check, 'data-icon'), 'mail-check')

console.log(`ok — ${svgs(html).length + live.length + sticker.length} icons server-rendered and checked`)
console.log(home3)
console.log(bell)
console.log(`house-bold ids: ${ids(house1)} / ${ids(house2)}; qr-code-linear ids: ${qrIds}`)
