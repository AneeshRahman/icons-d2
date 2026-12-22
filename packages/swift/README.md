# SolarIcons, Pixelarticons, StickerIcons and VadivamIcons (Swift)

> Package and product names are placeholders until the project picks its final name.

Icons for SwiftUI, UIKit and AppKit, one library per icon set:

| Library      | Icons                                                                                              | License |
| ------------ | -------------------------------------------------------------------------------------------------- | ------- |
| `SolarIcons` | [Solar](https://icon-sets.iconify.design/solar/): 10,157 icons in seven styles                         | CC BY 4.0 |
| `Pixelarticons` | [Pixelarticons](https://icon-sets.iconify.design/pixelarticons/): 1,036 icons (652 shapes in three styles), see [Pixelarticons](#pixelarticons) | MIT |
| `StickerIcons` | [withicons Sticker](https://icon-sets.iconify.design/withicons-sticker/): 1,000 multicolor icons, see [withicons Sticker](#withicons-sticker) | MIT |
| `VadivamIcons` | [Vadivam](https://icon-sets.iconify.design/vadivam/): 2,070 outline icons, see [Vadivam](#vadivam) | MIT |

Icons are drawn as vectors with Core Graphics / SwiftUI `Canvas`, so size, color **and stroke width** all change at
runtime (Pixelarticons have no strokes; Sticker icons keep their own colors). No asset catalog, no resources. Solar's
seven styles: Linear, Line Duotone, Line Dual, Broken, Outline, Bold, Bold Duotone.

Requires iOS 15, macOS 12, tvOS 15, watchOS 8 or visionOS 1, and Swift 5.9 (Xcode 15) or later.

## Install

Swift Package Manager, in `Package.swift`:

```swift
dependencies: [
  .package(url: "https://github.com/godwin159/icons-d2", from: "0.1.0"),
],
targets: [
  .target(name: "App", dependencies: [.product(name: "SolarIcons", package: "icons-d2")]),
]
```

In Xcode: **File → Add Package Dependencies…**, enter `https://github.com/godwin159/icons-d2`, add the `SolarIcons`
library (and/or `Pixelarticons`, `StickerIcons`, `VadivamIcons`).

> SwiftPM reads `Package.swift` only at the repository root. The repository's root `Package.swift` builds the sources in
> `packages/swift/Sources`, so every product resolves from the repository URL with `package: "icons-d2"`. For a local
> checkout, use `.package(path: "../icons-d2/packages/swift")` and `.product(name: "SolarIcons", package: "swift")`
> (or `"Pixelarticons"`, `"StickerIcons"`, `"VadivamIcons"`).

## Usage

```swift
import SolarIcons
import SwiftUI

struct Example: View {
  var body: some View {
    HStack {
      SolarIconView(.bellLinear)                         // 24 pt, follows .foregroundStyle
      SolarIconView(.bellLinear, size: 32, color: .orange, strokeWidth: 2, label: "Notifications")
      SolarIconView(.starBoldDuotone).foregroundStyle(.yellow)
    }
  }
}

// Where SwiftUI needs an Image (tab items, Label, toolbars): a template image that tints like an SF Symbol.
Label { Text("Inbox") } icon: { Image(solar: .inboxLinear, size: 20) }
```

UIKit and AppKit:

```swift
let imageView = UIImageView(image: SolarIcon.bellLinear.uiImage(size: 24, strokeWidth: 2)) // template image
imageView.tintColor = .systemBlue
imageView.accessibilityLabel = "Notifications"

let button = NSButton(image: SolarIcon.bellLinear.nsImage(size: 18), target: nil, action: nil)
```

Core Graphics: `icon.draw(in: context, rect: rect, color: cgColor, strokeWidth: 1.5)` or `icon.cgImage(size:scale:color:strokeWidth:)`.

### Names

Each icon is a static member of `SolarIcon`, named in lowerCamelCase from its Iconify name: `bell-linear` →
`SolarIcon.bellLinear` (write `.bellLinear` where the type is known), `alt-arrow-down-bold-duotone` →
`.altArrowDownBoldDuotone`. A name starting with a digit would get an `icon` prefix (`4k-linear` → `.icon4kLinear`);
no current Solar icon does.
`icon.name` returns the Iconify name. Browse names at https://icon-sets.iconify.design/solar/.

## API

`SolarIconView(_ icon:size:color:strokeWidth:label:)`

| Parameter     | Type        | Default | Notes                                                                             |
| ------------- | ----------- | ------- | --------------------------------------------------------------------------------- |
| `icon`        | `SolarIcon` | —       | `.bellLinear`, …                                                                  |
| `size`        | `CGFloat`   | `24`    | Width and height in points                                                        |
| `color`       | `Color?`    | `nil`   | `nil` uses the current foreground style (`.foregroundStyle`, button tint)          |
| `strokeWidth` | `CGFloat`   | `1.5`   | Stroked styles only (Linear, Line Duotone, Line Dual, Broken); every stroke scales by `w/1.5` |
| `label`       | `String?`   | `nil`   | Accessibility label; without one the icon is hidden from VoiceOver                |

The same `size`, `strokeWidth` (and `color` where it applies) parameters exist on `Image(solar:size:strokeWidth:label:)`,
`uiImage(size:color:strokeWidth:)` (iOS, tvOS, visionOS), `nsImage(size:color:strokeWidth:)` (macOS) and
`cgImage(size:scale:color:strokeWidth:)`. `uiImage`/`nsImage` without a color return template images that take the
view's tint. Duotone icons keep their 50% opacity half in every API.

All four modules can be imported in the same file: the names don't overlap (`SolarIcon`/`SolarIconView`/`Image(solar:)`,
`Pixelarticon`/`PixelarticonView`/`Image(pixelarticon:)`, `StickerIcon`/`StickerIconView`/`Image(stickerIcon:)` and
`VadivamIcon`/`VadivamIconView`/`Image(vadivam:)`).
They share one renderer (the internal `IconsD2Core` target).

## Pixelarticons

[Pixelarticons](https://icon-sets.iconify.design/pixelarticons/) by Gerrit Halfmann (MIT) are the `Pixelarticons`
library in the same package: add `.product(name: "Pixelarticons", package: "icons-d2")`.

```swift
import Pixelarticons
import SwiftUI

struct Example: View {
  var body: some View {
    HStack {
      PixelarticonView(.home)                                     // 24 pt, follows .foregroundStyle
      PixelarticonView(.mugSolid, size: 48, color: .orange, label: "Coffee")
    }
  }
}

Label { Text("Home") } icon: { Image(pixelarticon: .home, size: 24) }

let imageView = UIImageView(image: Pixelarticon.homeSharp.uiImage(size: 24)) // template image
let button = NSButton(image: Pixelarticon.home.nsImage(size: 24), target: nil, action: nil)
```

Each icon is a static member of `Pixelarticon` in lowerCamelCase: `home` → `.home` (Regular, no suffix), `home-sharp`
→ `.homeSharp` (Sharp, 332 icons), `mug-solid` → `.mugSolid` (Solid, 53 icons). `open`, `repeat` and `switch` are
Swift keywords; use them like any member (`.switch`). Browse names at https://icon-sets.iconify.design/pixelarticons/.

The API mirrors SolarIcons without stroke width: the icons are filled shapes on a 24-unit pixel grid, so there is no
`strokeWidth` parameter (`PixelarticonView(_:size:color:label:)`, `Image(pixelarticon:size:label:)`,
`uiImage(size:color:)`, `nsImage(size:color:)`, `cgImage(size:scale:color:)`, `draw(in:rect:color:)`). `color` and the
template images work as for Solar. Sizes that are multiples of 24 keep every pixel crisp.

## withicons Sticker

[withicons Sticker](https://icon-sets.iconify.design/withicons-sticker/) by Evergrow (MIT) is the `StickerIcons`
library: add `.product(name: "StickerIcons", package: "icons-d2")`.

```swift
import StickerIcons
import SwiftUI

struct Example: View {
  var body: some View {
    HStack {
      StickerIconView(.home)                                      // 24 pt, in its own colors
      StickerIconView(.search, size: 48, strokeWidth: 2.5, label: "Search")
      StickerIconView(.home).opacity(0.5)
    }
  }
}

Label { Text("Home") } icon: { Image(stickerIcon: .home, size: 24) }

let imageView = UIImageView(image: StickerIcon.home.uiImage(size: 24)) // .alwaysOriginal
```

The icons are multicolor: each keeps its own palette (dark outline, colored line, white fill, shine, soft shadow,
sparkles). There is no `color` parameter, the foreground style and tint don't recolor them (use `.opacity` to fade
one), `Image(stickerIcon:)` renders `.original` rather than as a template, `uiImage` is `.alwaysOriginal` and `nsImage`
is never a template. `strokeWidth` (default `2`, the colored line) scales every stroke by `w/2`, including the outline
(3.1) and shine (0.64). The methods are `StickerIconView(_:size:strokeWidth:label:)`,
`Image(stickerIcon:size:strokeWidth:label:)`, `uiImage(size:strokeWidth:)`, `nsImage(size:strokeWidth:)`,
`cgImage(size:scale:strokeWidth:)` and `draw(in:rect:strokeWidth:)`.

Names have no suffix (`home` → `.home`); `repeat` and `subscript` are Swift keywords and work like any member. Browse
names at https://icon-sets.iconify.design/withicons-sticker/.

## Vadivam

[Vadivam](https://icon-sets.iconify.design/vadivam/) by Praveen Juge (MIT) is the `VadivamIcons` library: add
`.product(name: "VadivamIcons", package: "icons-d2")`.

```swift
import VadivamIcons
import SwiftUI

struct Example: View {
  var body: some View {
    HStack {
      VadivamIconView(.bell)                                      // 24 pt, follows .foregroundStyle
      VadivamIconView(.search, size: 48, color: .orange, strokeWidth: 2.5, label: "Search")
    }
  }
}

Label { Text("Home") } icon: { Image(vadivam: .house, size: 24) }

let imageView = UIImageView(image: VadivamIcon.bell.uiImage(size: 24)) // template image
let button = NSButton(image: VadivamIcon.bell.nsImage(size: 24), target: nil, action: nil)
```

The API mirrors SolarIcons: the icons are single-color strokes with round caps, so `color`, the foreground style and
the template images work as for Solar. `strokeWidth` (default `2`, the set's native width) scales every stroke by `w/2`.
The methods are `VadivamIconView(_:size:color:strokeWidth:label:)`, `Image(vadivam:size:strokeWidth:label:)`,
`uiImage(size:color:strokeWidth:)`, `nsImage(size:color:strokeWidth:)`, `cgImage(size:scale:color:strokeWidth:)` and
`draw(in:rect:color:strokeWidth:)`.

Names have no suffix (`mail-check` → `.mailCheck`); `import`, `repeat` and `subscript` are Swift keywords and work like
any member. Browse names at https://icon-sets.iconify.design/vadivam/.

Pixelarticons, withicons Sticker and Vadivam are MIT: keep their notices (in `LICENSE-ICONS.md`) with the icons, for
example in your app's acknowledgements.

## How it works

`scripts/targets/swift.mjs` converts each SVG into compact absolute path data (circles, rects, transforms, masks, arcs
and dash patterns are baked in) and writes `Sources/SolarIcons/Generated/SolarIcon+<Letter>.swift`,
`Sources/Pixelarticons/Generated/Pixelarticon+<Letter>.swift`,
`Sources/StickerIcons/Generated/StickerIcon+<Letter>.swift` (Sticker shapes keep their own fixed colors) and
`Sources/VadivamIcons/Generated/VadivamIcon+<Letter>.swift`. The icon members are `@_alwaysEmitIntoClient`, so an app's
binary contains only the icons it references (about 1 KB each), not all 19 MB. Data is parsed when an icon is first
drawn and cached. (An unstripped executable also lists each member's name, about 30 bytes per icon of the sets it links,
in its exported-symbol table; `-Xlinker -no_exported_symbols` plus stripping drops that.)

The generated sources are committed so SwiftPM can build the package from git. Regenerate with
`node scripts/generate-icons.mjs swift`.

Verified on macOS: every Solar icon drawn by this package was compared pixel by pixel with Apple's SVG renderer drawing
the original Iconify SVG. Two differences are expected: `qr-code-{linear,broken,line-duotone}` (that renderer mishandles
the icon's mask; this package follows the SVG spec) and the dotted ring of `history-2-{linear,line-duotone}` (the dash
pattern starts at 3 o'clock, as in browsers).

## License

- Code: MIT (`LICENSE`).
- Pixelarticons: **Gerrit Halfmann, MIT**; keep its notice (`LICENSE-ICONS.md`).
- withicons Sticker: **Evergrow (with icons contributors), MIT**; keep its notice (`LICENSE-ICONS.md`).
- Vadivam: **Praveen Juge, MIT**; keep its notice (`LICENSE-ICONS.md`).
- Solar icons: **Solar by 480 Design, CC BY 4.0** (`LICENSE-ICONS.md`). Credit the authors when you ship the icons, for
  example in your app's acknowledgements: "Icons: Solar by 480 Design
  (https://www.figma.com/community/file/1166831539721848736), licensed under CC BY 4.0
  (https://creativecommons.org/licenses/by/4.0/)."
