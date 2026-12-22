# Solar, Pixelarticons, withicons Sticker and Vadivam icons for Android

> The resource namespace (`com.iconsd2.solar`) and the composite-build coordinates (`com.iconsd2:solar-icons`) are
> placeholders until the project picks its final name.

Icons as Android Vector Drawables, four sets in one module, each with its own resource prefix:

| Set | Drawables | License |
| --- | --------- | ------- |
| [Solar](https://icon-sets.iconify.design/solar/): 10,157 icons in seven styles (Linear, Line Duotone, Line Dual, Broken, Outline, Bold, Bold Duotone) | `res/drawable/solar_<name>.xml` | CC BY 4.0 |
| [Pixelarticons](https://icon-sets.iconify.design/pixelarticons/): 1,036 icons (652 shapes in three styles), see [Pixelarticons](#pixelarticons) | `res/drawable/px_<name>.xml` | MIT |
| [withicons Sticker](https://icon-sets.iconify.design/withicons-sticker/): 1,000 multicolor icons, see [withicons Sticker](#withicons-sticker) | `res/drawable/wis_<name>.xml` | MIT |
| [Vadivam](https://icon-sets.iconify.design/vadivam/): 2,070 outline icons, see [Vadivam](#vadivam) | `res/drawable/vad_<name>.xml` | MIT |

Works with Jetpack Compose (`painterResource`) and with Views (`ImageView`, `app:srcCompat`, `MaterialButton` icons,
menus). No code, no dependencies; minSdk 21.

## Install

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

From a git checkout, as a composite build:

```kotlin
// settings.gradle.kts
includeBuild("../icons-d2/packages/android")

// app/build.gradle.kts
dependencies {
    implementation("com.iconsd2:solar-icons")
}
```

The module is a standalone Gradle build (Android Gradle Plugin 8.7, so Gradle 8.9+ and JDK 17). It ships no Gradle
wrapper; run `gradle wrapper` in `packages/android` if you want one.

## Usage

Compose:

```kotlin
import androidx.compose.foundation.layout.size
import androidx.compose.material3.Icon
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.dp
import com.iconsd2.solar.R as SolarR

Icon(
    painter = painterResource(SolarR.drawable.solar_bell_linear),
    contentDescription = "Notifications", // null for decorative icons
    modifier = Modifier.size(24.dp),
    tint = Color.White,                    // default: LocalContentColor
)
```

Views:

```xml
<ImageView
    android:layout_width="24dp"
    android:layout_height="24dp"
    android:contentDescription="@string/notifications"
    app:srcCompat="@drawable/solar_bell_linear"
    app:tint="?attr/colorOnSurface" />
```

In Kotlin: `imageView.setImageResource(SolarR.drawable.solar_bell_linear)`. Library resources live in the
library's own R class (`com.iconsd2.solar.R`) because AGP 8 uses non-transitive R classes; XML can reference
`@drawable/solar_…` directly.

### Names

`solar_` plus the Iconify name in snake_case: `bell-linear` → `R.drawable.solar_bell_linear`,
`alt-arrow-down-bold-duotone` → `R.drawable.solar_alt_arrow_down_bold_duotone`. A name starting with a digit would get
an `icon_` prefix (`4k-linear` → `solar_icon_4k_linear`); no current Solar icon does. Browse names at
https://icon-sets.iconify.design/solar/.

## API

Compose `Icon(painter = painterResource(…), contentDescription, modifier, tint)`:

| Parameter            | Type       | Default            | Notes                                                                       |
| -------------------- | ---------- | ------------------ | --------------------------------------------------------------------------- |
| `painter`            | `Painter`  | —                  | `painterResource(SolarR.drawable.solar_bell_linear)`                        |
| `contentDescription` | `String?`  | —                  | Accessible label; `null` marks the icon decorative                          |
| `modifier`           | `Modifier` | `Modifier`         | `Modifier.size(24.dp)`; the drawable's intrinsic size is 24 dp              |
| `tint`               | `Color`    | `LocalContentColor` | Recolors the icon (SrcIn); duotone halves keep their 50% alpha             |
| stroke width         | —          | `1.5`              | Fixed: baked into each drawable, cannot change at runtime                    |

Views: size from `layout_width`/`layout_height`, color from `app:tint` (or `android:tint`), label from
`android:contentDescription`. Untinted, icons draw in black.

## Pixelarticons

[Pixelarticons](https://icon-sets.iconify.design/pixelarticons/) by Gerrit Halfmann (MIT) are in the same module and R
class (install unchanged), prefixed `px_`. They are single-color filled shapes, so `tint` and `app:tint` work as for Solar:

```kotlin
import com.iconsd2.solar.R as IconsR

Icon(
    painter = painterResource(IconsR.drawable.px_home_sharp),
    contentDescription = "Home",
    modifier = Modifier.size(48.dp),       // multiples of 24 dp keep the pixel grid crisp
    tint = Color.White,
)
```

Names: `px_` plus the Iconify name in snake_case. Regular has no suffix (`home` → `R.drawable.px_home`), Sharp adds
`_sharp` (332 icons, `px_home_sharp`) and Solid adds `_solid` (53 icons, `px_mug_solid`). There are no strokes. The
prefixes keep the sets apart (`home` exists in Pixelarticons and withicons Sticker: `px_home`, `wis_home`). Browse
names at https://icon-sets.iconify.design/pixelarticons/.

## withicons Sticker

[withicons Sticker](https://icon-sets.iconify.design/withicons-sticker/) by Evergrow (MIT) are in the same module and R
class, prefixed `wis_` (`home` → `R.drawable.wis_home`; one style, no suffix). The icons are multicolor: each drawable
has its real colors baked in (dark outline, colored line, white fill, shine, soft shadow, sparkles), so don't tint
them. In Compose pass `tint = Color.Unspecified` to `Icon` (its default tint would paint the whole icon one color), or
use `Image`:

```kotlin
Icon(
    painter = painterResource(IconsR.drawable.wis_home),
    contentDescription = "Home",
    modifier = Modifier.size(48.dp),
    tint = Color.Unspecified,              // keep the icon's own colors
)
Image(painter = painterResource(IconsR.drawable.wis_search), contentDescription = "Search")
```

In XML views, set `app:srcCompat="@drawable/wis_home"` and leave out `app:tint`. Strokes are fixed (colored line 2,
outline 3.1, shine 0.64). Vector Drawables have no group opacity, so a few translucent shadow shapes drawn with both a
fill and a stroke can look slightly darker where the two overlap. Browse names at
https://icon-sets.iconify.design/withicons-sticker/.

## Vadivam

[Vadivam](https://icon-sets.iconify.design/vadivam/) by Praveen Juge (MIT) are in the same module and R class, prefixed
`vad_` (`bell` → `R.drawable.vad_bell`; one style, no suffix). They are single-color strokes with round caps, so `tint`
and `app:tint` work as for Solar:

```kotlin
Icon(
    painter = painterResource(IconsR.drawable.vad_bell),
    contentDescription = "Notifications",
    modifier = Modifier.size(24.dp),
    tint = Color.White,
)
```

Names: `vad_` plus the Iconify name in snake_case (`mail-check` → `vad_mail_check`). The stroke width is fixed at 2.
Browse names at https://icon-sets.iconify.design/vadivam/.

Pixelarticons, withicons Sticker and Vadivam are MIT: keep their notices (in `LICENSE-ICONS.md`) with the icons, for
example in your app's open-source notices.

## Notes

- **Stroke width is fixed**: Solar's 1.5, Sticker's 2 and Vadivam's 2 (as drawn in a 24-unit viewport). Vector
  Drawables have no runtime stroke width; to get another one, edit `android:strokeWidth` in a copied drawable.
- Unused drawables are removed from release builds by resource shrinking (`isShrinkResources = true` with
  `isMinifyEnabled = true`).
- The module sets no `resourcePrefix` (it allows one prefix; the module has four: `solar_`, `px_`, `wis_` and `vad_`).
- Conversion from SVG (`scripts/targets/android.mjs`): circles, ellipses and rects become path data; arcs and
  run-together decimals (`.64.64`, common in withicons Sticker) are written as plain absolute path data, which every
  PathParser version reads the same; transforms are baked into the paths; `<use>` is inlined; the 24×24 clip paths are
  dropped (the viewport clips); the masks of `qr-code-{linear,broken,line-duotone}` become `<clip-path>`; the dotted
  ring of `history-2-{linear,line-duotone}` becomes separate dash segments. Even-odd fills are rewritten as nonzero
  fills where that is exact, so they render the same on API 21–23. The 40 drawables listed in `even-odd-icons.txt` keep
  `android:fillType="evenOdd"`. Framework views render that only on API 24+, while Compose renders it on every API
  level.
- Vector Drawables have no group opacity, so the 50% opacity of a duotone group is applied to each path in it. That
  matches the SVG except where two paths of one group overlap. Visible cases: `wheel-bold-duotone` (hub at 75%
  instead of 50%), `branching-paths-{up,down}-line-duotone` (one darker spot where two strokes meet) and
  `file-stack-bold-duotone` (a faint seam).
- Generated drawables (`src/main/res/drawable/`) are committed so the module builds from git. Regenerate with
  `node scripts/generate-icons.mjs android`.

## License

- Code: MIT (`LICENSE`).
- Pixelarticons (`px_*`): **Gerrit Halfmann, MIT**; keep its notice (`LICENSE-ICONS.md`).
- withicons Sticker (`wis_*`): **Evergrow (with icons contributors), MIT**; keep its notice (`LICENSE-ICONS.md`).
- Vadivam (`vad_*`): **Praveen Juge, MIT**; keep its notice (`LICENSE-ICONS.md`).
- Solar icons (`solar_*`): **Solar by 480 Design, CC BY 4.0** (`LICENSE-ICONS.md`). Credit the authors when you ship the icons, for
  example in your app's open-source notices: "Icons: Solar by 480 Design
  (https://www.figma.com/community/file/1166831539721848736), licensed under CC BY 4.0
  (https://creativecommons.org/licenses/by/4.0/)."
