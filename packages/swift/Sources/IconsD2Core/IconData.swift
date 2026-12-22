// IconsD2Core: the vector data format, parser and renderers shared by every icon module (SolarIcons,
// Pixelarticons, StickerIcons). Everything here has `package` access: apps import an icon module, never this one.
import CoreGraphics
import Foundation

// MARK: - Model

/// Absolute path in the 24×24 canvas. Verbs: 0 move (1 point), 1 line (1 point), 2 cubic (3 points), 3 close.
package struct IconShape: Sendable {
  var verbs: [UInt8] = []
  var coords: [Float] = []

  package func cgPath(_ transform: CGAffineTransform = .identity) -> CGPath {
    let path = CGMutablePath()
    var i = 0
    func point() -> CGPoint {
      defer { i += 2 }
      return CGPoint(x: CGFloat(coords[i]), y: CGFloat(coords[i + 1]))
    }
    for verb in verbs {
      switch verb {
      case 0: path.move(to: point(), transform: transform)
      case 1: path.addLine(to: point(), transform: transform)
      case 2:
        let c1 = point()
        let c2 = point()
        let end = point()
        path.addCurve(to: end, control1: c1, control2: c2, transform: transform)
      default: path.closeSubpath()
      }
    }
    return path
  }
}

/// A fixed sRGB color baked into the artwork (multicolor sets). Single-color icons have none and draw in the caller's color.
package struct IconPaint: Sendable, Equatable {
  package let red: Float
  package let green: Float
  package let blue: Float

  package var cgColor: CGColor {
    CGColor(srgbRed: CGFloat(red), green: CGFloat(green), blue: CGFloat(blue), alpha: 1)
  }
}

/// A drawing node. Groups composite their children as one layer (for opacity) and may clip them.
/// `paint` is nil when the shape draws in the caller's color.
package indirect enum IconNode: Sendable {
  case group(opacity: Float, clip: IconShape?, clipEvenOdd: Bool, children: [IconNode])
  case fill(IconShape, alpha: Float, evenOdd: Bool, paint: IconPaint?)
  case stroke(IconShape, alpha: Float, width: Float, cap: UInt8, join: UInt8, paint: IconPaint?)
}

// MARK: - Parser

