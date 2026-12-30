import 'package:flutter/foundation.dart';

/// Central configuration for the custom Node.js backend.
///
/// Pass a URL at build/run time with:
///   flutter run --dart-define=API_URL=http://localhost:4000
///
/// Or configure/override it at runtime from Settings -> Backend & Backup.
class ApiConfig {
  const ApiConfig._();

  static const String _envUrl = String.fromEnvironment('API_URL');

  static String get defaultBaseUrl {
    if (_envUrl.isNotEmpty) return normalize(_envUrl);
    if (kIsWeb || defaultTargetPlatform != TargetPlatform.android) {
      return 'http://localhost:4000';
    }
    return 'http://10.0.2.2:4000';
  }

  static const String prefBaseUrl = 'babysteps:api_url';
  static const String prefToken = 'babysteps:session_token';
  static const String prefUserId = 'babysteps:user_id';
  static const String prefRoomId = 'babysteps:room_id';
  static const String prefPartnerId = 'babysteps:partner_id';
  static const String prefDriveBackupAt = 'babysteps:drive_backup_at';

  static String normalize(String url) {
    final String trimmed = url.trim();
    if (trimmed.endsWith('/')) {
      return trimmed.substring(0, trimmed.length - 1);
    }
    return trimmed;
  }
}
