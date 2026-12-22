import { ChangeDetectionStrategy, Component, ElementRef, Renderer2, ViewEncapsulation, inject, input } from '@angular/core'
import type { OnChanges } from '@angular/core'

/** One SVG element of an icon: tag, attributes (SVG names, kebab-case) and optional children. */
export type SolarIconNode = readonly [tag: string, attrs: Readonly<Record<string, string>>, children?: readonly SolarIconNode[]]

/**
 * An icon's data. Every icon export (`BellLinear`, `HomeBold`, Sticker's `Home`, …) is one of these plain objects;
 * `<solar-icon>` draws any of them.
 */
export interface SolarIconData {
  /** Icon name within its set, e.g. `'home-linear'` (Solar) or `'home'` (Pixelarticons, Sticker). */
  readonly name: string
  readonly nodes: readonly SolarIconNode[]
  /** The stroke width the artwork is drawn at, when not Solar's `1.5` (Sticker: `2`). */
  readonly baseStrokeWidth?: number
}

/** Solar's native stroke width (the default `baseStrokeWidth`). Sticker data carries `2`. */
export const DEFAULT_STROKE_WIDTH = 1.5
/** The native canvas of every shipped set: a 24×24 viewBox. */
export const DEFAULT_SIZE = 24

const URL_REF = /url\(#([^)]+)\)/g
let nextInstance = 0

const hasIds = (nodes: readonly SolarIconNode[]): boolean =>
  nodes.some(([, attrs, children]) => 'id' in attrs || (children ? hasIds(children) : false))

/**
 * Renders any icon (Solar, Pixelarticons or Sticker data) as an inline `<svg>` built with Renderer2 (no innerHTML), so it is safe
 * and works with SSR.
 *
 * ```html
 * <solar-icon [icon]="BellLinear" size="20" color="#ffb575" strokeWidth="2" title="Notifications" />
 * ```
 */
@Component({
  selector: 'solar-icon',
  standalone: true,
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { style: 'display: inline-flex' },
})
export class SolarIcon implements OnChanges {
  /** The icon to draw: any icon export, e.g. `BellLinear`. */
  readonly icon = input.required<SolarIconData>()
  /** Width and height. Numbers are pixels; strings pass through (`'1em'`, `'1.5rem'`). */
  readonly size = input<number | string>(DEFAULT_SIZE)
  /** Any CSS color. Default `'currentColor'`, so the icon follows the surrounding text color. */
  readonly color = input<string>('currentColor')
  /**
   * Stroke width in viewBox units for stroked styles. The default is the set's native width (Solar `1.5`,
   * Sticker `2`); every stroke in the icon scales by the same ratio. Ignored by filled styles.
   */
  readonly strokeWidth = input<number | string>()
  /** Accessible name rendered as `<title>` (also a tooltip). With a title or label the icon is `role="img"`; without, `aria-hidden`. */
  readonly title = input<string>()
  /** Accessible name as `aria-label` (no tooltip). */
  readonly label = input<string>()

  private readonly renderer = inject(Renderer2)
  private readonly host: HTMLElement = inject(ElementRef).nativeElement
  private svg: SVGSVGElement | null = null
  private idPrefix: string | null = null

  ngOnChanges(): void {
    const r = this.renderer
    const { name, nodes, baseStrokeWidth = DEFAULT_STROKE_WIDTH } = this.icon()

    if (!this.svg) {
      // Drop markup left by server rendering (hydration), then own the single <svg> child.
      for (const child of Array.from(this.host.childNodes)) r.removeChild(this.host, child)
      // A static `title="…"` would also land on the host as a native tooltip attribute; <title> replaces it.
      r.removeAttribute(this.host, 'title')
      this.svg = r.createElement('svg', 'svg') as SVGSVGElement
      r.setAttribute(this.svg, 'xmlns', 'http://www.w3.org/2000/svg')
      r.setAttribute(this.svg, 'viewBox', '0 0 24 24')
      r.setAttribute(this.svg, 'fill', 'none')
      r.setAttribute(this.svg, 'focusable', 'false')
      r.appendChild(this.host, this.svg)
    }
    const svg = this.svg

    const size = String(this.size())
    r.setAttribute(svg, 'width', size)
    r.setAttribute(svg, 'height', size)
    r.setAttribute(svg, 'color', this.color())
    r.setAttribute(svg, 'data-icon', name)

    const title = this.title()
    const label = this.label()
    if (title || label) {
      r.setAttribute(svg, 'role', 'img')
      r.removeAttribute(svg, 'aria-hidden')
    } else {
      r.setAttribute(svg, 'aria-hidden', 'true')
      r.removeAttribute(svg, 'role')
    }
    if (label) r.setAttribute(svg, 'aria-label', label)
    else r.removeAttribute(svg, 'aria-label')

    // Masks and clip paths need document-unique ids, or two copies of one icon would share (and break) them.
    if (this.idPrefix === null && hasIds(nodes)) this.idPrefix = `solar${++nextInstance}-`
    const parsed = Number.parseFloat(String(this.strokeWidth()))
    const stroke = Number.isFinite(parsed) && parsed !== baseStrokeWidth ? { width: parsed, base: baseStrokeWidth } : null

    for (const child of Array.from(svg.childNodes)) r.removeChild(svg, child)
    if (title) {
      const el = r.createElement('title', 'svg')
      r.appendChild(el, r.createText(title))
      r.appendChild(svg, el)
    }
    this.append(svg, nodes, stroke)
  }

  private append(parent: Element, nodes: readonly SolarIconNode[], stroke: { width: number; base: number } | null): void {
    const r = this.renderer
    const prefix = this.idPrefix
    for (const [tag, attrs, children] of nodes) {
      const el = r.createElement(tag, 'svg')
      for (const key of Object.keys(attrs)) {
        let value = attrs[key]
        if (stroke !== null && key === 'stroke-width') value = String((Number(value) * stroke.width) / stroke.base)
        else if (prefix !== null) {
          if (key === 'id') value = `${prefix}${value}`
          else if (key === 'href' && value.startsWith('#')) value = `#${prefix}${value.slice(1)}`
          else value = value.replace(URL_REF, (_, id: string) => `url(#${prefix}${id})`)
        }
        r.setAttribute(el, key, value)
      }
      if (children) this.append(el, children, stroke)
      r.appendChild(parent, el)
    }
  }
}
