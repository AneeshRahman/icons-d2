# Platforms

The same icons and names on every platform.

| Platform | Package | Language | Stroke width |
| --- | --- | --- | --- |
| React | `@icons-d2/react` | TSX | Runtime prop |
| React Native | `@icons-d2/react-native` | TSX | Runtime prop |
| Vue | `@icons-d2/vue` | SFC | Runtime prop |
| Svelte | `@icons-d2/svelte` | Svelte 5 | Runtime prop |
| Astro | `@icons-d2/svg` | Astro | Fixed (1.5) |
| Angular | `@icons-d2/angular` | TS | Runtime prop |
| SwiftUI | `SolarIcons` (Swift package) | Swift | Runtime prop |
| Flutter | `icons_d2` (pub) | Dart | Runtime prop |
| Android | `com.github.godwin159:icons-d2` | Compose | Fixed (1.5) |
| HTML / SVG | `@icons-d2/svg` | HTML | Fixed (1.5) |
| WordPress | Custom HTML block | Block | Fixed in the markup |

> **Names are placeholders.** Package names under `@icons-d2`, the Swift product, the pub package and the Gradle
> coordinates may change.

Each example below renders the Solar `bell-linear` icon in `#9875ff`.

- [React](#react)
- [React Native](#react-native)
- [Vue](#vue)
- [Svelte](#svelte)
- [Astro](#astro)
- [Angular](#angular)
- [SwiftUI](#swiftui)
- [Flutter](#flutter)
- [Android](#android)
- [HTML / SVG](#html--svg)
- [WordPress](#wordpress)

## React

### Install

```bash
npm i @icons-d2/react
```

### Use

```tsx
// Example.tsx
import { BellLinear } from '@icons-d2/react'

export function Example() {
  return <BellLinear color="#9875ff" />
}
```

Icon identifiers on React look like `BellLinear`. Stroke width can change at runtime.

### API

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `size` | `number \| string` | `24` | Width and height. Numbers are pixels. |
| `color` | `string` | `currentColor` | Any color. The default follows the surrounding text color. Multicolor Sticker icons ignore it. |
| `strokeWidth` | `number \| string` | `1.5` | Stroked styles only (Solar 1.5 and Sticker 2 by default; Pixelarticons have none). Every stroke scales by the same ratio. |
| `title` | `string` | — | Accessible name. Adds `role="img"`; without it the icon is `aria-hidden`. |
| `ref` | `Ref<SVGSVGElement>` | — | Forwarded to the `<svg>`. Other props go to the `<svg>` too. |

## React Native

### Install

```bash
npm i @icons-d2/react-native react-native-svg
# Expo: npx expo install react-native-svg
```

### Use

```tsx
// Example.tsx
import BellLinear from '@icons-d2/react-native/icons/bell-linear'

export function Example() {
  return <BellLinear color="#9875ff" />
}
```

Icon identifiers on React Native look like `BellLinear`. Stroke width can change at runtime.

### API

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `size` | `number \| string` | `24` | Width and height. Numbers are pixels. |
| `color` | `string` | `currentColor` | Any color. The default follows the surrounding text color. Multicolor Sticker icons ignore it. |
| `strokeWidth` | `number \| string` | `1.5` | Stroked styles only (Solar 1.5 and Sticker 2 by default; Pixelarticons have none). Every stroke scales by the same ratio. |
| `title` | `string` | — | Sets `accessibilityLabel` and role image. Without it the icon is hidden from screen readers. |

Other props go to react-native-svg's `<Svg>`. Import from `/icons/<name>`: Metro doesn't tree-shake the barrel.

## Vue

### Install

```bash
npm i @icons-d2/vue
```

### Use

```vue
<!-- Example.vue -->
<script setup lang="ts">
import { BellLinear } from '@icons-d2/vue'
</script>

<template>
  <BellLinear color="#9875ff" />
</template>
```

Icon identifiers on Vue look like `BellLinear`. Stroke width can change at runtime.

### API

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `size` | `number \| string` | `24` | Width and height. Numbers are pixels. |
| `color` | `string` | `currentColor` | Any color. The default follows the surrounding text color. Multicolor Sticker icons ignore it. |
| `stroke-width` | `number \| string` | `1.5` | Stroked styles only (Solar 1.5 and Sticker 2 by default; Pixelarticons have none). Every stroke scales by the same ratio. |
| `title` | `string` | — | Accessible name. Adds `role="img"`; without it the icon is `aria-hidden`. |

Vue 3.5+. Attributes and listeners fall through to the `<svg>`; the default slot adds SVG content.

## Svelte

### Install

```bash
npm i @icons-d2/svelte
```

### Use

```svelte
<!-- Example.svelte -->
<script lang="ts">
  import { BellLinear } from '@icons-d2/svelte'
</script>

<BellLinear color="#9875ff" />
```

Icon identifiers on Svelte look like `BellLinear`. Stroke width can change at runtime.

### API

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `size` | `number \| string` | `24` | Width and height. Numbers are pixels. |
| `color` | `string` | `currentColor` | Any color. The default follows the surrounding text color. Multicolor Sticker icons ignore it. |
| `strokeWidth` | `number \| string` | `1.5` | Stroked styles only (Solar 1.5 and Sticker 2 by default; Pixelarticons have none). Every stroke scales by the same ratio. |
| `title` | `string` | — | Accessible name. Adds `role="img"`; without it the icon is `aria-hidden`. |

Svelte 5.20+. Other attributes are spread onto the `<svg>`. Deep imports (`/icons/<name>`) keep dev builds fast.

## Astro

Astro 5.7+ imports `.svg` files as components, so Astro uses the plain SVG package. There is no separate Astro build.

### Install

```bash
npm i @icons-d2/svg
```

### Use

```astro
---
// Example.astro
import BellLinear from '@icons-d2/svg/svg/bell-linear.svg'
---

<BellLinear color="#9875ff" />
```

Icon identifiers on Astro look like `BellLinear`. Icons ship as fixed vectors at Solar's 1.5 stroke.

### API

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `width` / `height` | `number \| string` | `24` | Override the size written in the file. |
| `color` | `string` | `currentColor` | Sets the color the icon's `currentColor` resolves to. Multicolor Sticker icons ignore it. |
| `…attributes` | `SVGAttributes` | — | Any other attribute (`class`, `style`, `aria-label`, `role`) goes onto the inlined `<svg>`. |

Astro 5.7+. Each import is inlined as an `<svg>` at build time and ships no JavaScript. Stroke width is fixed in the
file.

## Angular

### Install

```bash
npm i @icons-d2/angular
```

### Use

Every set's entry point re-exports the one `<solar-icon>` component, so a single import line covers it.

```ts
// example.component.ts
import { Component } from '@angular/core'
import { SolarIcon, BellLinear } from '@icons-d2/angular'

@Component({
  selector: 'app-example',
  imports: [SolarIcon],
  template: `<solar-icon [icon]="BellLinear" color="#9875ff" />`,
})
export class Example {
  protected readonly BellLinear = BellLinear
}
```

Icon identifiers on Angular look like `BellLinear`. Stroke width can change at runtime.

### API

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `icon` | `SolarIconData` | — | Icon data, e.g. `BellLinear`. Required. |
| `size` | `number \| string` | `24` | Width and height. Numbers are pixels. |
| `color` | `string` | `currentColor` | Any color. The default follows the surrounding text color. Multicolor Sticker icons ignore it. |
| `strokeWidth` | `number \| string` | `1.5` | Stroked styles only (Solar 1.5 and Sticker 2 by default; Pixelarticons have none). Every stroke scales by the same ratio. |
| `title` | `string` | — | Rendered as `<title>` (also a tooltip). Adds `role="img"`. |
| `label` | `string` | — | `aria-label` without a tooltip. Without `title` or `label` the icon is `aria-hidden`. |

Signal inputs, Angular 17.1+. Classes and styles go on the `<solar-icon>` host (`inline-flex`).

## SwiftUI

### Install

Each icon set is its own product.

```swift
// Package.swift
.package(url: "https://github.com/godwin159/icons-d2", from: "0.1.0")

// target dependencies: one product per icon set
.product(name: "SolarIcons", package: "icons-d2"),
.product(name: "Pixelarticons", package: "icons-d2"),
.product(name: "StickerIcons", package: "icons-d2"),
.product(name: "VadivamIcons", package: "icons-d2")
```

### Use

```swift
// ExampleView.swift
import SwiftUI
import SolarIcons

struct ExampleView: View {
    var body: some View {
        SolarIconView(.bellLinear, color: Color(red: 0.596, green: 0.459, blue: 1), label: "Bell")
    }
}
```

Icon identifiers on SwiftUI look like `.bellLinear`. Stroke width can change at runtime.

### API

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `icon` | `SolarIcon` / `Pixelarticon` / `StickerIcon` / `VadivamIcon` | — | One case per icon, e.g. `.bellLinear` or `.homeSharp`. Positional. |
| `size` | `CGFloat` | `24` | Width and height in points. |
| `color` | `Color?` | `nil` | `nil` follows `.foregroundStyle`. `StickerIconView` has none: Sticker icons keep their own colors. |
| `strokeWidth` | `CGFloat` | `1.5` (Vadivam `2`) | Stroked styles only. Every stroke scales by the same ratio. |
| `label` | `String?` | `nil` | VoiceOver label. Without it the icon is hidden from accessibility. |

Drawn natively from path data (iOS 15+, macOS 12+). Views: `SolarIconView`, `PixelarticonView`, `StickerIconView`,
`VadivamIconView`. Need an `Image`? Use `Image(solar: .bellLinear)`, `Image(pixelarticon: .home)`,
`Image(vadivam: .bell)` or `Image(stickerIcon: .home)`. UIKit: `SolarIcon.bellLinear.uiImage(size: 24)`.

## Flutter

### Install

```yaml
# pubspec.yaml
dependencies:
  icons_d2:
    git:
      url: https://github.com/godwin159/icons-d2
      path: packages/flutter
```

### Use

One library per set: `icons_d2.dart` (Solar), `pixelarticons.dart`, `sticker.dart` and `vadivam.dart`.

```dart
// example.dart
import 'package:flutter/material.dart';
import 'package:icons_d2/icons_d2.dart';

class Example extends StatelessWidget {
  const Example({super.key});

  @override
  Widget build(BuildContext context) {
    return SolarIcon(SolarIcons.bellLinear, color: Color(0xFF9875FF), semanticLabel: 'Bell');
  }
}
```

Icon identifiers on Flutter look like `SolarIcons.bellLinear`. Stroke width can change at runtime. Names that are Dart
reserved words get a trailing underscore, e.g. `Pixelarticons.switch_`.

### API

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `icon` | `SolarIconData` / `PixelarticonData` / `StickerIconData` / `VadivamIconData` | — | e.g. `SolarIcons.bellLinear`, `Pixelarticons.home`, `StickerIcons.home` or `VadivamIcons.bell`. Positional. |
| `size` | `double?` | `IconTheme` · `24` | Width and height in logical pixels. |
| `color` | `Color?` | `IconTheme` color | Follows the surrounding `IconTheme` when null. Duotone halves keep their 50%. `StickerIcon` has none (own colors). |
| `strokeWidth` | `double?` | `1.5` (Vadivam `2`) | Stroked styles only. |
| `semanticLabel` | `String?` | — | Screen reader label. Without it the icon is excluded from semantics. |

Built on flutter_svg; Flutter 3.27+.

## Android

### Install

From [JitPack](https://jitpack.io/#godwin159/icons-d2), which builds it from this repo's git tags:

```kotlin
// settings.gradle.kts
dependencyResolutionManagement {
    repositories {
        google()
        mavenCentral()
        maven("https://jitpack.io")
    }
}

// app/build.gradle.kts
dependencies {
    implementation("com.github.godwin159:icons-d2:0.1.0")
}
```

### Use

```kotlin
// Example.kt
import androidx.compose.foundation.layout.size
import androidx.compose.material3.Icon
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.dp
import com.iconsd2.solar.R as IconsR

@Composable
fun Example() {
    Icon(
        painter = painterResource(IconsR.drawable.solar_bell_linear),
        contentDescription = "Bell",
        modifier = Modifier.size(24.dp),
        tint = Color(0xFF9875FF),
    )
}
```

Icon identifiers on Android look like `R.drawable.solar_bell_linear`. Icons ship as fixed vectors at Solar's 1.5
stroke.

### API

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `IconsR.drawable.<prefix>_<name>` | Vector drawable | — | One per icon: `solar_bell_linear` (Solar), `px_home` (Pixelarticons), `wis_home` (Sticker), `vad_<name>` (Vadivam). Intrinsic size 24dp. |
| `tint` | `Color` | `LocalContentColor` | Compose `Icon` tint; `app:tint` with `app:srcCompat` in XML views. Use `Color.Unspecified` (no `app:tint`) for multicolor Sticker icons. |
| `contentDescription` | `String?` | — | Pass `null` for decorative icons. |

minSdk 21. Vector drawables keep each set's stroke (Solar 1.5, Sticker 2); it can't change at runtime. Enable resource
shrinking to drop unused icons.

## HTML / SVG

### Install

```bash
npm i @icons-d2/svg
# files: svg/<name>.svg · sprites: sprite/<style>.svg
```

Pixelarticons, Sticker and Vadivam have the same layout under their subfolders, e.g. `pixelarticons/svg/<name>.svg`
and `pixelarticons/sprite/<style>.svg`.

### Use

The file to reference is `@icons-d2/svg/svg/bell-linear.svg`. With a sprite:

```html
<!-- index.html -->
<!-- Copy @icons-d2/svg/sprite/linear.svg to /icons/linear.svg -->
<svg width="24" height="24" style="color: #9875ff" aria-hidden="true">
  <use href="/icons/linear.svg#bell" />
</svg>
```

Icon identifiers on HTML / SVG look like `bell-linear.svg`. Icons ship as fixed vectors at Solar's 1.5 stroke.

### API

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `svg/<name>.svg` | file | — | Standalone 24×24 SVG in `currentColor` (Sticker icons in their own colors). |
| `sprite/<style>.svg` | sprite | — | One `<symbol id="<shape>">` per icon of the style. |

Stroke width is fixed in the files.

## WordPress

### Install

Nothing to install. Custom HTML is a core block (WordPress 5.0+).

### Use

Take the icon's SVG from `@icons-d2/svg` (for example `svg/bell-linear.svg`), add `role="img"` and an `aria-label`,
and wrap it in block delimiters. Pasted into the block editor, the markup becomes a Custom HTML block.

```html
<!-- wp:html -->
<svg role="img" aria-label="Bell" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><!-- bell-linear paths --></svg>
<!-- /wp:html -->
```

Icon identifiers on WordPress look like `bell-linear.svg`. Size and stroke width are fixed in the markup, and the color
is `currentColor`. Edit the SVG to change them.

### API

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `<!-- wp:html -->` | `core/html` | — | Block delimiters. Pasted into the block editor, the markup becomes a Custom HTML block. |
| `aria-label` | `string` | icon name | Accessible name, with `role="img"`. Edit it to describe what the icon means on your page. |
| `width` / `height` | `px` | `24` | The size written in the SVG. |

WordPress removes inline SVG for users without the `unfiltered_html` capability (Authors, Contributors, multisite
Editors).
