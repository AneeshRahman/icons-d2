// StickerIcons: withicons Sticker by Evergrow (MIT), drawn natively with Core Graphics and SwiftUI.
// The static members (`StickerIcon.home`, ...) live in Generated/, written by scripts/targets/swift.mjs. Parsing and
// drawing are shared with the other icon modules (IconsD2Core).
import CoreGraphics
import Foundation
import IconsD2Core

/// One withicons Sticker icon. Use the generated static members: `StickerIcon.home`, `StickerIcon.search`, ...
///
/// Sticker icons are multicolor: each carries its own palette (dark outline, colored line, white fill, shine, soft
/// shadow, sparkles), so there is no color parameter and images are never templates. Nothing is parsed until the icon
/// is first drawn; parsed icons are kept in a small cache.
public struct StickerIcon: Hashable, Sendable {
  /// Width of the colored line. The outline (3.1) and the shine (0.64) scale with it.
  public static let defaultStrokeWidth: CGFloat = 2
  /// The native canvas: 24×24 points.
  public static let defaultSize: CGFloat = 24

  /// Iconify name, for example `"home"`.
  public let name: String
  let data: StaticString

  /// Creates an icon from generated vector data. You normally use the generated static members instead; the data
  /// format is internal to this package and may change between versions.
  public init(name: String, data: StaticString) {
    self.name = name
    self.data = data
  }

  /// Whether the icon is drawn with strokes, so `strokeWidth` changes it.
  public var isStroked: Bool { IconParser.hasStrokes(data) }

  public static func == (lhs: StickerIcon, rhs: StickerIcon) -> Bool { lhs.name == rhs.name }
  public func hash(into hasher: inout Hasher) { hasher.combine(name) }

  private static let cache = IconNodeCache()

  /// Parsed drawing nodes (cached).
  var nodes: [IconNode] { StickerIcon.cache.nodes(name: name, data: data) }

  static func strokeScale(_ strokeWidth: CGFloat) -> CGFloat { strokeWidth / defaultStrokeWidth }

  /// Every shape has its own color; this one only fills in for a shape without one (there are none today).
  static let fallbackColor = CGColor(srgbRed: 0, green: 0, blue: 0, alpha: 1)
}

// MARK: - Core Graphics

extension StickerIcon {
  /// Draws the icon in its own colors into `rect` (scaled to fit, centered) of a context whose origin is top-left
  /// with y pointing down (UIKit contexts, flipped AppKit contexts). Clipped to the icon's 24×24 canvas.
  ///
  /// - Parameter strokeWidth: Width of the colored line in canvas units (default 2); every stroke scales by
  ///   `strokeWidth / 2`.
  public func draw(in context: CGContext, rect: CGRect, strokeWidth: CGFloat = StickerIcon.defaultStrokeWidth) {
    IconRenderer.draw(nodes, in: context, rect: rect, color: StickerIcon.fallbackColor, strokeScale: StickerIcon.strokeScale(strokeWidth))
  }

  /// Renders the icon in its own colors to a bitmap of `size × scale` pixels.
  public func cgImage(size: CGFloat = StickerIcon.defaultSize, scale: CGFloat = 1, strokeWidth: CGFloat = StickerIcon.defaultStrokeWidth) -> CGImage? {
    IconRenderer.cgImage(nodes, size: size, scale: scale, color: StickerIcon.fallbackColor, strokeScale: StickerIcon.strokeScale(strokeWidth))
  }
}
