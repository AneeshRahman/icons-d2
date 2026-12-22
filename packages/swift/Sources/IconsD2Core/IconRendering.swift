// IconsD2Core renderers: Core Graphics, UIKit/AppKit images and the SwiftUI canvas, shared by every icon set.
// `strokeScale` is the requested stroke width divided by the set's native one (Solar 1.5, Sticker 2).
// Shapes with a fixed paint (multicolor sets) draw in that color; every other shape draws in the caller's color.
import CoreGraphics
import Foundation

package enum IconRenderer {
  /// Every icon set draws in a 24×24 canvas.
  package static let canvasSize: CGFloat = 24

  /// Draws `nodes` into `rect` (scaled to fit, centered) of a top-left-origin context, clipped to the 24×24 canvas.
  package static func draw(_ nodes: [IconNode], in context: CGContext, rect: CGRect, color: CGColor, strokeScale: CGFloat) {
    let scale = min(rect.width, rect.height) / canvasSize
    guard scale > 0 else { return }
    context.saveGState()
    context.translateBy(x: rect.midX - 12 * scale, y: rect.midY - 12 * scale)
    context.scaleBy(x: scale, y: scale)
    context.clip(to: CGRect(x: 0, y: 0, width: 24, height: 24))
    context.setFillColor(color)
    context.setStrokeColor(color)
    context.setMiterLimit(4)
    drawNodes(nodes, in: context, strokeScale: strokeScale)
    context.restoreGState()
  }

  /// Renders `nodes` to a bitmap of `size × scale` pixels.
  package static func cgImage(_ nodes: [IconNode], size: CGFloat, scale: CGFloat, color: CGColor, strokeScale: CGFloat) -> CGImage? {
    let pixels = max(1, Int((size * scale).rounded(.up)))
    let space = CGColorSpace(name: CGColorSpace.sRGB) ?? CGColorSpaceCreateDeviceRGB()
    guard
      let context = CGContext(
        data: nil, width: pixels, height: pixels, bitsPerComponent: 8, bytesPerRow: 0, space: space,
        bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)
    else { return nil }
    context.translateBy(x: 0, y: CGFloat(pixels))
    context.scaleBy(x: 1, y: -1)
    draw(nodes, in: context, rect: CGRect(x: 0, y: 0, width: CGFloat(pixels), height: CGFloat(pixels)), color: color, strokeScale: strokeScale)
    return context.makeImage()
  }

  private static func drawNodes(_ nodes: [IconNode], in context: CGContext, strokeScale: CGFloat) {
    for node in nodes {
      switch node {
      case let .group(opacity, clip, clipEvenOdd, children):
        context.saveGState()
        if let clip {
          context.addPath(clip.cgPath())
          context.clip(using: clipEvenOdd ? .evenOdd : .winding)
        }
        if opacity < 1 {
          context.setAlpha(CGFloat(opacity))
          context.beginTransparencyLayer(auxiliaryInfo: nil)
          drawNodes(children, in: context, strokeScale: strokeScale)
          context.endTransparencyLayer()
        } else {
          drawNodes(children, in: context, strokeScale: strokeScale)
        }
        context.restoreGState()
      case let .fill(shape, alpha, evenOdd, paint):
        context.saveGState()
        if alpha < 1 { context.setAlpha(CGFloat(alpha)) }
        if let paint { context.setFillColor(paint.cgColor) }
        context.addPath(shape.cgPath())
        context.fillPath(using: evenOdd ? .evenOdd : .winding)
        context.restoreGState()
      case let .stroke(shape, alpha, width, cap, join, paint):
        context.saveGState()
        if alpha < 1 { context.setAlpha(CGFloat(alpha)) }
        if let paint { context.setStrokeColor(paint.cgColor) }
        context.setLineWidth(CGFloat(width) * strokeScale)
        context.setLineCap(cap == 1 ? .round : cap == 2 ? .square : .butt)
        context.setLineJoin(join == 1 ? .round : join == 2 ? .bevel : .miter)
        context.addPath(shape.cgPath())
        context.strokePath()
        context.restoreGState()
      }
    }
  }
}

#if os(iOS) || os(tvOS) || os(visionOS)
import UIKit

extension IconRenderer {
  /// A template image without `color`, an original-color image with one. Multicolor icons pass `template: false` so
  /// their own colors are never replaced by the tint.
  package static func uiImage(_ nodes: [IconNode], size: CGFloat, color: UIColor?, strokeScale: CGFloat, template: Bool = true) -> UIImage {
    let renderer = UIGraphicsImageRenderer(size: CGSize(width: size, height: size))
    let image = renderer.image { context in
      draw(nodes, in: context.cgContext, rect: CGRect(x: 0, y: 0, width: size, height: size), color: (color ?? .black).cgColor, strokeScale: strokeScale)
    }
    return image.withRenderingMode(color == nil && template ? .alwaysTemplate : .alwaysOriginal)
  }
}
#endif

