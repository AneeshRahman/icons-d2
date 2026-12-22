#if canImport(SwiftUI)
import IconsD2Core
import SwiftUI

/// A withicons Sticker icon as a SwiftUI view, drawn as vectors at any size in the icon's own colors.
///
/// ```swift
/// StickerIconView(.home)                                  // 24 pt
/// StickerIconView(.home, size: 48, label: "Home")
/// StickerIconView(.home, size: 48, strokeWidth: 2.5)      // bolder line and outline
/// ```
///
/// The foreground style and tint do not recolor it; use `.opacity(...)` to fade it.
/// Without `label` it is hidden from VoiceOver, like a decorative image.
public struct StickerIconView: View {
  let icon: StickerIcon
  let size: CGFloat
  let strokeWidth: CGFloat
  let label: String?

  /// - Parameters:
  ///   - icon: The icon, for example `.home`.
  ///   - size: Width and height in points. Default 24.
  ///   - strokeWidth: Width of the colored line. Default 2; all strokes scale by `strokeWidth / 2`.
  ///   - label: Accessibility label. With one the icon is an accessibility image; without, it is hidden.
  public init(
    _ icon: StickerIcon,
    size: CGFloat = StickerIcon.defaultSize,
    strokeWidth: CGFloat = StickerIcon.defaultStrokeWidth,
    label: String? = nil
  ) {
    self.icon = icon
    self.size = size
    self.strokeWidth = strokeWidth
    self.label = label
  }

  public var body: some View {
    IconCanvasView(nodes: icon.nodes, size: size, color: .black, strokeScale: StickerIcon.strokeScale(strokeWidth), label: label)
  }
}

extension Image {
  /// A withicons Sticker icon as an `Image` in its own colors (`.original` rendering), for APIs that need an `Image`
  /// (tab items, `Label`, toolbars, menus). It is rendered once to a 3× bitmap; prefer `StickerIconView` elsewhere.
  ///
  /// - Parameters:
  ///   - size: Point size. Default 24.
  ///   - strokeWidth: Width of the colored line. Default 2.
  ///   - label: Accessibility label. Without one the image is decorative.
  public init(stickerIcon icon: StickerIcon, size: CGFloat = StickerIcon.defaultSize, strokeWidth: CGFloat = StickerIcon.defaultStrokeWidth, label: String? = nil) {
    let scale: CGFloat = 3
    self = IconRenderer.templateImage(icon.cgImage(size: size, scale: scale, strokeWidth: strokeWidth), scale: scale, label: label, template: false)
  }
}
#endif
