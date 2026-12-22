// swift-tools-version:5.9
// Icons for SwiftUI, UIKit and AppKit, one library per icon set:
//   SolarIcons   Solar icons by 480 Design (CC BY 4.0)       import SolarIcons   SolarIconView(.bellLinear)
//   Pixelarticons  Pixelarticons by Gerrit Halfmann (MIT)    import Pixelarticons  PixelarticonView(.home)
//   StickerIcons   withicons Sticker by Evergrow (MIT)       import StickerIcons   StickerIconView(.home)
//   VadivamIcons   Vadivam by Praveen Juge (MIT)             import VadivamIcons   VadivamIconView(.bell)
// All share the parser and renderers in IconsD2Core (an internal target, not a product).
// Sources/*/Generated is written by scripts/targets/swift.mjs (node scripts/generate-icons.mjs swift).
// Keep in step with the root Package.swift, which builds the same targets for installs from the repository URL.
import PackageDescription

let package = Package(
  name: "SolarIcons",
  platforms: [.iOS(.v15), .macOS(.v12), .tvOS(.v15), .watchOS(.v8), .visionOS(.v1)],
  products: [
    .library(name: "SolarIcons", targets: ["SolarIcons"]),
    .library(name: "Pixelarticons", targets: ["Pixelarticons"]),
    .library(name: "StickerIcons", targets: ["StickerIcons"]),
    .library(name: "VadivamIcons", targets: ["VadivamIcons"]),
  ],
  targets: [
    .target(name: "IconsD2Core", path: "Sources/IconsD2Core"),
    .target(name: "SolarIcons", dependencies: ["IconsD2Core"], path: "Sources/SolarIcons"),
    .target(name: "Pixelarticons", dependencies: ["IconsD2Core"], path: "Sources/Pixelarticons"),
    .target(name: "StickerIcons", dependencies: ["IconsD2Core"], path: "Sources/StickerIcons"),
    .target(name: "VadivamIcons", dependencies: ["IconsD2Core"], path: "Sources/VadivamIcons"),
  ]
)
