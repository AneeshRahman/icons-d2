#if canImport(SwiftUI)
import IconsD2Core
import SwiftUI

/// A Vadivam icon as a SwiftUI view, drawn as vectors at any size.
///
/// ```swift
/// VadivamIconView(.bell)                                        // 24 pt, current foreground style
/// VadivamIconView(.bell, size: 32, color: .orange, strokeWidth: 1.5, label: "Notifications")
/// ```
///
/// Without `color` the icon uses the current foreground style (`.foregroundStyle(...)`, `.tint` in buttons, ...).
/// Without `label` it is hidden from VoiceOver, like a decorative image.
public struct VadivamIconView: View {
  let icon: VadivamIcon
  let size: CGFloat
  let color: Color?
  let strokeWidth: CGFloat
  let label: String?

  /// - Parameters:
  ///   - icon: The icon, for example `.bell`.
  ///   - size: Width and height in points. Default 24.
  ///   - color: Icon color. Default `nil`: the current foreground style.
  ///   - strokeWidth: Stroke width. Default 2; all strokes scale by `strokeWidth / 2`.
  ///   - label: Accessibility label. With one the icon is an accessibility image; without, it is hidden.
  public init(
    _ icon: VadivamIcon,
    size: CGFloat = VadivamIcon.defaultSize,
    color: Color? = nil,
    strokeWidth: CGFloat = VadivamIcon.defaultStrokeWidth,
    label: String? = nil
  ) {
    self.icon = icon
    self.size = size
    self.color = color
    self.strokeWidth = strokeWidth
    self.label = label
  }

  public var body: some View {
    IconCanvasView(nodes: icon.nodes, size: size, color: color, strokeScale: VadivamIcon.strokeScale(strokeWidth), label: label)
  }
}

extension Image {
  /// A Vadivam icon as a template `Image`, for APIs that need an `Image` (tab items, `Label`, toolbars, menus).
  /// It is rendered once to a 3× bitmap and tints like an SF Symbol; prefer `VadivamIconView` elsewhere.
  ///
  /// - Parameters:
  ///   - size: Point size. Default 24.
  ///   - strokeWidth: Stroke width. Default 2.
  ///   - label: Accessibility label. Without one the image is decorative.
  public init(vadivam icon: VadivamIcon, size: CGFloat = VadivamIcon.defaultSize, strokeWidth: CGFloat = VadivamIcon.defaultStrokeWidth, label: String? = nil) {
    let scale: CGFloat = 3
    self = IconRenderer.templateImage(icon.cgImage(size: size, scale: scale, strokeWidth: strokeWidth), scale: scale, label: label)
  }
}
#endif