#if os(macOS)
import AppKit

extension IconRenderer {
  /// A vector `NSImage` (redrawn at every resolution); a template image without `color` (unless `template: false`).
  package static func nsImage(_ nodes: [IconNode], size: CGFloat, color: NSColor?, strokeScale: CGFloat, template: Bool = true) -> NSImage {
    let cgColor = (color ?? .black).cgColor
    let image = NSImage(size: NSSize(width: size, height: size), flipped: true) { rect in
      guard let context = NSGraphicsContext.current?.cgContext else { return false }
      draw(nodes, in: context, rect: rect, color: cgColor, strokeScale: strokeScale)
      return true
    }
    image.isTemplate = color == nil && template
    return image
  }
}
#endif

#if canImport(SwiftUI)
import SwiftUI

/// The SwiftUI view behind every icon view (`SolarIconView`, `StickerIconView`, ...): a `Canvas` that draws the nodes as vectors.
package struct IconCanvasView: View {
  let nodes: [IconNode]
  let size: CGFloat
  let color: Color?
  let strokeScale: CGFloat
  let label: String?

  package init(nodes: [IconNode], size: CGFloat, color: Color?, strokeScale: CGFloat, label: String?) {
    self.nodes = nodes
    self.size = size
    self.color = color
    self.strokeScale = strokeScale
    self.label = label
  }

  @ViewBuilder package var body: some View {
    if let label {
      canvas
        .accessibilityElement()
        .accessibilityLabel(Text(label))
        .accessibilityAddTraits(.isImage)
    } else {
      canvas.accessibilityHidden(true)
    }
  }

  private var canvas: some View {
    let nodes = nodes
    let shading: GraphicsContext.Shading = color.map { .color($0) } ?? .foreground
    let strokeScale = strokeScale
    return Canvas { context, canvasSize in
      let scale = min(canvasSize.width, canvasSize.height) / IconRenderer.canvasSize
      context.translateBy(x: canvasSize.width / 2 - 12 * scale, y: canvasSize.height / 2 - 12 * scale)
      context.scaleBy(x: scale, y: scale)
      context.clip(to: Path(CGRect(x: 0, y: 0, width: 24, height: 24)))
      IconSwiftUIRenderer.draw(nodes, in: &context, shading: shading, strokeScale: strokeScale)
    }
    .frame(width: size, height: size)
  }
}

enum IconSwiftUIRenderer {
  static func shadingFor(_ paint: IconPaint) -> GraphicsContext.Shading {
    .color(Color(.sRGB, red: Double(paint.red), green: Double(paint.green), blue: Double(paint.blue)))
  }

  static func draw(_ nodes: [IconNode], in context: inout GraphicsContext, shading: GraphicsContext.Shading, strokeScale: CGFloat) {
    for node in nodes {
      var layer = context
      switch node {
      case let .group(opacity, clip, clipEvenOdd, children):
        if let clip { layer.clip(to: Path(clip.cgPath()), style: FillStyle(eoFill: clipEvenOdd)) }
        if opacity < 1 {
          layer.opacity *= Double(opacity)
          layer.drawLayer { inner in
            inner.opacity = 1
            draw(children, in: &inner, shading: shading, strokeScale: strokeScale)
          }
        } else {
          draw(children, in: &layer, shading: shading, strokeScale: strokeScale)
        }
      case let .fill(shape, alpha, evenOdd, paint):
        layer.opacity *= Double(alpha)
        layer.fill(Path(shape.cgPath()), with: paint.map(shadingFor) ?? shading, style: FillStyle(eoFill: evenOdd))
      case let .stroke(shape, alpha, width, cap, join, paint):
        layer.opacity *= Double(alpha)
        let style = StrokeStyle(
          lineWidth: CGFloat(width) * strokeScale,
          lineCap: cap == 1 ? .round : cap == 2 ? .square : .butt,
          lineJoin: join == 1 ? .round : join == 2 ? .bevel : .miter,
          miterLimit: 4)
        layer.stroke(Path(shape.cgPath()), with: paint.map(shadingFor) ?? shading, style: style)
      }
    }
  }
}

extension IconRenderer {
  /// A template `Image` from a 3× bitmap of the icon, for APIs that need an `Image` (tab items, `Label`, toolbars).
  /// Multicolor icons pass `template: false` to keep their colors (`.original`).
  package static func templateImage(_ cgImage: CGImage?, scale: CGFloat, label: String?, template: Bool = true) -> Image {
    guard let cgImage else { return Image(systemName: "questionmark.square.dashed") }
    let image = label.map { Image(cgImage, scale: scale, label: Text($0)) } ?? Image(decorative: cgImage, scale: scale)
    return image.renderingMode(template ? .template : .original)
  }
}
#endif
