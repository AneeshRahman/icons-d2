import type { Component, Snippet } from 'svelte'
import type { SVGAttributes } from 'svelte/elements'

/** Solar's native stroke width (IconBase's default `baseStrokeWidth`). Sticker icons pass `2`. */
export const DEFAULT_STROKE_WIDTH = 1.5
/** The native canvas of every shipped set: a 24×24 viewBox. */
export const DEFAULT_SIZE = 24

export interface IconProps extends Omit<SVGAttributes<SVGSVGElement>, 'color' | 'children'> {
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
  /** Extra SVG content rendered after the icon's own shapes. */
  children?: Snippet
}

/** Helpers IconBase hands to an icon's `body` snippet. */
export interface IconBodyContext {
  /** Scales one of the icon's native stroke widths by `strokeWidth / baseStrokeWidth`. */
  sw: (width: number) => number
}

export interface IconBaseProps extends IconProps {
  /** Icon name within its set, written to `data-icon`. */
  iconName: string
  /** The stroke width the artwork is drawn at; `strokeWidth` scales relative to it. Default `1.5` (Solar). */
  baseStrokeWidth?: number
  /** The icon's SVG shapes. */
  body: Snippet<[IconBodyContext]>
}

/** The type of every generated icon component. */
export type IconComponent = Component<IconProps, {}, ''>
