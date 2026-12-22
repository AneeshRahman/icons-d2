#if os(iOS) || os(tvOS) || os(visionOS)
import IconsD2Core
import UIKit

extension VadivamIcon {
  /// The icon as a `UIImage` for UIKit (`UIImageView`, `UIButton`, bar items).
  ///
  /// Without `color` the image is a template (`.alwaysTemplate`), so it takes the view's `tintColor`; with a color it
  /// is drawn in that color (`.alwaysOriginal`). Set `accessibilityLabel` on the view that shows it.
  ///
  /// - Parameters:
  ///   - size: Point size. Default 24.
  ///   - color: Fixed color, or `nil` (default) for a template image.
  ///   - strokeWidth: Stroke width. Default 2.
  public func uiImage(size: CGFloat = VadivamIcon.defaultSize, color: UIColor? = nil, strokeWidth: CGFloat = VadivamIcon.defaultStrokeWidth) -> UIImage {
    IconRenderer.uiImage(nodes, size: size, color: color, strokeScale: VadivamIcon.strokeScale(strokeWidth))
  }
}
#endif

#if os(macOS)
import AppKit
import IconsD2Core

extension VadivamIcon {
  /// The icon as an `NSImage` for AppKit. It redraws as vectors at every resolution.
  ///
  /// Without `color` the image is a template (`isTemplate`), so controls tint it; with a color it is drawn in it.
  ///
  /// - Parameters:
  ///   - size: Point size. Default 24.
  ///   - color: Fixed color, or `nil` (default) for a template image.
  ///   - strokeWidth: Stroke width. Default 2.
  public func nsImage(size: CGFloat = VadivamIcon.defaultSize, color: NSColor? = nil, strokeWidth: CGFloat = VadivamIcon.defaultStrokeWidth) -> NSImage {
    IconRenderer.nsImage(nodes, size: size, color: color, strokeScale: VadivamIcon.strokeScale(strokeWidth))
  }
}
#endif
