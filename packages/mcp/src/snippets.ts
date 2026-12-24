// Ready-to-paste install and usage code per platform. Names and imports follow docs/platforms.md and the generators in
// scripts/targets/: keep them in step when a package's API changes.
import type { Icon, IconSet } from './data.js'

export const PLATFORMS = ['svg', 'react', 'react-native', 'vue', 'svelte', 'angular', 'astro', 'swift', 'flutter', 'android', 'html-sprite'] as const
export type Platform = (typeof PLATFORMS)[number]

export type RenderOptions = {
  /** Pixels (points / dp / logical pixels on native). Default 24. */
  size?: number
  /** Any CSS color; `#rrggbb` converts for Swift, Flutter and Android. Default currentColor. */
  color?: string
  /** Stroked styles only. Default: the set's own width. */
  strokeWidth?: number
  /** Accessible name. Without one the icon is decorative. */
  label?: string
}

export type Snippet = { platform: Platform; language: string; install: string; code: string; notes: string[] }

/** `bell-linear` → `BellLinear`; names starting with a digit get an `Icon` prefix (scripts/lib/icon-sets.mjs). */
export const pascal = (name: string) => {
  const id = name
    .split('-')
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join('')
  return /^[0-9]/.test(id) ? `Icon${id}` : id
}
export const camel = (name: string) => {
  const p = pascal(name)
  return p.charAt(0).toLowerCase() + p.slice(1)
}
export const snake = (name: string) => (/^[0-9]/.test(name) ? `icon_${name}` : name).replace(/-/g, '_')

const SWIFT = {
  solar: { module: 'SolarIcons', view: 'SolarIconView', image: 'solar' },
  pixelarticons: { module: 'Pixelarticons', view: 'PixelarticonView', image: 'pixelarticon' },
  'withicons-sticker': { module: 'StickerIcons', view: 'StickerIconView', image: 'stickerIcon' },
  vadivam: { module: 'VadivamIcons', view: 'VadivamIconView', image: 'vadivam' },
} as Record<string, { module: string; view: string; image: string }>

const FLUTTER = {
  solar: { library: 'icons_d2', cls: 'SolarIcons', widget: 'SolarIcon' },
  pixelarticons: { library: 'pixelarticons', cls: 'Pixelarticons', widget: 'Pixelarticon' },
  'withicons-sticker': { library: 'sticker', cls: 'StickerIcons', widget: 'StickerIcon' },
  vadivam: { library: 'vadivam', cls: 'VadivamIcons', widget: 'VadivamIcon' },
} as Record<string, { library: string; cls: string; widget: string }>

const npmPath = (pkg: string, set: IconSet, rest = '') => [`@icons-d2/${pkg}`, set.subpath, rest].filter(Boolean).join('/')

const isStroked = (icon: Icon) => icon.set.styles.find(s => s.id === icon.style)?.stroked ?? false

/** A stroke width worth writing out: stroked style, and different from the set's default. */
const customStroke = (icon: Icon, o: RenderOptions) =>
  o.strokeWidth !== undefined && isStroked(icon) && o.strokeWidth !== icon.set.defaultStrokeWidth ? o.strokeWidth : undefined

const customSize = (o: RenderOptions) => (o.size !== undefined && o.size !== 24 ? o.size : undefined)

/** The color unless the icon keeps its own palette. */
const tint = (icon: Icon, o: RenderOptions) => (icon.set.multicolor ? undefined : o.color)

/** `#9875ff` / `#98f` → [r, g, b] in 0–255, or undefined for other color syntaxes. */
export function hexRgb(color: string): [number, number, number] | undefined {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color.trim())
  if (!m) return undefined
  const hex = m[1].length === 3 ? [...m[1]].map(c => c + c).join('') : m[1]
  return [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number]
}

const round3 = (n: number) => Math.round(n * 1000) / 1000
const humanLabel = (icon: Icon) => icon.base.replace(/-/g, ' ').replace(/^./, c => c.toUpperCase())

