// SolarIcons: Solar icons by 480 Design (CC BY 4.0), drawn natively with Core Graphics and SwiftUI.
// The static members (`SolarIcon.bellLinear`, ...) live in Generated/, written by scripts/targets/swift.mjs.
// Parsing and drawing are shared with the Pixelarticons and StickerIcons modules (IconsD2Core, internal to this package).
import CoreGraphics
import Foundation
import IconsD2Core

/// One Solar icon. Use the generated static members: `SolarIcon.bellLinear`, `SolarIcon.homeBold`, ...
///
/// An icon is a name plus compact vector data (absolute path data in a 24×24 canvas). Nothing is parsed until the
/// icon is first drawn; parsed icons are kept in a small cache.
public struct SolarIcon: Hashable, Sendable {
  /// Solar's native stroke width. Stroked styles (Linear, Line Duotone, Broken) scale their strokes relative to it.
  public static let defaultStrokeWidth: CGFloat = 1.5
  /// Solar's native canvas: 24×24 points.
  public static let defaultSize: CGFloat = 24

  /// Iconify name, for example `"bell-linear"`.
  public let name: String
  let data: StaticString

  /// Creates an icon from generated vector data. You normally use the generated static members instead; the data
  /// format is internal to this package and may change between versions.
  public init(name: String, data: StaticString) {
    self.name = name
    self.data = data
  }

  /// Whether the icon is drawn with strokes, so `strokeWidth` changes it (Linear, Line Duotone and Broken styles).
  public var isStroked: Bool {
    name.hasSuffix("-linear") || name.hasSuffix("-line-duotone") || name.hasSuffix("-broken")
  }

  public static func == (lhs: SolarIcon, rhs: SolarIcon) -> Bool { lhs.name == rhs.name }
  public func hash(into hasher: inout Hasher) { hasher.combine(name) }

  private static let cache = IconNodeCache()

  /// Parsed drawing nodes (cached).
  var nodes: [IconNode] { SolarIcon.cache.nodes(name: name, data: data) }

  static func strokeScale(_ strokeWidth: CGFloat) -> CGFloat { strokeWidth / defaultStrokeWidth }
}

// MARK: - Core Graphics

extension SolarIcon {
  /// Draws the icon into `rect` (scaled to fit, centered) of a context whose origin is top-left with y pointing down
  /// (UIKit contexts, flipped AppKit contexts). Clipped to the icon's 24×24 canvas.
  ///
  /// - Parameters:
  ///   - color: Fill and stroke color. Duotone halves keep their own opacity on top of it.
  ///   - strokeWidth: Stroke width in canvas units (default 1.5); every stroke scales by `strokeWidth / 1.5`.
  ///     Filled styles have no strokes and ignore it.
  public func draw(in context: CGContext, rect: CGRect, color: CGColor, strokeWidth: CGFloat = SolarIcon.defaultStrokeWidth) {
    IconRenderer.draw(nodes, in: context, rect: rect, color: color, strokeScale: SolarIcon.strokeScale(strokeWidth))
  }

  /// Renders the icon to a bitmap of `size × scale` pixels.
  public func cgImage(
    size: CGFloat = SolarIcon.defaultSize,
    scale: CGFloat = 1,
    color: CGColor = CGColor(red: 0, green: 0, blue: 0, alpha: 1),
    strokeWidth: CGFloat = SolarIcon.defaultStrokeWidth
  ) -> CGImage? {
    IconRenderer.cgImage(nodes, size: size, scale: scale, color: color, strokeScale: SolarIcon.strokeScale(strokeWidth))
  }
}
