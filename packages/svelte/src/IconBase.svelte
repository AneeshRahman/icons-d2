<!-- The <svg> wrapper every generated icon renders through: size, color, stroke scaling and accessibility. -->
<script>
  /** @import { IconBaseProps } from './icon.js' */
  import { DEFAULT_SIZE, DEFAULT_STROKE_WIDTH } from './icon.js'

  /** @type {IconBaseProps} */
  let {
    iconName,
    body,
    baseStrokeWidth = DEFAULT_STROKE_WIDTH,
    size = DEFAULT_SIZE,
    color = 'currentColor',
    strokeWidth,
    title,
    children,
    ...rest
  } = $props()

  const scale = $derived.by(() => {
    const parsed = strokeWidth === undefined ? Number.NaN : Number.parseFloat(String(strokeWidth))
    return Number.isFinite(parsed) && parsed !== baseStrokeWidth ? parsed / baseStrokeWidth : 1
  })
  const labelled = $derived(Boolean(title) || rest['aria-label'] != null || rest['aria-labelledby'] != null)

  /** @param {number} width */
  const sw = width => width * scale
</script>

<svg
  xmlns="http://www.w3.org/2000/svg"
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill="none"
  {color}
  focusable="false"
  data-icon={iconName}
  role={labelled ? 'img' : undefined}
  aria-hidden={labelled ? undefined : 'true'}
  {...rest}
>
  {#if title}<title>{title}</title>{/if}
  {@render body({ sw })}
  {@render children?.()}
</svg>
