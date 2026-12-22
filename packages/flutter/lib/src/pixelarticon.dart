// Pixelarticons by Gerrit Halfmann (MIT). Icon data lives in pixelarticons.dart and pixelarticons/ (generated).
import 'package:flutter/widgets.dart';
import 'package:flutter_svg/flutter_svg.dart';

/// Vector data for one Pixelarticons icon. Use the constants on `Pixelarticons`, for example `Pixelarticons.home`.
@immutable
class PixelarticonData {
  /// Creates icon data from an SVG document that paints with `currentColor`.
  const PixelarticonData(this.name, this.svg);

  /// Iconify name, for example `home`, `home-sharp` or `mug-solid`.
  final String name;

  /// SVG document (24×24 viewBox) that paints with `currentColor`.
  final String svg;

  @override
  bool operator ==(Object other) => other is PixelarticonData && other.name == name;

  @override
  int get hashCode => name.hashCode;

  @override
  String toString() => 'PixelarticonData($name)';
}

/// The icon's SVG document with `currentColor` set to [color] (alpha ignored). Useful with other SVG APIs;
/// [Pixelarticon] uses it internally. The few translucent parts keep their own `opacity` on top of any color.
String pixelarticonSvg(PixelarticonData icon, {Color color = const Color(0xFF000000)}) {
  final int rgb = color.toARGB32() & 0xFFFFFF;
  return icon.svg.replaceAll('currentColor', '#${rgb.toRadixString(16).padLeft(6, '0')}');
}

/// A Pixelarticons icon widget.
///
/// ```dart
/// const Pixelarticon(Pixelarticons.home)
/// Pixelarticon(Pixelarticons.mugSolid, size: 48, color: Colors.white, semanticLabel: 'Coffee')
/// ```
///
/// Like Flutter's `Icon`, size and color default to the ambient `IconTheme` (24 and the theme's icon color).
/// The art sits on a 24-unit pixel grid, so multiples of 24 (24, 48, 72) keep every pixel crisp.
/// Pixelarticons are filled shapes: there is no stroke width to change.
/// Without [semanticLabel] the icon is excluded from semantics.
class Pixelarticon extends StatelessWidget {
  /// Creates a Pixelarticons icon widget.
  const Pixelarticon(
    this.icon, {
    super.key,
    this.size,
    this.color,
    this.semanticLabel,
  });

  /// Pixelarticons' native canvas size.
  static const double defaultSize = 24;

  /// The icon to draw, for example `Pixelarticons.homeSharp`.
  final PixelarticonData icon;

  /// Width and height in logical pixels. Defaults to `IconTheme.of(context).size`, then 24.
  final double? size;

  /// Icon color. Defaults to `IconTheme.of(context).color`, then black.
  final Color? color;

  /// Accessible label. With one the icon is announced as an image; without one it is excluded from semantics.
  final String? semanticLabel;

  @override
  Widget build(BuildContext context) {
    final IconThemeData iconTheme = IconTheme.of(context);
    final double iconSize = size ?? iconTheme.size ?? defaultSize;
    final Color iconColor = color ?? iconTheme.color ?? const Color(0xFF000000);
    final int alpha = (iconColor.toARGB32() >> 24) & 0xFF;

    Widget result = SvgPicture.string(
      pixelarticonSvg(icon, color: iconColor),
      width: iconSize,
      height: iconSize,
      excludeFromSemantics: true,
    );
    if (alpha < 0xFF) {
      result = Opacity(opacity: alpha / 255.0, child: result);
    }
    result = SizedBox(width: iconSize, height: iconSize, child: result);

    final String? label = semanticLabel;
    if (label == null) {
      return ExcludeSemantics(child: result);
    }
    return Semantics(
      label: label,
      image: true,
      child: ExcludeSemantics(child: result),
    );
  }
}
