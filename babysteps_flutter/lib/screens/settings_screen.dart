import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import 'package:babysteps_app/core/app_controller.dart';
import 'package:babysteps_app/core/models.dart';
import 'package:babysteps_app/core/theme.dart';
import 'package:babysteps_app/core/utils.dart';
import 'package:babysteps_app/services/update_service.dart';
import 'package:babysteps_app/widgets/common.dart';

class SettingsScreen extends StatefulWidget {
  const SettingsScreen({super.key, this.onConnect});

  final VoidCallback? onConnect;

  @override
  State<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends State<SettingsScreen> {
  final TextEditingController _nameCtrl = TextEditingController();
  final TextEditingController _nickCtrl = TextEditingController();
  final TextEditingController _partnerNickCtrl = TextEditingController();
  final TextEditingController _apiUrlCtrl = TextEditingController();
  bool _initialized = false;

  @override
  void dispose() {
    _nameCtrl.dispose();
    _nickCtrl.dispose();
    _partnerNickCtrl.dispose();
    _apiUrlCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final AppController ctrl = context.watch<AppController>();
    final AppData state = ctrl.state;
    if (!_initialized) {
      _initialized = true;
      _nameCtrl.text = state.profile.name;
      _nickCtrl.text = state.profile.nickname;
      _partnerNickCtrl.text = state.partner.nickname;
      _apiUrlCtrl.text = ctrl.apiUrl;
    }
    final AppSettings settings = state.settings;

    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 28),
      children: <Widget>[
        const PageHeader(
          eyebrow: 'Settings',
          title: 'Your space, your rules',
          subtitle: 'Profile, partner connection, privacy, server, and backups.',
        ),
        const SizedBox(height: 14),
        SoftCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: <Widget>[
              const Text(
                'Profile',
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.w900),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: _nameCtrl,
                decoration: const InputDecoration(hintText: 'Full name'),
              ),
              const SizedBox(height: 8),
              TextField(
                controller: _nickCtrl,
                decoration: const InputDecoration(hintText: 'Nickname'),
              ),
              const SizedBox(height: 10),
              ElevatedButton(
                onPressed: () => ctrl.updateProfile(
                  name: _nameCtrl.text.trim(),
                  nickname: _nickCtrl.text.trim(),
                ),
                child: const Text('Save Profile'),
              ),
            ],
          ),
        ),
        const SizedBox(height: 14),
        SoftCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: <Widget>[
              const Text(
                'Partner',
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.w900),
              ),
              const SizedBox(height: 8),
              if (state.partner.status == PartnerStatus.connected) ...<Widget>[
                TextField(
                  controller: _partnerNickCtrl,
                  decoration: const InputDecoration(hintText: "Partner's nickname"),
                ),
                const SizedBox(height: 10),
                Wrap(
                  spacing: 6,
                  children: PartnerPronouns.values.map((PartnerPronouns p) {
                    return ChoiceChip(
                      label: Text(partnerPronounLabel(p)),
                      selected: state.partner.pronouns == p,
                      onSelected: (_) => ctrl.updatePartnerPronouns(p),
                    );
                  }).toList(),
                ),
                const SizedBox(height: 10),
                Row(
                  children: <Widget>[
                    Expanded(
                      child: ElevatedButton(
                        onPressed: () =>
                            ctrl.updatePartnerNickname(_partnerNickCtrl.text),
                        child: const Text('Update Nickname'),
                      ),
                    ),
                    const SizedBox(width: 8),
                    OutlinedButton(
                      onPressed: ctrl.disconnectPartner,
                      child: const Text('Disconnect'),
                    ),
                  ],
                ),
              ] else ...<Widget>[
                const Text(
                  'No partner connected yet.',
                  style: TextStyle(fontSize: 13, color: AppColors.mutedFg),
                ),
                const SizedBox(height: 8),
                ElevatedButton(
                  onPressed: widget.onConnect,
                  child: const Text('Connect Partner'),
                ),
              ],
            ],
          ),
        ),
        const SizedBox(height: 14),
        SoftCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: <Widget>[
              const Text(
                'Privacy & notifications',
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.w900),
              ),
              SwitchListTile(
                contentPadding: EdgeInsets.zero,
                activeTrackColor: AppColors.usBar,
                title: const Text('Share goals by default'),
                value: settings.shareGoals,
                onChanged: (bool v) =>
                    ctrl.updateSettings(settings.copyWith(shareGoals: v)),
              ),
              SwitchListTile(
                contentPadding: EdgeInsets.zero,
                activeTrackColor: AppColors.usBar,
                title: const Text('Share progress'),
                value: settings.shareProgress,
                onChanged: (bool v) =>
                    ctrl.updateSettings(settings.copyWith(shareProgress: v)),
              ),
              SwitchListTile(
                contentPadding: EdgeInsets.zero,
                activeTrackColor: AppColors.her,
                title: const Text('In-app notifications'),
                value: settings.inAppNotifications,
                onChanged: (bool v) =>
                    ctrl.updateSettings(settings.copyWith(inAppNotifications: v)),
              ),
              SwitchListTile(
                contentPadding: EdgeInsets.zero,
                activeTrackColor: AppColors.her,
                title: const Text('Daily reminders'),
                value: settings.reminders,
                onChanged: (bool v) =>
                    ctrl.updateSettings(settings.copyWith(reminders: v)),
              ),
            ],
          ),
        ),
        const SizedBox(height: 14),
        SoftCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: <Widget>[
              const Text(
                'Backend & Google Drive Backup',
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.w900),
              ),
              const SizedBox(height: 4),
              Text(
                ctrl.socketConnected
                    ? 'Real-time Socket.IO connected'
                    : 'Socket.IO offline',
                style: TextStyle(
                  fontSize: 12,
                  fontWeight: FontWeight.w700,
                  color: ctrl.socketConnected
                      ? AppColors.usDeep
                      : AppColors.mutedFg,
                ),
              ),
              if (ctrl.roomId != null) ...<Widget>[
                const SizedBox(height: 4),
                Text(
                  'Private room: ${ctrl.roomId}',
                  style: const TextStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.w600,
                    color: AppColors.mutedFg,
                  ),
                ),
              ],
              const SizedBox(height: 10),
              TextField(
                controller: _apiUrlCtrl,
                decoration: const InputDecoration(
                  hintText: 'http://10.0.2.2:4000',
                  labelText: 'Node.js Backend URL',
                ),
              ),
              const SizedBox(height: 8),
              Row(
                children: <Widget>[
                  Expanded(
                    child: OutlinedButton(
                      onPressed: () => ctrl.updateApiUrl(_apiUrlCtrl.text),
                      child: const Text('Save URL'),
                    ),
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: OutlinedButton(
                      onPressed: () async {
                        final bool ok = await ctrl.testBackendHealth();
                        ctrl.showInfo(
                          ok
                              ? 'Backend is reachable!'
                              : 'Could not reach backend server.',
                        );
                      },
                      child: const Text('Test Server'),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              Row(
                children: <Widget>[
                  Expanded(
                    child: ElevatedButton.icon(
                      onPressed:
                          ctrl.driveBusy ? null : ctrl.backupChatsToDrive,
                      icon: const Icon(Icons.cloud_upload_rounded, size: 17),
                      label: const Text('Backup Chats'),
                    ),
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: OutlinedButton.icon(
                      onPressed:
                          ctrl.driveBusy ? null : ctrl.restoreChatsFromDrive,
                      icon: const Icon(Icons.cloud_download_rounded, size: 17),
                      label: const Text('Restore'),
                    ),
                  ),
                ],
              ),
              if (ctrl.lastDriveBackupAt != null) ...<Widget>[
                const SizedBox(height: 6),
                Text(
                  'Last Drive backup: ${formatDate(ctrl.lastDriveBackupAt!)} · ${formatTime(ctrl.lastDriveBackupAt!)}',
                  style: const TextStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.w600,
                    color: AppColors.mutedFg,
                  ),
                ),
              ],
            ],
          ),
        ),
        const SizedBox(height: 14),
        OutlinedButton.icon(
          onPressed: () async {
            final AppUpdateInfo? update =
                await UpdateService.checkForUpdate(ctrl.apiUrl);
            if (!context.mounted) return;
            if (update == null) {
              ctrl.showInfo('Could not check for updates right now.');
            } else if (update.hasUpdate) {
              await UpdateService.showUpdateDialog(context, update);
            } else {
              ctrl.showInfo(
                'You are up to date (v${update.currentVersion}, build ${update.currentBuild}).',
              );
            }
          },
          icon: const Icon(Icons.system_update_rounded, size: 18),
          label: const Text('Check for updates'),
        ),
        const SizedBox(height: 8),
        OutlinedButton.icon(
          style: OutlinedButton.styleFrom(
            foregroundColor: AppColors.destructive,
          ),
          onPressed: ctrl.logout,
          icon: const Icon(Icons.logout_rounded, size: 18),
          label: const Text('Log out'),
        ),
      ],
    );
  }
}