/** Standalone SVG document. Stroke widths scale by strokeWidth / default, as the component packages do. */
export function svgMarkup(icon: Icon, o: RenderOptions = {}): string {
  const size = o.size ?? 24
  let body = icon.body
  const sw = customStroke(icon, o)
  if (sw !== undefined) {
    const ratio = sw / icon.set.defaultStrokeWidth
    body = body.replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${round3(Number(w) * ratio)}"`)
  }
  const color = tint(icon, o)
  const a11y = o.label ? ` role="img" aria-label="${escapeAttr(o.label)}"` : ' aria-hidden="true"'
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24"${color ? ` color="${escapeAttr(color)}"` : ''}${a11y}>${body}</svg>`
}

const escapeAttr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
/** A JSX, Svelte or Astro attribute value. Quoted values have no backslash escapes, so special characters need an expression. */
const jsxValue = (s: string) => (/["\\&{}\r\n]/.test(s) ? `{${JSON.stringify(s)}}` : `"${s}"`)
/** Escapes the characters that would end or change the template literal around an Angular template. */
const angularValue = (s: string) => escapeAttr(s).replace(/\\/g, '&#92;').replace(/`/g, '&#96;').replace(/\$/g, '&#36;')
/** An Angular attribute. Angular interpolates `{{` even when written as entities, so that text is bound as a string instead. */
const angularAttr = (name: string, s: string) =>
  s.includes('{{') ? `[${name}]="${angularValue(quoted(s).replace(/\{/g, '\\u007b'))}"` : `${name}="${angularValue(s)}"`
/** A single-quoted string literal, for Dart and Angular expressions. */
const quoted = (s: string) => `'${s.replace(/[\\']/g, '\\$&').replace(/\n/g, '\\n').replace(/\r/g, '\\r')}'`
/** Kotlin and Dart read `$name` in a string as interpolation. */
const kotlinString = (s: string) => JSON.stringify(s).replace(/\$/g, '\\$')
const dartString = (s: string) => quoted(s).replace(/\$/g, '\\$')

export function snippet(icon: Icon, platform: Platform, o: RenderOptions = {}): Snippet {
  const { set } = icon
  const Name = pascal(icon.name)
  const size = customSize(o)
  const color = tint(icon, o)
  const sw = customStroke(icon, o)
  const notes: string[] = []
  if (set.multicolor && o.color) notes.push(`${set.label} icons keep their own colors, so the color was left out.`)
  if (o.strokeWidth !== undefined && !isStroked(icon)) notes.push(`The ${icon.style} style is filled, so strokeWidth does nothing.`)

  // JSX-style props shared by React, React Native and Svelte.
  const jsxProps = [
    size !== undefined && `size={${size}}`,
    color && `color=${jsxValue(color)}`,
    sw !== undefined && `strokeWidth={${sw}}`,
    o.label && `title=${jsxValue(o.label)}`,
  ].filter(Boolean)
  const jsxTag = `<${[Name, ...jsxProps].join(' ')} />`

  switch (platform) {
    case 'svg':
      return { platform, language: 'svg', install: 'npm i @icons-d2/svg', code: svgMarkup(icon, o), notes: [...notes, `File: ${npmPath('svg', set, `svg/${icon.name}.svg`)}`] }

    case 'react':
      return {
        platform,
        language: 'tsx',
        install: 'npm i @icons-d2/react',
        code: `import { ${Name} } from '${npmPath('react', set)}'\n\nexport function Example() {\n  return ${jsxTag}\n}`,
        notes: [...notes, `Deep import: import ${Name} from '${npmPath('react', set, `icons/${icon.name}`)}'`],
      }

    case 'react-native':
      return {
        platform,
        language: 'tsx',
        install: 'npm i @icons-d2/react-native react-native-svg',
        code: `import ${Name} from '${npmPath('react-native', set, `icons/${icon.name}`)}'\n\nexport function Example() {\n  return ${jsxTag}\n}`,
        notes: [...notes, "Import from /icons/<name>: Metro doesn't tree-shake the barrel."],
      }

    case 'vue': {
      const attrs = [
        size !== undefined && `:size="${size}"`,
        color && `color="${escapeAttr(color)}"`,
        sw !== undefined && `:stroke-width="${sw}"`,
        o.label && `title="${escapeAttr(o.label)}"`,
      ].filter(Boolean)
      return {
        platform,
        language: 'vue',
        install: 'npm i @icons-d2/vue',
        code: `<script setup lang="ts">\nimport { ${Name} } from '${npmPath('vue', set)}'\n</script>\n\n<template>\n  <${[Name, ...attrs].join(' ')} />\n</template>`,
        notes,
      }
    }

    case 'svelte':
      return {
        platform,
        language: 'svelte',
        install: 'npm i @icons-d2/svelte',
        code: `<script lang="ts">\n  import { ${Name} } from '${npmPath('svelte', set)}'\n</script>\n\n${jsxTag}`,
        notes,
      }

    case 'angular': {
      const attrs = [
        `[icon]="${Name}"`,
        size !== undefined && `[size]="${size}"`,
        color && angularAttr('color', color),
        sw !== undefined && `[strokeWidth]="${sw}"`,
        o.label && angularAttr('title', o.label),
      ].filter(Boolean)
      return {
        platform,
        language: 'ts',
        install: 'npm i @icons-d2/angular',
        code:
          `import { Component } from '@angular/core'\nimport { SolarIcon, ${Name} } from '${npmPath('angular', set)}'\n\n` +
          `@Component({\n  selector: 'app-example',\n  imports: [SolarIcon],\n  template: \`<solar-icon ${attrs.join(' ')} />\`,\n})\n` +
          `export class Example {\n  protected readonly ${Name} = ${Name}\n}`,
        notes: [...notes, 'Every set re-exports the one <solar-icon> component.'],
      }
    }

    case 'astro': {
      const attrs = [
        size !== undefined && `width={${size}} height={${size}}`,
        color && `color=${jsxValue(color)}`,
        o.label ? `role="img" aria-label=${jsxValue(o.label)}` : 'aria-hidden="true"',
      ].filter(Boolean)
      if (o.strokeWidth !== undefined && isStroked(icon)) notes.push(`Astro inlines the SVG file, so the stroke stays at ${set.defaultStrokeWidth}.`)
      return {
        platform,
        language: 'astro',
        install: 'npm i @icons-d2/svg',
        code: `---\nimport ${Name} from '${npmPath('svg', set, `svg/${icon.name}.svg`)}'\n---\n\n<${[Name, ...attrs].join(' ')} />`,
        notes: [...notes, 'Astro 5.7+ imports .svg files as components.'],
      }
    }

    case 'swift': {
      const s = SWIFT[set.id]
      const rgb = color ? hexRgb(color) : undefined
      if (color && !rgb) notes.push('Swift needs a hex color to convert; the color was left out.')
      const args = [
        `.${camel(icon.name)}`,
        size !== undefined && `size: ${size}`,
        rgb && `color: Color(red: ${round3(rgb[0] / 255)}, green: ${round3(rgb[1] / 255)}, blue: ${round3(rgb[2] / 255)})`,
        sw !== undefined && `strokeWidth: ${sw}`,
        `label: ${JSON.stringify(o.label ?? humanLabel(icon))}`,
      ].filter(Boolean)
      return {
        platform,
        language: 'swift',
        install: `// Package.swift\n.package(url: "https://github.com/godwin159/icons-d2", from: "0.1.0")\n// target dependency\n.product(name: "${s.module}", package: "icons-d2")`,
        code: `import SwiftUI\nimport ${s.module}\n\nstruct ExampleView: View {\n    var body: some View {\n        ${s.view}(${args.join(', ')})\n    }\n}`,
        notes: [...notes, `Image: Image(${s.image}: .${camel(icon.name)}). Pass label: nil for a decorative icon.`],
      }
    }

    case 'flutter': {
      const f = FLUTTER[set.id]
      const rgb = color ? hexRgb(color) : undefined
      if (color && !rgb) notes.push('Flutter needs a hex color to convert; the color was left out.')
      const member = icon.dart ?? camel(icon.name)
      const args = [
        `${f.cls}.${member}`,
        size !== undefined && `size: ${size}`,
        rgb && `color: Color(0xFF${rgb.map(c => c.toString(16).padStart(2, '0')).join('').toUpperCase()})`,
        sw !== undefined && `strokeWidth: ${sw}`,
        `semanticLabel: ${dartString(o.label ?? humanLabel(icon))}`,
      ].filter(Boolean)
      return {
        platform,
        language: 'dart',
        install: `# pubspec.yaml\ndependencies:\n  icons_d2:\n    git:\n      url: https://github.com/godwin159/icons-d2\n      path: packages/flutter`,
        code:
          `import 'package:flutter/material.dart';\nimport 'package:icons_d2/${f.library}.dart';\n\n` +
          `class Example extends StatelessWidget {\n  const Example({super.key});\n\n  @override\n  Widget build(BuildContext context) {\n    return ${f.widget}(${args.join(', ')});\n  }\n}`,
        notes,
      }
    }

    case 'android': {
      const rgb = color ? hexRgb(color) : undefined
      if (color && !rgb) notes.push('Compose needs a hex color to convert; the color was left out.')
      if (o.strokeWidth !== undefined && isStroked(icon)) notes.push(`Vector drawables keep the ${set.defaultStrokeWidth} stroke; it can't change at runtime.`)
      const tintLine = set.multicolor
        ? 'tint = Color.Unspecified,'
        : rgb
          ? `tint = Color(0xFF${rgb.map(c => c.toString(16).padStart(2, '0')).join('').toUpperCase()}),`
          : undefined
      const label = o.label ?? humanLabel(icon)
      const lines = [
        `painter = painterResource(IconsR.drawable.${set.prefix}_${snake(icon.name)}),`,
        `contentDescription = ${kotlinString(label)},`,
        `modifier = Modifier.size(${o.size ?? 24}.dp),`,
        tintLine,
      ].filter(Boolean)
      return {
        platform,
        language: 'kotlin',
        install: `// settings.gradle.kts: repositories { maven("https://jitpack.io") }\n// app/build.gradle.kts\nimplementation("com.github.godwin159:icons-d2:0.1.0")`,
        code:
          `import androidx.compose.foundation.layout.size\nimport androidx.compose.material3.Icon\nimport androidx.compose.runtime.Composable\nimport androidx.compose.ui.Modifier\nimport androidx.compose.ui.graphics.Color\nimport androidx.compose.ui.res.painterResource\nimport androidx.compose.ui.unit.dp\nimport com.iconsd2.solar.R as IconsR\n\n` +
          `@Composable\nfun Example() {\n    Icon(\n${lines.map(l => `        ${l}`).join('\n')}\n    )\n}`,
        notes: [...notes, 'Pass contentDescription = null for a decorative icon.'],
      }
    }

    case 'html-sprite': {
      const sprite = npmPath('svg', set, `sprite/${icon.style}.svg`)
      const px = o.size ?? 24
      const style = color ? ` style="color: ${escapeAttr(color)}"` : ''
      const a11y = o.label ? ` role="img" aria-label="${escapeAttr(o.label)}"` : ' aria-hidden="true"'
      if (o.strokeWidth !== undefined && isStroked(icon)) notes.push(`Sprites keep the ${set.defaultStrokeWidth} stroke.`)
      return {
        platform,
        language: 'html',
        install: 'npm i @icons-d2/svg',
        code: `<!-- Copy ${sprite} to /icons/${set.subpath ? `${set.subpath}-` : ''}${icon.style}.svg -->\n<svg width="${px}" height="${px}"${style}${a11y}>\n  <use href="/icons/${set.subpath ? `${set.subpath}-` : ''}${icon.style}.svg#${icon.base}" />\n</svg>`,
        notes,
      }
    }
  }
}

/** The credit line a project must keep when it ships this set (required for Solar, CC BY 4.0). */
export function credit(set: IconSet): string {
  const l = set.license
  const base = `${set.label} icons by ${l.author} (${l.authorUrl}), ${l.title} (${l.url})`
  return set.modified ? `${base}. Modified by icons-d2.` : `${base}.`
}
