# icons_d2 (Flutter)

> Package name is a placeholder until the project picks its final name.

Icons for Flutter with size, color, stroke width and semantic labels, built on
[`flutter_svg`](https://pub.dev/packages/flutter_svg). One package, one library per icon set:

| Library                               | Icons                                                                                     | License |
| ------------------------------------- | ----------------------------------------------------------------------------------------- | ------- |
| `package:icons_d2/icons_d2.dart`      | [Solar](https://icon-sets.iconify.design/solar/): 10,157 icons in seven styles (Linear, Line Duotone, Line Dual, Broken, Outline, Bold, Bold Duotone) | CC BY 4.0 |
| `package:icons_d2/pixelarticons.dart` | [Pixelarticons](https://icon-sets.iconify.design/pixelarticons/): 1,036 icons (652 shapes in three styles), see [Pixelarticons](#pixelarticons) | MIT |
| `package:icons_d2/sticker.dart`       | [withicons Sticker](https://icon-sets.iconify.design/withicons-sticker/): 1,000 multicolor icons, see [withicons Sticker](#withicons-sticker) | MIT |
| `package:icons_d2/vadivam.dart`       | [Vadivam](https://icon-sets.iconify.design/vadivam/): 2,070 outline icons, see [Vadivam](#vadivam) | MIT |

`icons_d2.dart` (Solar), `pixelarticons.dart`, `sticker.dart` and `vadivam.dart` can be imported in the same file;
their names don't overlap. Requires Flutter 3.27 or later (Dart 3.6).

## Install

From pub.dev, once published:

```yaml
dependencies:
  icons_d2: ^0.1.0
```

From git, today:

```yaml
dependencies:
  icons_d2:
    git:
      url: https://github.com/godwin159/icons-d2
      path: packages/flutter
```

Then run `flutter pub get`.

## Usage

```dart
import 'package:flutter/material.dart';
import 'package:icons_d2/icons_d2.dart';

class Example extends StatelessWidget {
  const Example({super.key});

  @override
  Widget build(BuildContext context) {
    return Row(
      children: const [
        SolarIcon(SolarIcons.bellLinear), // 24 px, IconTheme color
        SolarIcon(
          SolarIcons.bellLinear,
          size: 32,
          color: Colors.white,
          strokeWidth: 2,
          semanticLabel: 'Notifications',
        ),
        SolarIcon(SolarIcons.starBoldDuotone, color: Colors.amber),
      ],
    );
  }
}
```

`SolarIcon` works where Flutter's `Icon` does (`IconButton(icon: SolarIcon(...))`, `NavigationDestination`,
`ListTile.leading`) and reads size and color from the ambient `IconTheme`.

For other SVG APIs, `solarIconSvg(SolarIcons.bellLinear, color: Colors.red, strokeWidth: 2)` returns the SVG
document as a string.

### Names

Each icon is a constant on `SolarIcons`, named in lowerCamelCase from its Iconify name: `bell-linear` →
`SolarIcons.bellLinear`, `alt-arrow-down-bold-duotone` → `SolarIcons.altArrowDownBoldDuotone`. A name starting with a
digit would get an `icon` prefix (`4k-linear` → `icon4kLinear`); no current Solar icon does. `SolarIconData.name`
returns the Iconify name. Browse names at https://icon-sets.iconify.design/solar/.

## API

`SolarIcon(icon, {size, color, strokeWidth, semanticLabel})`

| Parameter       | Type            | Default                                | Notes                                                                                       |
| --------------- | --------------- | -------------------------------------- | ------------------------------------------------------------------------------------------- |
| `icon`          | `SolarIconData` | —                                      | `SolarIcons.bellLinear`, …                                                                  |
| `size`          | `double?`       | `IconTheme.of(context).size`, then 24  | Width and height in logical pixels                                                          |
| `color`         | `Color?`        | `IconTheme.of(context).color`, then black | Replaces `currentColor` in the SVG; duotone halves keep 50% opacity; translucent colors apply to the whole icon |
| `strokeWidth`   | `double?`       | `1.5`                                  | Stroked styles only (Linear, Line Duotone, Line Dual, Broken); every stroke scales by `strokeWidth / 1.5` |
| `semanticLabel` | `String?`       | `null`                                 | Announced as an image; without it the icon is excluded from semantics                       |

## Pixelarticons

[Pixelarticons](https://icon-sets.iconify.design/pixelarticons/) by Gerrit Halfmann (MIT) are a second library in the
same package:

```dart
import 'package:icons_d2/pixelarticons.dart';

const Pixelarticon(Pixelarticons.home); // 24 px, IconTheme color
Pixelarticon(Pixelarticons.mugSolid, size: 48, color: Colors.white, semanticLabel: 'Coffee');
```

`Pixelarticon(icon, {size, color, semanticLabel})` works like `SolarIcon` without `strokeWidth`: the icons are filled
shapes on a 24-unit pixel grid, so there is no stroke to change, and sizes that are multiples of 24 keep every pixel
crisp. `size` and `color` default to the ambient `IconTheme`. The data class is `PixelarticonData`;
`pixelarticonSvg(Pixelarticons.home, color: Colors.red)` returns the SVG document as a string.

Names: Regular has no suffix (`home` → `Pixelarticons.home`), Sharp adds `-sharp` (332 icons, `Pixelarticons.homeSharp`)
and Solid adds `-solid` (53 icons, `Pixelarticons.mugSolid`). `switch` is a Dart reserved word, so it gets a trailing
underscore: `Pixelarticons.switch_`. `open`, `factory` and `library` work as they are. Browse names at
https://icon-sets.iconify.design/pixelarticons/.

## withicons Sticker

[withicons Sticker](https://icon-sets.iconify.design/withicons-sticker/) by Evergrow (MIT) is the third library:

```dart
import 'package:icons_d2/sticker.dart';

const StickerIcon(StickerIcons.home); // 24 px, in its own colors
StickerIcon(StickerIcons.search, size: 48, strokeWidth: 2.5, semanticLabel: 'Search');
StickerIcon(StickerIcons.home, opacity: 0.5);
```

`StickerIcon(icon, {size, strokeWidth, opacity, semanticLabel})`. The icons are multicolor: each keeps its own palette
(dark outline, colored line, white fill, shine, soft shadow, sparkles), so there is no `color` parameter and the
`IconTheme` color is ignored (its size still applies); use `opacity` (default 1) to fade one. `strokeWidth` defaults to
`2`, the colored line; every stroke, including the outline (3.1) and shine (0.64), scales by `strokeWidth / 2`. The
data class is `StickerIconData`; `stickerIconSvg(StickerIcons.home, strokeWidth: 2.5)` returns the SVG document as a
string. Names have no suffix (`home` → `StickerIcons.home`); `factory` and `library` work as they are. Browse names at
https://icon-sets.iconify.design/withicons-sticker/.

## Vadivam

[Vadivam](https://icon-sets.iconify.design/vadivam/) by Praveen Juge (MIT) is the fourth library:

```dart
import 'package:icons_d2/vadivam.dart';

const VadivamIcon(VadivamIcons.bell); // 24 px, IconTheme color
VadivamIcon(VadivamIcons.search, size: 48, color: Colors.white, strokeWidth: 2.5, semanticLabel: 'Search');
```

`VadivamIcon(icon, {size, color, strokeWidth, semanticLabel})` works like `SolarIcon`: the icons are single-color
strokes with round caps, so `color` replaces `currentColor`, and `size` and `color` default to the ambient `IconTheme`.
`strokeWidth` defaults to `2`, the set's native width; every stroke scales by `strokeWidth / 2`. The data class is
`VadivamIconData`; `vadivamIconSvg(VadivamIcons.bell, color: Colors.red, strokeWidth: 2.5)` returns the SVG document
as a string. Names have no suffix (`mail-check` → `VadivamIcons.mailCheck`); `factory`, `import` and `library` work as
they are. Browse names at https://icon-sets.iconify.design/vadivam/.

Pixelarticons, withicons Sticker and Vadivam are MIT: keep their notices with the icons; they are in `LICENSE` and
`LICENSE-ICONS.md`.

## Notes

- Icon data is generated as `const` strings: Solar into `lib/src/icons/` and `lib/src/solar_icons.dart` (about 1.4 KB
  per icon), Pixelarticons into `lib/src/pixelarticons/`, withicons Sticker into `lib/src/sticker/` and Vadivam into
  `lib/src/vadivam/` and `lib/src/vadivam_icons.dart`. Release builds keep only the icons your code references.
  Regenerate with `node scripts/generate-icons.mjs flutter`.
- The SVGs are normalized to the subset `flutter_svg` renders reliably (`<path>`, `<g opacity>`, `<clipPath>`): masks
  become clip paths, `<use>` is inlined, circles, rects and transforms are converted to path data, and dash patterns
  become separate path segments. withicons Sticker's `fill-opacity` becomes `opacity` on the path (the same thing for a
  path with one paint). Every normalized Solar icon was compared against the original by rendering both.
- Each distinct color or stroke width is a separately parsed (and cached) picture. Animating the color every frame
  re-parses; wrap a fixed-color icon in a `ColorFiltered` widget with `BlendMode.srcIn` for that case instead.

## License

- Code: MIT. Pixelarticons: **Gerrit Halfmann, MIT**. withicons Sticker: **Evergrow (with icons contributors), MIT**.
  Vadivam: **Praveen Juge, MIT**.
  Solar icons: **Solar by 480 Design, CC BY 4.0**. All texts are in `LICENSE`; the icon notices are also in `LICENSE-ICONS.md`. Credit the authors when you ship
  the icons, for example in your app's about screen (`showLicensePage` lists the package license), for Solar: "Icons:
  Solar by 480 Design (https://www.figma.com/community/file/1166831539721848736), licensed under CC BY 4.0
  (https://creativecommons.org/licenses/by/4.0/)."
