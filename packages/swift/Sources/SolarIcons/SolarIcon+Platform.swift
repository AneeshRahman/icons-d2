#if os(iOS) || os(tvOS) || os(visionOS)
import IconsD2Core
import UIKit

extension SolarIcon {
  /// The icon as a `UIImage` for UIKit (`UIImageView`, `UIButton`, bar items).
  ///
  /// Without `color` the image is a template (`.alwaysTemplate`), so it takes the view's `tintColor`; with a color it
  /// is drawn in that color (`.alwaysOriginal`). Set `accessibilityLabel` on the view that shows it.
  ///
  /// - Parameters:
  ///   - size: Point size. Default 24.
  ///   - color: Fixed color, or `nil` (default) for a template image.
  ///   - strokeWidth: Stroke width for the stroked styles. Default 1.5.
  public func uiImage(size: CGFloat = SolarIcon.defaultSize, color: UIColor? = nil, strokeWidth: CGFloat = SolarIcon.defaultStrokeWidth) -> UIImage {
    IconRenderer.uiImage(nodes, size: size, color: color, strokeScale: SolarIcon.strokeScale(strokeWidth))
  }
}
#endif

#if os(macOS)
import AppKit
import IconsD2Core

extension SolarIcon {
  /// The icon as an `NSImage` for AppKit. It redraws as vectors at every resolution.
  ///
  /// Without `color` the image is a template (`isTemplate`), so controls tint it; with a color it is drawn in it.
  ///
  /// - Parameters:
  ///   - size: Point size. Default 24.
  ///   - color: Fixed color, or `nil` (default) for a template image.
  ///   - strokeWidth: Stroke width for the stroked styles. Default 1.5.
  public func nsImage(size: CGFloat = SolarIcon.defaultSize, color: NSColor? = nil, strokeWidth: CGFloat = SolarIcon.defaultStrokeWidth) -> NSImage {
    IconRenderer.nsImage(nodes, size: size, color: color, strokeScale: SolarIcon.strokeScale(strokeWidth))
  }
}
#endif
