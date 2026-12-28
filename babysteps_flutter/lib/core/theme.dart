import 'package:material_ui/material_ui.dart';
import 'package:google_fonts/google_fonts.dart';

/// Exact palette mirrored from app/globals.css.
class AppColors {
  const AppColors._();

  static const Color cream = Color(0xFFFFF9F4);
  static const Color ink = Color(0xFF302044);
  static const Color muted = Color(0xFFFAF3F8);
  static const Color mutedFg = Color(0xFF7C6A93);
  static const Color border = Color(0xFFF1E3F2);
  static const Color input = Color(0xFFECDCEF);
  static const Color destructive = Color(0xFFD6455D);

  static const Color her = Color(0xFFF45B9A);
  static const Color herDeep = Color(0xFFB82B66);
  static const Color herSoft = Color(0xFFFCE4F0);

  static const Color us = Color(0xFF6FB43A);
  static const Color usDeep = Color(0xFF3D7417);
  static const Color usBar = Color(0xFFA8DB65);
  static const Color usSoft = Color(0xFFEAF5DC);

  static const Color mine = Color(0xFFE8A21F);
  static const Color mineDeep = Color(0xFF9A5B00);
  static const Color mineSoft = Color(0xFFFFF2D4);

  static const Color lav = Color(0xFFE9DDFB);
  static const Color lavSoft = Color(0xFFF5EEFE);
  static const Color purple = Color(0xFF7651A5);
  static const Color purpleDeep = Color(0xFF54347F);

  static const Color white = Color(0xFFFFFFFF);
}

/// Version-safe opacity helper using [Color.withAlpha].
Color withOpacityColor(Color color, double opacity) {
  final int a = (opacity * 255).round().clamp(0, 255);
  return color.withAlpha(a);
}

class AppTheme {
  const AppTheme._();

  static TextStyle hand({
    double fontSize = 24,
    Color color = AppColors.purpleDeep,
    FontWeight fontWeight = FontWeight.w700,
    double height = 1.05,
  }) {
    return GoogleFonts.amaticSc(
      fontSize: fontSize,
      color: color,
      fontWeight: fontWeight,
      height: height,
    );
  }

  static ThemeData light() {
    final TextTheme base = GoogleFonts.nunitoTextTheme();
    final TextTheme textTheme = base.apply(
      bodyColor: AppColors.ink,
      displayColor: AppColors.ink,
    );

    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.light,
      scaffoldBackgroundColor: AppColors.cream,
      colorScheme: const ColorScheme.light(
        primary: AppColors.her,
        onPrimary: Colors.white,
        secondary: Color(0xFFF3ECFD),
        onSecondary: AppColors.purpleDeep,
        surface: Colors.white,
        onSurface: AppColors.ink,
        error: AppColors.destructive,
        onError: Colors.white,
        outline: AppColors.border,
      ),
      textTheme: textTheme,
      appBarTheme: AppBarTheme(
        backgroundColor: withOpacityColor(AppColors.cream, 0.9),
        foregroundColor: AppColors.ink,
        elevation: 0,
        scrolledUnderElevation: 0,
        centerTitle: false,
        titleTextStyle: GoogleFonts.nunito(
          fontSize: 20,
          fontWeight: FontWeight.w900,
          color: AppColors.ink,
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: withOpacityColor(Colors.white, 0.92),
        hintStyle: GoogleFonts.nunito(
          color: withOpacityColor(AppColors.mutedFg, 0.75),
          fontWeight: FontWeight.w600,
          fontSize: 14,
        ),
        contentPadding:
            const EdgeInsets.symmetric(horizontal: 14, vertical: 13),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: AppColors.input),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: AppColors.input),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: AppColors.her, width: 1.6),
        ),
        errorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: AppColors.destructive),
        ),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: AppColors.her,
          foregroundColor: Colors.white,
          elevation: 0,
          minimumSize: const Size(0, 46),
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
          shape: const StadiumBorder(),
          textStyle: GoogleFonts.nunito(
            fontSize: 14,
            fontWeight: FontWeight.w800,
          ),
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          foregroundColor: AppColors.ink,
          backgroundColor: withOpacityColor(Colors.white, 0.85),
          side: const BorderSide(color: AppColors.border),
          minimumSize: const Size(0, 44),
          padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 11),
          shape: const StadiumBorder(),
          textStyle: GoogleFonts.nunito(
            fontSize: 14,
            fontWeight: FontWeight.w800,
          ),
        ),
      ),
      snackBarTheme: SnackBarThemeData(
        behavior: SnackBarBehavior.floating,
        backgroundColor: AppColors.ink,
        contentTextStyle: GoogleFonts.nunito(
          color: Colors.white,
          fontWeight: FontWeight.w700,
          fontSize: 13.5,
        ),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      ),
    );
  }
}
