import 'dart:math' as math;

import 'package:material_ui/material_ui.dart';

import 'package:babysteps_app/core/theme.dart';
import 'package:babysteps_app/widgets/common.dart';

/// Playful loading splash screen showing the couple walking together
/// until the app finishes loading / hydrating.
class WalkingSplashScreen extends StatefulWidget {
  const WalkingSplashScreen({super.key, this.statusText = 'Taking little steps together…'});

  final String statusText;

  @override
  State<WalkingSplashScreen> createState() => _WalkingSplashScreenState();
}

class _WalkingSplashScreenState extends State<WalkingSplashScreen>
    with SingleTickerProviderStateMixin {
  late final AnimationController _ctrl;

  @override
  void initState() {
    super.initState();
    _ctrl = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1400),
    )..repeat();
  }

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return DreamCanvas(
      child: Scaffold(
        backgroundColor: Colors.transparent,
        body: SafeArea(
          child: Center(
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 28),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: <Widget>[
                  const BrandLogo(fontSize: 32),
                  const SizedBox(height: 36),
                  AnimatedBuilder(
                    animation: _ctrl,
                    builder: (BuildContext _, Widget? child) {
                      final double t = _ctrl.value;
                      // Two lively footsteps per animation cycle
                      final double stepWave = math.sin(t * math.pi * 4);
                      final double bounceY = -stepWave.abs() * 10;
                      final double tilt = math.sin(t * math.pi * 2) * 0.028;
                      // Subtle forward/back drift while facing left
                      final double driftX = math.sin(t * math.pi * 2) * 8;

                      return SizedBox(
                        width: 280,
                        height: 260,
                        child: Stack(
                          alignment: Alignment.center,
                          clipBehavior: Clip.none,
                          children: <Widget>[
                            // Floating little hearts above the couple
                            _FloatingHeart(
                              progress: t,
                              offset: 0.0,
                              left: 72,
                              size: 16,
                              color: AppColors.her,
                            ),
                            _FloatingHeart(
                              progress: t,
                              offset: 0.35,
                              left: 142,
                              size: 13,
                              color: AppColors.purple,
                            ),
                            _FloatingHeart(
                              progress: t,
                              offset: 0.68,
                              left: 198,
                              size: 15,
                              color: AppColors.herDeep,
                            ),

                            // Scrolling stepping-dot path under their feet (moves right so left-facing couple walks forward)
                            Positioned(
                              bottom: 18,
                              left: 10,
                              right: 10,
                              child: ClipRect(
                                child: SizedBox(
                                  height: 16,
                                  child: CustomPaint(
                                    painter: _ScrollingPathPainter(progress: t),
                                  ),
                                ),
                              ),
                            ),

                            // Walking couple illustration
                            Positioned(
                              bottom: 24,
                              child: Transform.translate(
                                offset: Offset(driftX, bounceY),
                                child: Transform.rotate(
                                  angle: tilt,
                                  alignment: Alignment.bottomCenter,
                                  child: child,
                                ),
                              ),
                            ),
                          ],
                        ),
                      );
                    },
                    child: Image.asset(
                      'assets/images/splash-walking.webp',
                      width: 215,
                      fit: BoxFit.contain,
                    ),
                  ),
                  const SizedBox(height: 14),
                  Text(
                    widget.statusText,
                    textAlign: TextAlign.center,
                    style: AppTheme.hand(fontSize: 27, color: AppColors.purpleDeep),
                  ),
                  const SizedBox(height: 18),
                  SizedBox(
                    width: 140,
                    child: ClipRRect(
                      borderRadius: BorderRadius.circular(999),
                      child: const LinearProgressIndicator(
                        minHeight: 5,
                        backgroundColor: AppColors.herSoft,
                        color: AppColors.her,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _FloatingHeart extends StatelessWidget {
  const _FloatingHeart({
    required this.progress,
    required this.offset,
    required this.left,
    required this.size,
    required this.color,
  });

  final double progress;
  final double offset;
  final double left;
  final double size;
  final Color color;

  @override
  Widget build(BuildContext context) {
    final double phase = (progress + offset) % 1.0;
    final double y = 62 - phase * 48;
    final double opacity = phase < 0.2
        ? phase / 0.2
        : phase > 0.8
            ? (1.0 - phase) / 0.2
            : 1.0;
    final double sway = math.sin(phase * math.pi * 2) * 5;

    return Positioned(
      top: y,
      left: left + sway,
      child: Opacity(
        opacity: opacity.clamp(0.0, 1.0),
        child: Icon(Icons.favorite_rounded, size: size, color: color),
      ),
    );
  }
}

class _ScrollingPathPainter extends CustomPainter {
  const _ScrollingPathPainter({required this.progress});

  final double progress;

  @override
  void paint(Canvas canvas, Size size) {
    const double spacing = 28;
    final double shift = (progress * spacing * 2) % spacing;

    final Paint linePaint = Paint()
      ..color = withOpacityColor(AppColors.us, 0.28)
      ..strokeWidth = 3
      ..strokeCap = StrokeCap.round;

    final double cy = size.height / 2;
    for (double x = -spacing + shift; x < size.width + spacing; x += spacing) {
      canvas.drawLine(Offset(x, cy), Offset(x + 12, cy), linePaint);
    }
  }

  @override
  bool shouldRepaint(_ScrollingPathPainter oldDelegate) =>
      oldDelegate.progress != progress;
}
