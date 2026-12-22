#if canImport(SwiftUI)
import IconsD2Core
import SwiftUI

/// A Pixelarticons icon as a SwiftUI view, drawn as vectors at any size.
///
/// ```swift
/// PixelarticonView(.home)                                       // 24 pt, current foreground style
/// PixelarticonView(.mugSolid, size: 48, color: .orange, label: "Coffee")
/// ```
///
/// Without `color` the icon uses the current foreground style (`.foregroundStyle(...)`, `.tint` in buttons, ...).
/// Without `label` it is hidden from VoiceOver, like a decorative image.
public struct PixelarticonView: View {
  let icon: Pixelarticon
  let size: CGFloat
  let color: Color?
  let label: String?

  /// - Parameters:
  ///   - icon: The icon, for example `.home` or `.mugSolid`.
  ///   - size: Width and height in points. Default 24; multiples of 24 keep the pixel grid crisp.
  ///   - color: Icon color. Default `nil`: the current foreground style.
  ///   - label: Accessibility label. With one the icon is an accessibility image; without, it is hidden.
  public init(_ icon: Pixelarticon, size: CGFloat = Pixelarticon.defaultSize, color: Color? = nil, label: String? = nil) {
    self.icon = icon
    self.size = size
    self.color = color
    self.label = label
  }

  public var body: some View {
    IconCanvasView(nodes: icon.nodes, size: size, color: color, strokeScale: 1, label: label)
  }
}

extension Image {
  /// A Pixelarticons icon as a template `Image`, for APIs that need an `Image` (tab items, `Label`, toolbars, menus).
  /// It is rendered once to a 3× bitmap and tints like an SF Symbol; prefer `PixelarticonView` elsewhere.
  ///
  /// - Parameters:
  ///   - size: Point size. Default 24.
  ///   - label: Accessibility label. Without one the image is decorative.
  public init(pixelarticon icon: Pixelarticon, size: CGFloat = Pixelarticon.defaultSize, label: String? = nil) {
    let scale: CGFloat = 3
    self = IconRenderer.templateImage(icon.cgImage(size: size, scale: scale), scale: scale, label: label)
  }
}
#endif