/// Data grammar (ASCII, numbers separated by spaces or a leading minus), written by scripts/targets/swift.mjs:
///   G opacity          begin a group           E              end the group
///   K rule path        clip the current group (rule 0 nonzero, 1 even-odd); only right after G
///   F alpha rule path  fill                    S alpha width cap join path   stroke (cap/join 0 butt|miter, 1 round, 2 square|bevel)
///   P rrggbb           fixed color (6 lowercase hex digits) for the next F or S only; without it, the caller's color
///   path := (M x y | L x y | C x1 y1 x2 y2 x y | Z)*
package struct IconParser {
  private let bytes: UnsafeBufferPointer<UInt8>
  private var i = 0

  package static func parse(_ data: StaticString) -> [IconNode] {
    data.withUTF8Buffer { buffer in
      var parser = IconParser(bytes: buffer)
      return parser.nodes()
    }
  }

  /// Whether the data draws any stroke (an `S` command), so a stroke width changes the icon.
  /// (Colors are hex digits a–f, never `S`.)
  package static func hasStrokes(_ data: StaticString) -> Bool {
    data.withUTF8Buffer { $0.contains(UInt8(ascii: "S")) }
  }

  /// Whether the data carries fixed colors (a `P` command), so it ignores the caller's color.
  package static func hasPaint(_ data: StaticString) -> Bool {
    data.withUTF8Buffer { $0.contains(UInt8(ascii: "P")) }
  }

  private init(bytes: UnsafeBufferPointer<UInt8>) { self.bytes = bytes }

  private var current: UInt8? { i < bytes.count ? bytes[i] : nil }

  private mutating func skipSeparators() {
    while let c = current, c == 0x20 || c == 0x2C { i += 1 }
  }

  private mutating func number() -> Float {
    skipSeparators()
    var negative = false
    if current == 0x2D {
      negative = true
      i += 1
    }
    var value: Double = 0
    while let c = current, c >= 0x30, c <= 0x39 {
      value = value * 10 + Double(c - 0x30)
      i += 1
    }
    if current == 0x2E {
      i += 1
      var scale: Double = 0.1
      while let c = current, c >= 0x30, c <= 0x39 {
        value += Double(c - 0x30) * scale
        scale *= 0.1
        i += 1
      }
    }
    return Float(negative ? -value : value)
  }

  private mutating func hexDigit() -> Float {
    guard let c = current else { return 0 }
    i += 1
    switch c {
    case 0x30...0x39: return Float(c - 0x30)
    case 0x61...0x66: return Float(c - 0x61 + 10)
    default:
      assertionFailure("IconsD2: bad hex digit \(c) in icon data")
      return 0
    }
  }

  private mutating func paint() -> IconPaint {
    skipSeparators()
    var channels: [Float] = []
    for _ in 0..<3 { channels.append((hexDigit() * 16 + hexDigit()) / 255) }
    return IconPaint(red: channels[0], green: channels[1], blue: channels[2])
  }

  private mutating func shape() -> IconShape {
    var shape = IconShape()
    while true {
      skipSeparators()
      guard let c = current else { return shape }
      switch c {
      case UInt8(ascii: "M"), UInt8(ascii: "L"):
        i += 1
        shape.verbs.append(c == UInt8(ascii: "M") ? 0 : 1)
        shape.coords.append(number())
        shape.coords.append(number())
      case UInt8(ascii: "C"):
        i += 1
        shape.verbs.append(2)
        for _ in 0..<6 { shape.coords.append(number()) }
      case UInt8(ascii: "Z"):
        i += 1
        shape.verbs.append(3)
      default:
        return shape
      }
    }
  }

  /// Parses nodes until the end of data or an `E` that closes the enclosing group.
  private mutating func nodes() -> [IconNode] {
    var out: [IconNode] = []
    var pending: IconPaint?
    while true {
      skipSeparators()
      guard let c = current else { return out }
      i += 1
      switch c {
      case UInt8(ascii: "G"):
        let opacity = number()
        var clip: IconShape?
        var evenOdd = false
        skipSeparators()
        if current == UInt8(ascii: "K") {
          i += 1
          evenOdd = number() == 1
          clip = shape()
        }
        out.append(.group(opacity: opacity, clip: clip, clipEvenOdd: evenOdd, children: nodes()))
      case UInt8(ascii: "E"):
        return out
      case UInt8(ascii: "P"):
        pending = paint()
      case UInt8(ascii: "F"):
        let alpha = number()
        let evenOdd = number() == 1
        out.append(.fill(shape(), alpha: alpha, evenOdd: evenOdd, paint: pending))
        pending = nil
      case UInt8(ascii: "S"):
        let alpha = number()
        let width = number()
        let cap = UInt8(number())
        let join = UInt8(number())
        out.append(.stroke(shape(), alpha: alpha, width: width, cap: cap, join: join, paint: pending))
        pending = nil
      default:
        assertionFailure("IconsD2: unexpected byte \(c) in icon data")
        return out
      }
    }
  }
}

/// Parsed icons by name. Each icon set keeps its own cache, because names can repeat across sets
/// (`home` is both a Pixelarticons and a Sticker name).
package final class IconNodeCache: @unchecked Sendable {
  private final class Entry {
    let nodes: [IconNode]
    init(_ nodes: [IconNode]) { self.nodes = nodes }
  }

  private let cache: NSCache<NSString, Entry> = {
    let cache = NSCache<NSString, Entry>()
    cache.countLimit = 512
    return cache
  }()

  package init() {}

  package func nodes(name: String, data: StaticString) -> [IconNode] {
    let key = name as NSString
    if let hit = cache.object(forKey: key) { return hit.nodes }
    let nodes = IconParser.parse(data)
    cache.setObject(Entry(nodes), forKey: key)
    return nodes
  }
}
