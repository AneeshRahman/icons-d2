import { createElement, forwardRef, useId } from 'react'
import type { ForwardRefExoticComponent, ReactElement, RefAttributes, SVGProps } from 'react'

/** One SVG element of an icon: tag, attributes (already camelCased for React) and optional children. */
export type IconNode = readonly [tag: string, attrs: Readonly<Record<string, string>>, children?: readonly IconNode[]]

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'ref' | 'color'> {
  /** Width and height. Numbers are pixels; strings pass through (`"1em"`, `"1.5rem"`). Default `24`. */
  size?: number | string
  /** Any CSS color. Default `"currentColor"`, so the icon follows the surrounding text color. */
  color?: string
  /**
   * Stroke width in viewBox units for stroked styles. The default is the set's native width (Solar `1.5`,
   * Sticker `2`); every stroke in the icon scales by the same ratio. Ignored by filled styles.
   */
  strokeWidth?: number | string
  /** Accessible name. With a title (or `aria-label`) the icon is announced as `role="img"`; without one it is hidden from assistive tech. */
  title?: string
}

export type IconComponent = ForwardRefExoticComponent<IconProps & RefAttributes<SVGSVGElement>> & {
  /** Solar icon name, e.g. `"home-linear"`. */
  readonly iconName: string
}

/** Solar's native stroke width (the default for `createIcon`). Sticker icons pass `2`. */
export const DEFAULT_STROKE_WIDTH = 1.5
/** Solar's native canvas: a 24×24 viewBox. */
export const DEFAULT_SIZE = 24

const URL_REF = /url\(#([^)]+)\)/g

type RenderContext = { strokeScale: number | null; idPrefix: string | null }

function renderAttrs(attrs: Readonly<Record<string, string>>, ctx: RenderContext): Record<string, string> {
  if (ctx.strokeScale === null && ctx.idPrefix === null) return attrs
  const out: Record<string, string> = { ...attrs }
  if (ctx.strokeScale !== null && out.strokeWidth !== undefined) {
    out.strokeWidth = String(Number(out.strokeWidth) * ctx.strokeScale)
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

function renderNodes(nodes: readonly IconNode[], ctx: RenderContext): ReactElement[] {
  return nodes.map(([tag, attrs, children], i) =>
    createElement(tag, { key: i, ...renderAttrs(attrs, ctx) }, children ? renderNodes(children, ctx) : undefined),
  )
}

const hasIds = (nodes: readonly IconNode[]): boolean => nodes.some(([, attrs, children]) => 'id' in attrs || (children ? hasIds(children) : false))

/**
 * Builds a React component from an icon's node tree. Every generated icon module calls this once.
 * `baseStrokeWidth` is the width the artwork is drawn at; a `strokeWidth` prop scales strokes relative to it.
 */
export function createIcon(
  displayName: string,
  iconName: string,
  nodes: readonly IconNode[],
  baseStrokeWidth: number = DEFAULT_STROKE_WIDTH,
): IconComponent {
  const needsIds = hasIds(nodes)

  const Icon = forwardRef<SVGSVGElement, IconProps>(function Icon(
    { size = DEFAULT_SIZE, color = 'currentColor', strokeWidth, title, children, ...rest },
    ref,
  ) {
    // Masks and clip paths need document-unique ids, or two copies of one icon would share (and break) them.
    const uid = useId().replace(/:/g, '')
    const parsed = strokeWidth === undefined ? Number.NaN : Number.parseFloat(String(strokeWidth))
    const ctx: RenderContext = {
      strokeScale: Number.isFinite(parsed) && parsed !== baseStrokeWidth ? parsed / baseStrokeWidth : null,
      idPrefix: needsIds ? `${uid}-` : null,
    }
    const labelled = Boolean(title) || rest['aria-label'] !== undefined || rest['aria-labelledby'] !== undefined

    return createElement(
      'svg',
      {
        ref,
        xmlns: 'http://www.w3.org/2000/svg',
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        color,
        focusable: 'false',
        'data-icon': iconName,
        ...(labelled ? { role: 'img' } : { 'aria-hidden': true }),
        ...rest,
      },
      title ? createElement('title', null, title) : null,
      ...renderNodes(nodes, ctx),
      children,
    )
  }) as IconComponent

  Icon.displayName = displayName
  ;(Icon as { iconName: string }).iconName = iconName
  return Icon
}
