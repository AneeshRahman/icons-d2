// Pixelarticons: Pixelarticons by Gerrit Halfmann (MIT), drawn natively with Core Graphics and SwiftUI.
// The static members (`Pixelarticon.home`, `Pixelarticon.mugSolid`, ...) live in Generated/, written by
// scripts/targets/swift.mjs. Parsing and drawing are shared with the other icon modules (IconsD2Core).
import CoreGraphics
import Foundation
import IconsD2Core

/// One Pixelarticons icon. Use the generated static members: `Pixelarticon.home`, `Pixelarticon.homeSharp`,
/// `Pixelarticon.mugSolid`, ...
///
/// Pixelarticons are filled shapes on a 24-unit pixel grid: multiples of 24 points keep every pixel crisp, and there
/// is no stroke width to change. Nothing is parsed until the icon is first drawn; parsed icons are kept in a small cache.
public struct Pixelarticon: Hashable, Sendable {
  /// Pixelarticons' native canvas: 24×24 points.
  public static let defaultSize: CGFloat = 24

  /// Iconify name, for example `"home"`, `"home-sharp"` or `"mug-solid"`.
  public let name: String
  let data: StaticString

  /// Creates an icon from generated vector data. You normally use the generated static members instead; the data
  /// format is internal to this package and may change between versions.
  public init(name: String, data: StaticString) {
    self.name = name
    self.data = data
  }

  public static func == (lhs: Pixelarticon, rhs: Pixelarticon) -> Bool { lhs.name == rhs.name }
  public func hash(into hasher: inout Hasher) { hasher.combine(name) }

  private static let cache = IconNodeCache()

  /// Parsed drawing nodes (cached).
  var nodes: [IconNode] { Pixelarticon.cache.nodes(name: name, data: data) }
}

// MARK: - Core Graphics

extension Pixelarticon {
  /// Draws the icon into `rect` (scaled to fit, centered) of a context whose origin is top-left with y pointing down
  /// (UIKit contexts, flipped AppKit contexts). Clipped to the icon's 24×24 canvas.
  ///
  /// - Parameter color: Fill color. The few translucent parts keep their own opacity on top of it.
  public func draw(in context: CGContext, rect: CGRect, color: CGColor) {
    IconRenderer.draw(nodes, in: context, rect: rect, color: color, strokeScale: 1)
  }

  /// Renders the icon to a bitmap of `size × scale` pixels.
  public func cgImage(
    size: CGFloat = Pixelarticon.defaultSize,
    scale: CGFloat = 1,
    color: CGColor = CGColor(red: 0, green: 0, blue: 0, alpha: 1)
  ) -> CGImage? {
    IconRenderer.cgImage(nodes, size: size, scale: scale, color: color, strokeScale: 1)
  }
}
