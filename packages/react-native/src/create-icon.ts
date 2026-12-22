import { createElement, forwardRef, useId } from 'react'
import type { ComponentType, ForwardRefExoticComponent, ReactElement, RefAttributes } from 'react'
import type { ColorValue } from 'react-native'
import { Circle, ClipPath, Defs, Ellipse, G, Mask, Path, Rect, Svg, Use } from 'react-native-svg'
import type { SvgProps } from 'react-native-svg'

/** One SVG element of an icon: SVG tag name, react-native-svg props and optional children. */
export type IconNode = readonly [tag: string, attrs: Readonly<Record<string, string | number>>, children?: readonly IconNode[]]

export interface IconProps extends Omit<SvgProps, 'color' | 'title' | 'width' | 'height' | 'strokeWidth' | 'viewBox'> {
  /** Width and height. Numbers are density-independent pixels; strings pass through (`"100%"`). Default `24`. */
  size?: number | string
  /** Any React Native color. Default `"currentColor"`, which resolves to the inherited `color` of react-native-svg. */
  color?: ColorValue
  /**
   * Stroke width in viewBox units for stroked styles. The default is the set's native width (Solar `1.5`,
   * Sticker `2`); every stroke in the icon scales by the same ratio. Ignored by filled styles.
   */
  strokeWidth?: number | string
  /** Accessible name. With a title (or `accessibilityLabel`) the icon is exposed as an image; without one it is hidden from assistive tech. */
  title?: string
}

export type IconComponent = ForwardRefExoticComponent<IconProps & RefAttributes<Svg>> & {
  /** Icon name within its set, e.g. `"home-linear"` (Solar) or `"home"` (Pixelarticons, Sticker). */
  readonly iconName: string
}

/** Solar's native stroke width (the default for `createIcon`). Sticker icons pass `2`. */
export const DEFAULT_STROKE_WIDTH = 1.5
/** The native canvas of every shipped set: a 24×24 viewBox. */
export const DEFAULT_SIZE = 24

// Every tag that occurs in the shipped sets (Solar, Pixelarticons, Sticker), mapped to its react-native-svg component.
const ELEMENTS: Record<string, ComponentType<any>> = {
  circle: Circle,
  clipPath: ClipPath,
  defs: Defs,
  ellipse: Ellipse,
  g: G,
  mask: Mask,
  path: Path,
  rect: Rect,
  use: Use,
}

const URL_REF = /url\(#([^)]+)\)/g

type RenderContext = { strokeScale: number | null; idPrefix: string | null }

function renderAttrs(attrs: Readonly<Record<string, string | number>>, ctx: RenderContext): Record<string, string | number> {
  if (ctx.strokeScale === null && ctx.idPrefix === null) return attrs
  const out: Record<string, string | number> = { ...attrs }
  if (ctx.strokeScale !== null && out.strokeWidth !== undefined) out.strokeWidth = Number(out.strokeWidth) * ctx.strokeScale
  if (ctx.idPrefix !== null) {
    const prefix = ctx.idPrefix
    for (const key of Object.keys(out)) {
      const value = out[key]
      if (typeof value !== 'string') continue
      if (key === 'id') out.id = `${prefix}${value}`
      else if (key === 'href' && value.startsWith('#')) out.href = `#${prefix}${value.slice(1)}`
      else out[key] = value.replace(URL_REF, (_, id: string) => `url(#${prefix}${id})`)
    }
  }
  return out
}

function renderNodes(nodes: readonly IconNode[], ctx: RenderContext): ReactElement[] {
  return nodes.map(([tag, attrs, children], i) => {
    const element = ELEMENTS[tag]
    if (!element) throw new Error(`Unsupported SVG element <${tag}>`)
    return createElement(element, { key: i, ...renderAttrs(attrs, ctx) }, children ? renderNodes(children, ctx) : undefined)
  })
}

const hasIds = (nodes: readonly IconNode[]): boolean => nodes.some(([, attrs, children]) => 'id' in attrs || (children ? hasIds(children) : false))

/**
 * Builds a react-native-svg component from an icon's node tree. Every generated icon module calls this once.
 * `baseStrokeWidth` is the width the artwork is drawn at; a `strokeWidth` prop scales strokes relative to it.
 */
export function createIcon(
  displayName: string,
  iconName: string,
  nodes: readonly IconNode[],
  baseStrokeWidth: number = DEFAULT_STROKE_WIDTH,
): IconComponent {
  const needsIds = hasIds(nodes)

  const Icon = forwardRef<Svg, IconProps>(function Icon(
    { size = DEFAULT_SIZE, color = 'currentColor', strokeWidth, title, children, ...rest },
    ref,
  ) {
    // Masks and clip paths get per-instance ids; react-native-web renders into one DOM where ids must be unique.
    const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
    const parsed = strokeWidth === undefined ? Number.NaN : Number.parseFloat(String(strokeWidth))
    const ctx: RenderContext = {
      strokeScale: Number.isFinite(parsed) && parsed !== baseStrokeWidth ? parsed / baseStrokeWidth : null,
      idPrefix: needsIds ? `${uid}-` : null,
    }
    const labelled = Boolean(title) || rest.accessibilityLabel !== undefined || rest['aria-label'] !== undefined

    return createElement(
      Svg,
      {
        ref,
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        color,
        ...(labelled
          ? { accessible: true, accessibilityRole: 'image' as const, ...(title ? { accessibilityLabel: title } : null) }
          : { accessible: false, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' as const }),
        ...rest,
      },
      ...renderNodes(nodes, ctx),
      children,
    )
  }) as IconComponent

  Icon.displayName = displayName
  ;(Icon as { iconName: string }).iconName = iconName
  return Icon
}
