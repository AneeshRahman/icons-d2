import { defineComponent, h, useId } from 'vue'
import type { ExtractPublicPropTypes, PropType, VNode } from 'vue'

/** One SVG element of an icon: tag, SVG attributes (kebab-case, as in the source SVG) and optional children. */
export type IconNode = readonly [tag: string, attrs: Readonly<Record<string, string>>, children?: readonly IconNode[]]

/** Solar's native stroke width (the default for `createIcon`). Sticker icons pass `2`. */
export const DEFAULT_STROKE_WIDTH = 1.5
/** The native canvas of every shipped set: a 24×24 viewBox. */
export const DEFAULT_SIZE = 24

export const iconProps = {
  /** Width and height. Numbers are pixels; strings pass through (`"1em"`, `"1.5rem"`). Default `24`. */
  size: { type: [Number, String] as PropType<number | string>, default: DEFAULT_SIZE },
  /** Any CSS color. Default `"currentColor"`, so the icon follows the surrounding text color. */
  color: { type: String, default: 'currentColor' },
  /**
   * Stroke width in viewBox units for stroked styles. The default is the set's native width (Solar `1.5`,
   * Sticker `2`); every stroke in the icon scales by the same ratio. Ignored by filled styles.
   */
  strokeWidth: { type: [Number, String] as PropType<number | string>, default: undefined },
  /** Accessible name. With a title (or `aria-label`) the icon is announced as `role="img"`; without one it is hidden from assistive tech. */
  title: { type: String, default: undefined },
} as const

/** Props accepted by every icon. Other attributes (class, style, aria-*, listeners) fall through to the `<svg>`. */
export type IconProps = ExtractPublicPropTypes<typeof iconProps>

const URL_REF = /url\(#([^)]+)\)/g

type RenderContext = { strokeScale: number | null; idPrefix: string | null }

function renderAttrs(attrs: Readonly<Record<string, string>>, ctx: RenderContext): Record<string, string> {
  if (ctx.strokeScale === null && ctx.idPrefix === null) return attrs
  const out: Record<string, string> = { ...attrs }
  if (ctx.strokeScale !== null && out['stroke-width'] !== undefined) {
    out['stroke-width'] = String(Number(out['stroke-width']) * ctx.strokeScale)
  }
  if (ctx.idPrefix !== null) {
    const prefix = ctx.idPrefix
    for (const key of Object.keys(out)) {
      if (key === 'id') out.id = `${prefix}${out.id}`
      else if (key === 'href' && out.href.startsWith('#')) out.href = `#${prefix}${out.href.slice(1)}`
      else out[key] = out[key].replace(URL_REF, (_, id: string) => `url(#${prefix}${id})`)
    }
  }
  return out
}

function renderNodes(nodes: readonly IconNode[], ctx: RenderContext): VNode[] {
  return nodes.map(([tag, attrs, children]) => h(tag, renderAttrs(attrs, ctx), children ? renderNodes(children, ctx) : undefined))
}

const hasIds = (nodes: readonly IconNode[]): boolean => nodes.some(([, attrs, children]) => 'id' in attrs || (children ? hasIds(children) : false))

function defineIcon(displayName: string, iconName: string, nodes: readonly IconNode[], baseStrokeWidth: number) {
  const needsIds = hasIds(nodes)
  return defineComponent({
    name: displayName,
    props: iconProps,
    setup(props, { attrs, slots }) {
      // Masks and clip paths need document-unique ids, or two copies of one icon would share (and break) them.
      // oxlint-disable-next-line react-hooks/rules-of-hooks -- Vue's useId, called once per instance in setup()
      const idPrefix = needsIds ? `${useId().replace(/[^a-zA-Z0-9_-]/g, '')}-` : null
      return () => {
        const parsed = props.strokeWidth === undefined ? Number.NaN : Number.parseFloat(String(props.strokeWidth))
        const ctx: RenderContext = {
          strokeScale: Number.isFinite(parsed) && parsed !== baseStrokeWidth ? parsed / baseStrokeWidth : null,
          idPrefix,
        }
        const labelled = Boolean(props.title) || attrs['aria-label'] !== undefined || attrs['aria-labelledby'] !== undefined
        // Attributes not declared as props fall through and override these defaults.
        return h(
          'svg',
          {
            xmlns: 'http://www.w3.org/2000/svg',
            width: props.size,
            height: props.size,
            viewBox: '0 0 24 24',
            fill: 'none',
            color: props.color,
            focusable: 'false',
            'data-icon': iconName,
            ...(labelled ? { role: 'img' } : { 'aria-hidden': 'true' }),
          },
          [...(props.title ? [h('title', props.title)] : []), ...renderNodes(nodes, ctx), slots.default?.()],
        )
      }
    },
  })
}

export type IconComponent = ReturnType<typeof defineIcon> & {
  /** Icon name within its set, e.g. `"home-linear"` (Solar) or `"home"` (Pixelarticons, Sticker). */
  readonly iconName: string
}

/**
 * Builds a Vue component from an icon's node tree. Every generated icon module calls this once.
 * `baseStrokeWidth` is the width the artwork is drawn at; a `strokeWidth` prop scales strokes relative to it.
 */
export function createIcon(
  displayName: string,
  iconName: string,
  nodes: readonly IconNode[],
  baseStrokeWidth: number = DEFAULT_STROKE_WIDTH,
): IconComponent {
  return Object.assign(defineIcon(displayName, iconName, nodes, baseStrokeWidth), { iconName })
}
