import 'package:flutter/foundation.dart';
import 'package:onesignal_flutter/onesignal_flutter.dart';

/// Handles background / lock-screen push notifications via OneSignal so alerts
/// arrive even when the Android app is completely closed or swiped away.
///
/// Provide the public OneSignal App ID at build time with:
///   flutter build apk --release --dart-define=ONESIGNAL_APP_ID=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
///
/// Safely no-ops on Web/desktop or when no App ID is configured yet.
class PushService {
  PushService._();

  static final PushService instance = PushService._();

  static const String _appId = String.fromEnvironment('ONESIGNAL_APP_ID');
  bool _initialized = false;

  bool get _supported =>
      !kIsWeb &&
      defaultTargetPlatform == TargetPlatform.android &&
      _appId.trim().isNotEmpty;

  Future<void> init() async {
    if (_initialized || !_supported) return;
    try {
      OneSignal.initialize(_appId.trim());
      await OneSignal.Notifications.requestPermission(true);
      _initialized = true;
    } catch (e) {
      if (kDebugMode) {
        debugPrint('PushService init error: $e');
      }
    }
  }

  /// Links this device's push subscription to the signed-in user's ID so the
  /// backend can target `include_aliases.external_id = [userId]`.
  Future<void> loginUser(String userId) async {
    if (!_supported || userId.trim().isEmpty) return;
    await init();
    try {
      await OneSignal.login(userId.trim());
    } catch (e) {
      if (kDebugMode) {
        debugPrint('PushService login error: $e');
      }
    }
  }

  Future<void> logoutUser() async {
    if (!_supported || !_initialized) return;
    try {
      await OneSignal.logout();
    } catch (e) {
      if (kDebugMode) {
        debugPrint('PushService logout error: $e');
      }
    }
  }
}
