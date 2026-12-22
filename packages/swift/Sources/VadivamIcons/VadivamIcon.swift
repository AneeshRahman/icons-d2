// VadivamIcons: Vadivam icons by Praveen Juge (MIT), drawn natively with Core Graphics and SwiftUI.
// The static members (`VadivamIcon.bell`, ...) live in Generated/, written by scripts/targets/swift.mjs.
// Parsing and drawing are shared with the other icon modules (IconsD2Core, internal to this package).
import CoreGraphics
import Foundation
import IconsD2Core

/// One Vadivam icon. Use the generated static members: `VadivamIcon.bell`, `VadivamIcon.house`, ...
///
/// Every Vadivam icon is an outline drawn with round-cap strokes on a 24×24 canvas. Nothing is parsed until the icon
/// is first drawn; parsed icons are kept in a small cache.
public struct VadivamIcon: Hashable, Sendable {
  /// Vadivam's native stroke width. Every stroke scales relative to it.
  public static let defaultStrokeWidth: CGFloat = 2
  /// Vadivam's native canvas: 24×24 points.
  public static let defaultSize: CGFloat = 24

  /// Iconify name, for example `"bell"`.
  public let name: String
  let data: StaticString

  /// Creates an icon from generated vector data. You normally use the generated static members instead; the data
  /// format is internal to this package and may change between versions.
  public init(name: String, data: StaticString) {
    self.name = name
    self.data = data
  }

  /// Whether the icon is drawn with strokes, so `strokeWidth` changes it. Always true for Vadivam.
  public var isStroked: Bool { true }

  public static func == (lhs: VadivamIcon, rhs: VadivamIcon) -> Bool { lhs.name == rhs.name }
  public func hash(into hasher: inout Hasher) { hasher.combine(name) }

  private static let cache = IconNodeCache()

  /// Parsed drawing nodes (cached).
  var nodes: [IconNode] { VadivamIcon.cache.nodes(name: name, data: data) }

  static func strokeScale(_ strokeWidth: CGFloat) -> CGFloat { strokeWidth / defaultStrokeWidth }
}

// MARK: - Core Graphics

extension VadivamIcon {
  /// Draws the icon into `rect` (scaled to fit, centered) of a context whose origin is top-left with y pointing down
  /// (UIKit contexts, flipped AppKit contexts). Clipped to the icon's 24×24 canvas.
  ///
  /// - Parameters:
  ///   - color: Stroke color.
  ///   - strokeWidth: Stroke width in canvas units (default 2); every stroke scales by `strokeWidth / 2`.
  public func draw(in context: CGContext, rect: CGRect, color: CGColor, strokeWidth: CGFloat = VadivamIcon.defaultStrokeWidth) {
    IconRenderer.draw(nodes, in: context, rect: rect, color: color, strokeScale: VadivamIcon.strokeScale(strokeWidth))
  }

  /// Renders the icon to a bitmap of `size × scale` pixels.
  public func cgImage(
    size: CGFloat = VadivamIcon.defaultSize,
    scale: CGFloat = 1,
    color: CGColor = CGColor(red: 0, green: 0, blue: 0, alpha: 1),
    strokeWidth: CGFloat = VadivamIcon.defaultStrokeWidth
  ) -> CGImage? {
    IconRenderer.cgImage(nodes, size: size, scale: scale, color: color, strokeScale: VadivamIcon.strokeScale(strokeWidth))
  }
}
