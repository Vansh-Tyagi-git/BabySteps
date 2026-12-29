import 'package:material_ui/material_ui.dart';
import 'package:babysteps_app/core/theme.dart';
import 'package:babysteps_app/core/utils.dart';

/// Soft pastel radial background matching `.dream-canvas` on the web app.
class DreamCanvas extends StatelessWidget {
  const DreamCanvas({super.key, required this.child});

  final Widget child;

  @override
  Widget build(BuildContext context) {
    return DecoratedBox(
      decoration: BoxDecoration(
        color: AppColors.cream,
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: <Color>[
            withOpacityColor(AppColors.herSoft, 0.72),
            AppColors.cream,
            withOpacityColor(AppColors.lav, 0.65),
          ],
          stops: const <double>[0.0, 0.48, 1.0],
        ),
      ),
      child: child,
    );
  }
}

/// Brand mark `babysteps.` with custom icon asset.
class BrandLogo extends StatelessWidget {
  const BrandLogo({super.key, this.fontSize = 24});

  final double fontSize;

  @override
  Widget build(BuildContext context) {
    final double iconSize = fontSize + 8;
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: <Widget>[
        Container(
          width: iconSize,
          height: iconSize,
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(11),
            boxShadow: <BoxShadow>[
              BoxShadow(
                color: withOpacityColor(AppColors.her, 0.28),
                blurRadius: 12,
                offset: const Offset(0, 4),
              ),
            ],
          ),
          child: ClipRRect(
            borderRadius: BorderRadius.circular(11),
            child: Image.asset(
              'assets/images/icon.webp',
              width: iconSize,
              height: iconSize,
              fit: BoxFit.cover,
            ),
          ),
        ),
        const SizedBox(width: 9),
        Text.rich(
          TextSpan(
            style: TextStyle(
              fontSize: fontSize,
              fontWeight: FontWeight.w900,
              color: AppColors.ink,
              letterSpacing: -0.6,
            ),
            children: const <InlineSpan>[
              TextSpan(text: 'babysteps'),
              TextSpan(text: '.', style: TextStyle(color: AppColors.her)),
            ],
          ),
        ),
      ],
    );
  }
}

/// Frosted white rounded card matching `.card-soft`.
class SoftCard extends StatelessWidget {
  const SoftCard({
    super.key,
    required this.child,
    this.padding = const EdgeInsets.all(16),
    this.radius = 24,
    this.color,
    this.borderColor,
    this.onTap,
  });

  final Widget child;
  final EdgeInsetsGeometry padding;
  final double radius;
  final Color? color;
  final Color? borderColor;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final BorderRadius br = BorderRadius.circular(radius);
    final Widget body = Container(
      padding: padding,
      decoration: BoxDecoration(
        color: color ?? withOpacityColor(Colors.white, 0.88),
        borderRadius: br,
        border: Border.all(
          color: borderColor ?? withOpacityColor(Colors.white, 0.95),
          width: 1.2,
        ),
        boxShadow: <BoxShadow>[
          BoxShadow(
            color: withOpacityColor(AppColors.purple, 0.1),
            blurRadius: 22,
            offset: const Offset(0, 10),
          ),
        ],
      ),
      child: child,
    );

    if (onTap == null) return body;
    return Material(
      color: Colors.transparent,
      borderRadius: br,
      child: InkWell(
        borderRadius: br,
        onTap: onTap,
        child: body,
      ),
    );
  }
}

enum PillTone { pink, green, amber, purple, danger }

class StatusPill extends StatelessWidget {
  const StatusPill({
    super.key,
    required this.label,
    this.tone = PillTone.purple,
    this.icon,
  });

  final String label;
  final PillTone tone;
  final IconData? icon;

  @override
  Widget build(BuildContext context) {
    Color bg;
    Color fg;
    switch (tone) {
      case PillTone.pink:
        bg = AppColors.herSoft;
        fg = AppColors.herDeep;
      case PillTone.green:
        bg = AppColors.usSoft;
        fg = AppColors.usDeep;
      case PillTone.amber:
        bg = AppColors.mineSoft;
        fg = AppColors.mineDeep;
      case PillTone.purple:
        bg = AppColors.lavSoft;
        fg = AppColors.purpleDeep;
      case PillTone.danger:
        bg = withOpacityColor(AppColors.destructive, 0.14);
        fg = AppColors.destructive;
    }
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 4),
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(999),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: <Widget>[
          if (icon != null) ...<Widget>[
            Icon(icon, size: 12.5, color: fg),
            const SizedBox(width: 4),
          ],
          Text(
            label,
            style: TextStyle(
              fontSize: 11,
              fontWeight: FontWeight.w800,
              color: fg,
            ),
          ),
        ],
      ),
    );
  }
}

enum BarTone { her, us, mine, purple }

class ProgressBar extends StatelessWidget {
  const ProgressBar({
    super.key,
    required this.value,
    this.tone = BarTone.her,
    this.height = 8,
  });

  final int value;
  final BarTone tone;
  final double height;

