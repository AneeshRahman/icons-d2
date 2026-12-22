#if os(iOS) || os(tvOS) || os(visionOS)
import IconsD2Core
import UIKit

extension StickerIcon {
  /// The icon as a `UIImage` for UIKit (`UIImageView`, `UIButton`, bar items), in its own colors
  /// (`.alwaysOriginal`, so `tintColor` never replaces them). Set `accessibilityLabel` on the view that shows it.
  ///
  /// - Parameters:
  ///   - size: Point size. Default 24.
  ///   - strokeWidth: Width of the colored line. Default 2.
  public func uiImage(size: CGFloat = StickerIcon.defaultSize, strokeWidth: CGFloat = StickerIcon.defaultStrokeWidth) -> UIImage {
    IconRenderer.uiImage(nodes, size: size, color: nil, strokeScale: StickerIcon.strokeScale(strokeWidth), template: false)
  }
}
#endif

#if os(macOS)
import AppKit
import IconsD2Core

extension StickerIcon {
  /// The icon as an `NSImage` for AppKit, in its own colors (never a template). It redraws as vectors at every
  /// resolution.
  ///
  /// - Parameters:
  ///   - size: Point size. Default 24.
  ///   - strokeWidth: Width of the colored line. Default 2.
  public func nsImage(size: CGFloat = StickerIcon.defaultSize, strokeWidth: CGFloat = StickerIcon.defaultStrokeWidth) -> NSImage {
    IconRenderer.nsImage(nodes, size: size, color: nil, strokeScale: StickerIcon.strokeScale(strokeWidth), template: false)
  }
}
#endif
