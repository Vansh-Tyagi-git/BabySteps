import 'dart:convert';

import 'package:http/http.dart' as http;
import 'package:material_ui/material_ui.dart';
import 'package:package_info_plus/package_info_plus.dart';
import 'package:url_launcher/url_launcher.dart';

import 'package:babysteps_app/core/theme.dart';
import 'package:babysteps_app/services/api_config.dart';

class AppUpdateInfo {
  const AppUpdateInfo({
    required this.latestVersion,
    required this.latestBuild,
    required this.currentVersion,
    required this.currentBuild,
    required this.apkUrl,
    required this.releaseNotes,
    required this.forceUpdate,
  });

  final String latestVersion;
  final int latestBuild;
  final String currentVersion;
  final int currentBuild;
  final String apkUrl;
  final String releaseNotes;
  final bool forceUpdate;

  bool get hasUpdate => latestBuild > currentBuild && apkUrl.isNotEmpty;
}

class UpdateService {
  const UpdateService._();

  static Future<AppUpdateInfo?> checkForUpdate(String baseUrl) async {
    try {
      final PackageInfo info = await PackageInfo.fromPlatform();
      final int currentBuild = int.tryParse(info.buildNumber) ?? 1;
      final Uri uri = Uri.parse('${ApiConfig.normalize(baseUrl)}/api/app/version');
      final http.Response res =
          await http.get(uri).timeout(const Duration(seconds: 6));
      if (res.statusCode != 200) return null;

      final Map<String, dynamic> data =
          jsonDecode(res.body) as Map<String, dynamic>;
      final int latestBuild = (data['latestBuild'] as num?)?.round() ?? 1;
      final int minSupportedBuild =
          (data['minSupportedBuild'] as num?)?.round() ?? 1;
      final bool force =
          (data['forceUpdate'] as bool? ?? false) || currentBuild < minSupportedBuild;

      return AppUpdateInfo(
        latestVersion: data['latestVersion'] as String? ?? info.version,
        latestBuild: latestBuild,
        currentVersion: info.version,
        currentBuild: currentBuild,
        apkUrl: (data['apkUrl'] as String? ?? '').trim(),
        releaseNotes: data['releaseNotes'] as String? ?? 'New improvements available.',
        forceUpdate: force,
      );
    } catch (_) {
      return null;
    }
  }

  static Future<bool> openDownload(String apkUrl) async {
    final Uri? uri = Uri.tryParse(apkUrl);
    if (uri == null) return false;
    return launchUrl(uri, mode: LaunchMode.externalApplication);
  }

  static Future<void> showUpdateDialog(
    BuildContext context,
    AppUpdateInfo update,
  ) async {
    await showDialog<void>(
      context: context,
      barrierDismissible: !update.forceUpdate,
      builder: (BuildContext ctx) {
        return PopScope(
          canPop: !update.forceUpdate,
          child: AlertDialog(
            backgroundColor: AppColors.cream,
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(24),
            ),
            title: const Row(
              children: <Widget>[
                Icon(Icons.system_update_rounded, color: AppColors.her),
                SizedBox(width: 8),
                Text(
                  'Update available',
                  style: TextStyle(
                    fontWeight: FontWeight.w900,
                    color: AppColors.ink,
                  ),
                ),
              ],
            ),
            content: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: <Widget>[
                Text(
                  'Version ${update.latestVersion} (build ${update.latestBuild}) is ready. You are on ${update.currentVersion} (build ${update.currentBuild}).',
                  style: const TextStyle(
                    fontSize: 13.5,
                    fontWeight: FontWeight.w700,
                    color: AppColors.ink,
                  ),
                ),
                const SizedBox(height: 10),
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: AppColors.lavSoft,
                    borderRadius: BorderRadius.circular(14),
                  ),
                  child: Text(
                    update.releaseNotes,
                    style: const TextStyle(
                      fontSize: 12.5,
                      fontWeight: FontWeight.w600,
                      color: AppColors.purpleDeep,
                    ),
                  ),
                ),
              ],
            ),
            actions: <Widget>[
              if (!update.forceUpdate)
                TextButton(
                  onPressed: () => Navigator.pop(ctx),
                  child: const Text('Later'),
                ),
              ElevatedButton.icon(
                onPressed: () async {
                  await openDownload(update.apkUrl);
                  if (!update.forceUpdate && ctx.mounted) {
                    Navigator.pop(ctx);
                  }
                },
                icon: const Icon(Icons.download_rounded, size: 18),
                label: const Text('Update now'),
              ),
            ],
          ),
        );
      },
    );
  }
}
