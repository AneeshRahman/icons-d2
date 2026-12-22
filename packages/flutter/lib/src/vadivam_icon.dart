// Vadivam icons by Praveen Juge (MIT). Icon data lives in vadivam_icons.dart and vadivam/ (generated).
import 'package:flutter/widgets.dart';
import 'package:flutter_svg/flutter_svg.dart';

/// Vector data for one Vadivam icon. Use the constants on `VadivamIcons`, for example `VadivamIcons.bell`.
@immutable
class VadivamIconData {
  /// Creates icon data from an SVG document that paints with `currentColor`.
  const VadivamIconData(this.name, this.svg, {this.stroked = false});

  /// Iconify name, for example `bell`.
  final String name;

  /// SVG document (24×24 viewBox) that paints with `currentColor`.
  final String svg;

  /// Whether the icon is drawn with strokes, so `strokeWidth` changes it. True for every Vadivam icon.
  final bool stroked;

  @override
  bool operator ==(Object other) => other is VadivamIconData && other.name == name;

  @override
  int get hashCode => name.hashCode;

  @override
  String toString() => 'VadivamIconData($name)';
}

final RegExp _strokeWidthPattern = RegExp(r'stroke-width="([0-9.]+)"');

/// The icon's SVG document with `currentColor` set to [color] (alpha ignored) and every stroke scaled by
/// `strokeWidth / 2`. Useful with other SVG APIs; [VadivamIcon] uses it internally.
String vadivamIconSvg(VadivamIconData icon, {Color color = const Color(0xFF000000), double? strokeWidth}) {
  final int rgb = color.toARGB32() & 0xFFFFFF;
  String svg = icon.svg.replaceAll('currentColor', '#${rgb.toRadixString(16).padLeft(6, '0')}');
  if (icon.stroked && strokeWidth != null && strokeWidth != VadivamIcon.defaultStrokeWidth) {
    final double scale = strokeWidth / VadivamIcon.defaultStrokeWidth;
    svg = svg.replaceAllMapped(
      _strokeWidthPattern,
      (Match match) => 'stroke-width="${double.parse(match.group(1)!) * scale}"',
    );
  }
  return svg;
}

/// A Vadivam icon widget.
///
/// ```dart
/// const VadivamIcon(VadivamIcons.bell)
/// VadivamIcon(VadivamIcons.bell, size: 32, color: Colors.white, strokeWidth: 1.5, semanticLabel: 'Notifications')
/// ```
///
/// Like Flutter's `Icon`, size and color default to the ambient `IconTheme` (24 and the theme's icon color).
/// Without [semanticLabel] the icon is excluded from semantics.
class VadivamIcon extends StatelessWidget {
  /// Creates a Vadivam icon widget.
  const VadivamIcon(
    this.icon, {
    super.key,
    this.size,
    this.color,
    this.strokeWidth,
    this.semanticLabel,
  });

  /// Vadivam's native canvas size.
  static const double defaultSize = 24;

  /// Vadivam's native stroke width.
  static const double defaultStrokeWidth = 2;

  /// The icon to draw, for example `VadivamIcons.bell`.
  final VadivamIconData icon;

  /// Width and height in logical pixels. Defaults to `IconTheme.of(context).size`, then 24.
  final double? size;

  /// Icon color. Defaults to `IconTheme.of(context).color`, then black.
  final Color? color;

  /// Stroke width. Default 2; every stroke in the icon scales by `strokeWidth / 2`.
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
      vadivamIconSvg(icon, color: iconColor, strokeWidth: strokeWidth),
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
