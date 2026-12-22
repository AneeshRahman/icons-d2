// withicons Sticker by Evergrow (MIT). Icon data lives in sticker_icons.dart and sticker/ (generated).
import 'package:flutter/widgets.dart';
import 'package:flutter_svg/flutter_svg.dart';

/// Vector data for one withicons Sticker icon. Use the constants on `StickerIcons`, for example `StickerIcons.home`.
@immutable
class StickerIconData {
  /// Creates icon data from a multicolor SVG document.
  const StickerIconData(this.name, this.svg, {this.stroked = false});

  /// Iconify name, for example `home`.
  final String name;

  /// SVG document (24×24 viewBox) with the icon's own colors: outline, fill, shine, shadow and sparkles.
  final String svg;

  /// Whether the icon is drawn with strokes, so `strokeWidth` changes it.
  final bool stroked;

  @override
  bool operator ==(Object other) => other is StickerIconData && other.name == name;

  @override
  int get hashCode => name.hashCode;

  @override
  String toString() => 'StickerIconData($name)';
}

final RegExp _strokeWidthPattern = RegExp(r'stroke-width="([0-9.]+)"');

/// The icon's SVG document with every stroke scaled by `strokeWidth / 2` (the outline, the colored line and the
/// shine scale together). Useful with other SVG APIs; [StickerIcon] uses it internally.
String stickerIconSvg(StickerIconData icon, {double? strokeWidth}) {
  if (!icon.stroked || strokeWidth == null || strokeWidth == StickerIcon.defaultStrokeWidth) {
    return icon.svg;
  }
  final double scale = strokeWidth / StickerIcon.defaultStrokeWidth;
  return icon.svg.replaceAllMapped(
    _strokeWidthPattern,
    (Match match) => 'stroke-width="${double.parse(match.group(1)!) * scale}"',
  );
}

/// A withicons Sticker icon widget.
///
/// ```dart
/// const StickerIcon(StickerIcons.home)
/// StickerIcon(StickerIcons.home, size: 48, semanticLabel: 'Home')
/// ```
///
/// Sticker icons are multicolor: each one carries its own palette, so there is no `color` parameter and the
/// ambient `IconTheme` color does not apply. Use [opacity] to fade one. Size defaults to `IconTheme.of(context).size`,
/// then 24. Without [semanticLabel] the icon is excluded from semantics.
class StickerIcon extends StatelessWidget {
  /// Creates a withicons Sticker icon widget.
  const StickerIcon(
    this.icon, {
    super.key,
    this.size,
    this.strokeWidth,
    this.opacity = 1,
    this.semanticLabel,
  });

  /// The native canvas size.
  static const double defaultSize = 24;

  /// The width of the colored line; the dark outline (3.1) and the shine (0.64) scale with it.
  static const double defaultStrokeWidth = 2;

  /// The icon to draw, for example `StickerIcons.home`.
  final StickerIconData icon;

  /// Width and height in logical pixels. Defaults to `IconTheme.of(context).size`, then 24.
  final double? size;

  /// Stroke width of the colored line. Default 2; every stroke in the icon scales by `strokeWidth / 2`.
  final double? strokeWidth;

  /// Opacity of the whole icon, from 0 to 1. Default 1.
  final double opacity;

  /// Accessible label. With one the icon is announced as an image; without one it is excluded from semantics.
  final String? semanticLabel;

  @override
  Widget build(BuildContext context) {
    final double iconSize = size ?? IconTheme.of(context).size ?? defaultSize;

    Widget result = SvgPicture.string(
      stickerIconSvg(icon, strokeWidth: strokeWidth),
      width: iconSize,
      height: iconSize,
      excludeFromSemantics: true,
    );
    if (opacity < 1) {
      result = Opacity(opacity: opacity.clamp(0.0, 1.0), child: result);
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
