// swift-tools-version:5.9
// SwiftPM reads Package.swift at the repository root. The Swift package itself lives in packages/swift; this manifest
// builds the same targets from there, so every product resolves from the repository URL:
//   .product(name: "SolarIcons", package: "icons-d2")   Solar icons by 480 Design (CC BY 4.0)
//   .product(name: "Pixelarticons", package: "icons-d2")  Pixelarticons by Gerrit Halfmann (MIT)
//   .product(name: "StickerIcons", package: "icons-d2")   withicons Sticker by Evergrow (MIT, multicolor)
//   .product(name: "VadivamIcons", package: "icons-d2")   Vadivam by Praveen Juge (MIT)
// Keep in step with packages/swift/Package.swift.
import PackageDescription

let package = Package(
    name: "icons-d2",
    platforms: [.iOS(.v15), .macOS(.v12), .tvOS(.v15), .watchOS(.v8), .visionOS(.v1)],
    products: [
        .library(name: "SolarIcons", targets: ["SolarIcons"]),
        .library(name: "Pixelarticons", targets: ["Pixelarticons"]),
        .library(name: "StickerIcons", targets: ["StickerIcons"]),
        .library(name: "VadivamIcons", targets: ["VadivamIcons"]),
    ],
    targets: [
        .target(name: "IconsD2Core", path: "packages/swift/Sources/IconsD2Core"),
        .target(name: "SolarIcons", dependencies: ["IconsD2Core"], path: "packages/swift/Sources/SolarIcons"),
        .target(name: "Pixelarticons", dependencies: ["IconsD2Core"], path: "packages/swift/Sources/Pixelarticons"),
        .target(name: "StickerIcons", dependencies: ["IconsD2Core"], path: "packages/swift/Sources/StickerIcons"),
        .target(name: "VadivamIcons", dependencies: ["IconsD2Core"], path: "packages/swift/Sources/VadivamIcons"),
    ]
)
