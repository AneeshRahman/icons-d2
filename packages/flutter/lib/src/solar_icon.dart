// Solar icons by 480 Design (CC BY 4.0). Icon data lives in solar_icons.dart and icons/ (generated).
import 'package:flutter/widgets.dart';
import 'package:flutter_svg/flutter_svg.dart';

/// Vector data for one Solar icon. Use the constants on `SolarIcons`, for example `SolarIcons.bellLinear`.
@immutable
class SolarIconData {
  /// Creates icon data from an SVG document that paints with `currentColor`.
  const SolarIconData(this.name, this.svg, {this.stroked = false});

  /// Iconify name, for example `bell-linear`.
  final String name;

  /// SVG document (24×24 viewBox) that paints with `currentColor`.
  final String svg;

  /// Whether the icon is drawn with strokes, so `strokeWidth` changes it (Linear, Line Duotone, Broken).
  final bool stroked;

  @override
  bool operator ==(Object other) => other is SolarIconData && other.name == name;

  @override
  int get hashCode => name.hashCode;

  @override
  String toString() => 'SolarIconData($name)';
}

final RegExp _strokeWidthPattern = RegExp(r'stroke-width="([0-9.]+)"');

/// The icon's SVG document with `currentColor` set to [color] (alpha ignored) and every stroke scaled by
/// `strokeWidth / 1.5`. Useful with other SVG APIs; [SolarIcon] uses it internally.
String solarIconSvg(SolarIconData icon, {Color color = const Color(0xFF000000), double? strokeWidth}) {
  final int rgb = color.toARGB32() & 0xFFFFFF;
  String svg = icon.svg.replaceAll('currentColor', '#${rgb.toRadixString(16).padLeft(6, '0')}');
  if (icon.stroked && strokeWidth != null && strokeWidth != SolarIcon.defaultStrokeWidth) {
    final double scale = strokeWidth / SolarIcon.defaultStrokeWidth;
    svg = svg.replaceAllMapped(
      _strokeWidthPattern,
      (Match match) => 'stroke-width="${double.parse(match.group(1)!) * scale}"',
    );
  }
  return svg;
}

/// A Solar icon widget.
///
/// ```dart
/// const SolarIcon(SolarIcons.bellLinear)
/// SolarIcon(SolarIcons.bellLinear, size: 32, color: Colors.white, strokeWidth: 2, semanticLabel: 'Notifications')
/// ```
///
/// Like Flutter's `Icon`, size and color default to the ambient `IconTheme` (24 and the theme's icon color).
/// Without [semanticLabel] the icon is excluded from semantics.
class SolarIcon extends StatelessWidget {
  /// Creates a Solar icon widget.
  const SolarIcon(
    this.icon, {
    super.key,
    this.size,
    this.color,
    this.strokeWidth,
    this.semanticLabel,
  });

  /// Solar's native canvas size.
  static const double defaultSize = 24;

  /// Solar's native stroke width.
  static const double defaultStrokeWidth = 1.5;

  /// The icon to draw, for example `SolarIcons.bellLinear`.
  final SolarIconData icon;

  /// Width and height in logical pixels. Defaults to `IconTheme.of(context).size`, then 24.
  final double? size;

  /// Icon color. Defaults to `IconTheme.of(context).color`, then black. Duotone halves keep their 50% opacity.
  final Color? color;

  /// Stroke width for the stroked styles (Linear, Line Duotone, Broken). Default 1.5; every stroke in the icon
  /// scales by `strokeWidth / 1.5`. Filled styles ignore it.
  final double? strokeWidth;

  /// Accessible label. With one the icon is announced as an image; without one it is excluded from semantics.
  final String? semanticLabel;

  @override
  Widget build(BuildContext context) {
    final IconThemeData iconTheme = IconTheme.of(context);
    final double iconSize = size ?? iconTheme.size ?? defaultSize;
    final Color iconColor = color ?? iconTheme.color ?? const Color(0xFF000000);
    final int alpha = (iconColor.toARGB32() >> 24) & 0xFF;

    Widget result = SvgPicture.string(
      solarIconSvg(icon, color: iconColor, strokeWidth: strokeWidth),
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