  @override
  Widget build(BuildContext context) {
    final double fraction = (value.clamp(0, 100)) / 100.0;
    Color fill;
    Color track;
    switch (tone) {
      case BarTone.her:
        fill = AppColors.her;
        track = AppColors.herSoft;
      case BarTone.us:
        fill = AppColors.usBar;
        track = AppColors.usSoft;
      case BarTone.mine:
        fill = AppColors.mine;
        track = AppColors.mineSoft;
      case BarTone.purple:
        fill = AppColors.purple;
        track = AppColors.lavSoft;
    }
    return ClipRRect(
      borderRadius: BorderRadius.circular(999),
      child: Container(
        height: height,
        color: track,
        alignment: Alignment.centerLeft,
        child: TweenAnimationBuilder<double>(
          duration: const Duration(milliseconds: 350),
          curve: Curves.easeOutCubic,
          tween: Tween<double>(end: fraction),
          builder: (BuildContext context, double v, Widget? _) {
            return FractionallySizedBox(
              widthFactor: v,
              child: Container(
                height: height,
                decoration: BoxDecoration(
                  color: fill,
                  borderRadius: BorderRadius.circular(999),
                ),
              ),
            );
          },
        ),
      ),
    );
  }
}

class AppAvatar extends StatelessWidget {
  const AppAvatar({
    super.key,
    required this.name,
    this.assetPath = '',
    this.size = 42,
    this.bg = AppColors.herSoft,
    this.fg = AppColors.herDeep,
  });

  final String name;
  final String assetPath;
  final double size;
  final Color bg;
  final Color fg;

  @override
  Widget build(BuildContext context) {
    final String mapped = mapAssetPath(assetPath);
    if (mapped.isNotEmpty) {
      return Container(
        width: size,
        height: size,
        decoration: BoxDecoration(
          shape: BoxShape.circle,
          border: Border.all(color: Colors.white, width: 2),
          boxShadow: <BoxShadow>[
            BoxShadow(
              color: withOpacityColor(AppColors.purple, 0.16),
              blurRadius: 10,
              offset: const Offset(0, 4),
            ),
          ],
        ),
        child: ClipOval(
          child: Image.asset(
            mapped,
            width: size,
            height: size,
            fit: BoxFit.cover,
            errorBuilder: (_, __, ___) => _initialsCircle(),
          ),
        ),
      );
    }
    return _initialsCircle();
  }

  Widget _initialsCircle() {
    return Container(
      width: size,
      height: size,
      alignment: Alignment.center,
      decoration: BoxDecoration(
        color: bg,
        shape: BoxShape.circle,
        border: Border.all(color: Colors.white, width: 2),
      ),
      child: Text(
        initials(name),
        style: TextStyle(
          fontSize: size * 0.36,
          fontWeight: FontWeight.w900,
          color: fg,
        ),
      ),
    );
  }
}

class PageHeader extends StatelessWidget {
  const PageHeader({
    super.key,
    this.title,
    this.eyebrow,
    this.subtitle,
    this.trailing,
  });

  final String? title;
  final String? eyebrow;
  final String? subtitle;
  final Widget? trailing;

  @override
  Widget build(BuildContext context) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: <Widget>[
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: <Widget>[
              if (eyebrow != null) ...<Widget>[
                Text(
                  eyebrow!,
                  style: AppTheme.hand(
                    fontSize: 22,
                    color: AppColors.herDeep,
                  ),
                ),
                const SizedBox(height: 2),
              ],
              if (title != null)
                Text(
                  title!,
                  style: const TextStyle(
                    fontSize: 24,
                    fontWeight: FontWeight.w900,
                    color: AppColors.ink,
                    letterSpacing: -0.4,
                    height: 1.15,
                  ),
                ),
              if (subtitle != null) ...<Widget>[
                const SizedBox(height: 6),
                Text(
                  subtitle!,
                  style: const TextStyle(
                    fontSize: 13.5,
                    fontWeight: FontWeight.w600,
                    color: AppColors.mutedFg,
                    height: 1.4,
                  ),
                ),
              ],
            ],
          ),
        ),
        if (trailing != null) ...<Widget>[
          const SizedBox(width: 12),
          trailing!,
        ],
      ],
    );
  }
}

class EmptyStateCard extends StatelessWidget {
  const EmptyStateCard({
    super.key,
    required this.icon,
    required this.title,
    required this.message,
    this.action,
  });

  final IconData icon;
  final String title;
  final String message;
  final Widget? action;

  @override
  Widget build(BuildContext context) {
    return SoftCard(
      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 24),
      color: withOpacityColor(Colors.white, 0.72),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: <Widget>[
          Container(
            width: 48,
            height: 48,
            decoration: const BoxDecoration(
              color: AppColors.lavSoft,
              shape: BoxShape.circle,
            ),
            child: Icon(icon, color: AppColors.purple, size: 24),
          ),
          const SizedBox(height: 10),
          Text(
            title,
            textAlign: TextAlign.center,
            style: const TextStyle(
              fontSize: 15,
              fontWeight: FontWeight.w900,
              color: AppColors.ink,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            message,
            textAlign: TextAlign.center,
            style: const TextStyle(
              fontSize: 12.5,
              fontWeight: FontWeight.w600,
              color: AppColors.mutedFg,
            ),
          ),
          if (action != null) ...<Widget>[
            const SizedBox(height: 14),
            action!,
          ],
        ],
      ),
    );
  }
}

class PriorityPill extends StatelessWidget {
  const PriorityPill({super.key, required this.priority});

  final String priority; // low | medium | high

  @override
  Widget build(BuildContext context) {
    final PillTone tone = priority == 'high'
        ? PillTone.pink
        : priority == 'medium'
            ? PillTone.amber
            : PillTone.purple;
    return StatusPill(label: capitalize(priority), tone: tone);
  }
}
