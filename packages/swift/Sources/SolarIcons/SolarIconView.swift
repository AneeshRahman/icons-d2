#if canImport(SwiftUI)
import IconsD2Core
import SwiftUI

/// A Solar icon as a SwiftUI view, drawn as vectors at any size.
///
/// ```swift
/// SolarIconView(.bellLinear)                                   // 24 pt, current foreground style
/// SolarIconView(.bellLinear, size: 32, color: .orange, strokeWidth: 2, label: "Notifications")
/// ```
///
/// Without `color` the icon uses the current foreground style (`.foregroundStyle(...)`, `.tint` in buttons, ...).
/// Without `label` it is hidden from VoiceOver, like a decorative image.
public struct SolarIconView: View {
  let icon: SolarIcon
  let size: CGFloat
  let color: Color?
  let strokeWidth: CGFloat
  let label: String?

  /// - Parameters:
  ///   - icon: The icon, for example `.bellLinear`.
  ///   - size: Width and height in points. Default 24.
  ///   - color: Icon color. Default `nil`: the current foreground style.
  ///   - strokeWidth: Stroke width for the stroked styles (Linear, Line Duotone, Broken). Default 1.5; all strokes
  ///     scale by `strokeWidth / 1.5`. Filled styles ignore it.
  ///   - label: Accessibility label. With one the icon is an accessibility image; without, it is hidden.
  public init(
    _ icon: SolarIcon,
    size: CGFloat = SolarIcon.defaultSize,
    color: Color? = nil,
    strokeWidth: CGFloat = SolarIcon.defaultStrokeWidth,
    label: String? = nil
  ) {
    self.icon = icon
    self.size = size
    self.color = color
    self.strokeWidth = strokeWidth
    self.label = label
  }

  public var body: some View {
    IconCanvasView(nodes: icon.nodes, size: size, color: color, strokeScale: SolarIcon.strokeScale(strokeWidth), label: label)
  }
}

extension Image {
  /// A Solar icon as a template `Image`, for APIs that need an `Image` (tab items, `Label`, toolbars, menus).
  /// It is rendered once to a 3× bitmap and tints like an SF Symbol; prefer `SolarIconView` elsewhere.
  ///
  /// - Parameters:
  ///   - size: Point size. Default 24.
  ///   - strokeWidth: Stroke width for the stroked styles. Default 1.5.
  ///   - label: Accessibility label. Without one the image is decorative.
  public init(solar icon: SolarIcon, size: CGFloat = SolarIcon.defaultSize, strokeWidth: CGFloat = SolarIcon.defaultStrokeWidth, label: String? = nil) {
    let scale: CGFloat = 3
    self = IconRenderer.templateImage(icon.cgImage(size: size, scale: scale, strokeWidth: strokeWidth), scale: scale, label: label)
  }
}
#endif
